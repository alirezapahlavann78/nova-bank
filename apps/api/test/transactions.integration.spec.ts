import { randomUUID } from 'node:crypto';
import { TransactionsService } from '../src/transactions/transactions.service';

jest.mock('../src/prisma/prisma.service', () => ({ PrismaService: class {} }));
jest.mock('../src/notifications/notifications.service', () => ({ NotificationsService: class {} }));
jest.mock('../src/budgets/budgets.service', () => ({ BudgetsService: class {} }));

// Opt-in ONLY to an already provisioned disposable PostgreSQL test database.
// Never fall back to DATABASE_URL; never create/push/migrate a schema here.
const testUrl = process.env.NOVA_DEV01_TEST_DATABASE_URL;
const enabled = process.env.NOVA_DEV01_DISPOSABLE_DB === 'YES_TEST_ONLY' && !!testUrl;
const integration = enabled ? describe : describe.skip;

integration('DEV-01 PostgreSQL integration (disposable DB required)', () => {
  let db: any;
  let service: TransactionsService;
  const userId = randomUUID();
  const otherId = randomUUID();
  let accountId: string;
  let categoryId: string;
  let foreignAccountId: string;
  let foreignCategoryId: string;
  const alerts = {
    getPreferences: jest.fn(async () => ({ transactionAlerts: true })),
    createNotification: jest.fn(async () => ({})),
  };
  const budgets = { checkBudgetAlerts: jest.fn(async () => undefined) };
  const input = (amount = 120000, type = 'EXPENSE') => ({
    accountId, categoryId, amount, type, transactionDate: '2026-12-14T12:00:00Z',
  });
  const balance = async () => (await db.account.findUniqueOrThrow({ where: { id: accountId } })).balance;
  const makeService = (client: any) => new TransactionsService(client, alerts as any, budgets as any);

  beforeAll(async () => {
    const url = new URL(testUrl!);
    if (!['postgresql:', 'postgres:'].includes(url.protocol) ||
        !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
        !/^nova_dev01_[a-z0-9_]*test$/.test(url.pathname.slice(1)) || url.search) {
      throw new Error('Refusing DB: require local nova_dev01_*test database, no URL options');
    }
    const { PrismaClient } = await import('@prisma/client');
    db = new PrismaClient({ datasources: { db: { url: testUrl } } });
    await db.$connect();
    await db.user.create({ data: { id: userId, phone: `synthetic-${userId}` } });
    await db.user.create({ data: { id: otherId, phone: `synthetic-${otherId}` } });
    const a = await db.account.create({ data: { userId, name: 'DEV01 synthetic', type: 'CASH', balance: 1000000 } });
    const b = await db.account.create({ data: { userId: otherId, name: 'DEV01 synthetic other', type: 'CASH', balance: 1000000 } });
    const c = await db.category.create({ data: { userId, name: 'DEV01 synthetic', nameEn: 'DEV01', type: 'EXPENSE' } });
    const d = await db.category.create({ data: { userId: otherId, name: 'DEV01 synthetic other', nameEn: 'DEV01 other', type: 'EXPENSE' } });
    accountId = a.id; foreignAccountId = b.id; categoryId = c.id; foreignCategoryId = d.id;
    service = makeService(db);
  });

  beforeEach(async () => {
    if (!accountId) return;
    await db.transaction.deleteMany({ where: { userId } });
    await db.account.update({ where: { id: accountId }, data: { balance: 1000000 } });
    alerts.getPreferences.mockReset().mockResolvedValue({ transactionAlerts: true });
    alerts.createNotification.mockReset().mockResolvedValue({});
  });

  afterAll(async () => {
    if (!db) return;
    try {
      // Only this suite's unique synthetic users; no truncate or global deletion.
      await db.user.deleteMany({ where: { id: { in: [userId, otherId] } } });
    } finally { await db.$disconnect(); }
  });

  it('expense lifecycle and repeated delete', async () => {
    const row = await service.create(userId, input());
    expect(await balance()).toBe(880000);
    await service.update(row.id, userId, { amount: 150000 });
    expect(await balance()).toBe(850000);
    await service.remove(row.id, userId);
    expect(await balance()).toBe(1000000);
    await expect(service.remove(row.id, userId)).rejects.toThrow('not found');
    expect(await balance()).toBe(1000000);
  });

  it('income and description-only change', async () => {
    const row = await service.create(userId, input(120000, 'INCOME'));
    await service.update(row.id, userId, { description: 'synthetic only' });
    expect(await balance()).toBe(1120000);
    await service.update(row.id, userId, { amount: 150000 });
    expect(await balance()).toBe(1150000);
    await service.remove(row.id, userId);
    expect(await balance()).toBe(1000000);
  });

  it('concurrent creates do not lose balance updates', async () => {
    await Promise.all([service.create(userId, input()), service.create(userId, input())]);
    expect(await balance()).toBe(760000);
    expect(await db.transaction.count({ where: { userId } })).toBe(2);
  });

  it('concurrent edits reverse only the serialized previous value', async () => {
    const row = await service.create(userId, input());
    await Promise.all([
      service.update(row.id, userId, { amount: 150000 }),
      service.update(row.id, userId, { amount: 180000 }),
    ]);
    const saved = await db.transaction.findUniqueOrThrow({ where: { id: row.id } });
    expect(await balance()).toBe(1000000 - saved.amount);
  });

  it('concurrent delete/update and double delete cannot reverse twice', async () => {
    const row = await service.create(userId, input());
    const results = await Promise.allSettled([
      service.update(row.id, userId, { amount: 150000 }),
      service.remove(row.id, userId),
      service.remove(row.id, userId),
    ]);
    expect(results.slice(1).filter(r => r.status === 'fulfilled')).toHaveLength(1);
    expect(await balance()).toBe(1000000);
    expect(await db.transaction.count({ where: { userId } })).toBe(0);
  });

  it.each(['create', 'update', 'remove'])('real DB rollback after balance write in %s', async (operation) => {
    const row = operation === 'create' ? null : await service.create(userId, input());
    const before = await balance();
    // Real PostgreSQL callback; fault occurs AFTER an actual account write.
    const failing = makeService({
      $transaction: (op: any, options: any) => db.$transaction((tx: any) => op(new Proxy(tx, {
        get(target, property) {
          if (property !== 'account') return target[property];
          return new Proxy(target.account, { get(account, method) {
            if (method !== 'updateMany') return account[method];
            return async (args: any) => { await account.updateMany(args); throw new Error('DEV01 injected rollback'); };
          } });
        },
      })), options),
    });
    const action = operation === 'create' ? failing.create(userId, input()) : operation === 'update'
      ? failing.update(row!.id, userId, { amount: 150000 }) : failing.remove(row!.id, userId);
    await expect(action).rejects.toThrow('DEV01 injected rollback');
    expect(await balance()).toBe(before);
    expect(await db.transaction.count({ where: { userId } })).toBe(row ? 1 : 0);
    if (row) expect((await db.transaction.findUniqueOrThrow({ where: { id: row.id } })).amount).toBe(120000);
  });

  it('foreign resources and foreign user cannot mutate either ledger', async () => {
    await expect(service.create(userId, { ...input(), accountId: foreignAccountId })).rejects.toThrow();
    await expect(service.create(userId, { ...input(), categoryId: foreignCategoryId })).rejects.toThrow();
    const row = await service.create(userId, input());
    await expect(service.update(row.id, otherId, { amount: 1 })).rejects.toThrow();
    await expect(service.remove(row.id, otherId)).rejects.toThrow();
    expect(await balance()).toBe(880000);
    expect((await db.account.findUniqueOrThrow({ where: { id: foreignAccountId } })).balance).toBe(1000000);
  });

  it('overflow rejects the inserted record and preserves the existing balance', async () => {
    await db.account.update({ where: { id: accountId }, data: { balance: 2147483647 } });
    await expect(service.create(userId, input(1, 'INCOME'))).rejects.toThrow('integer range');
    expect(await balance()).toBe(2147483647);
    expect(await db.transaction.count({ where: { userId } })).toBe(0);
  });

  it('notification failure after commit still returns success', async () => {
    alerts.createNotification.mockRejectedValueOnce(new Error('synthetic unavailable'));
    const row = await service.create(userId, input());
    expect(await db.transaction.findUnique({ where: { id: row.id } })).not.toBeNull();
    expect(await balance()).toBe(880000);
  });
});
