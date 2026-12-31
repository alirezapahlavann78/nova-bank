import { TransactionsService } from '../src/transactions/transactions.service';

// Keep unit tests independent of generated Prisma, bcrypt and unrelated domains.
jest.mock('../src/prisma/prisma.service', () => ({ PrismaService: class {} }));
jest.mock('../src/notifications/notifications.service', () => ({ NotificationsService: class {} }));
jest.mock('../src/budgets/budgets.service', () => ({ BudgetsService: class {} }));

const dto = (amount = 120000, type = 'EXPENSE') => ({
  accountId: 'a', categoryId: 'c', type, amount, transactionDate: '2026-12-14T12:00:00.000Z',
});

// Transactional in-memory double: tests service orchestration, NOT DB isolation.
function fixture() {
  let state: any = {
    accounts: [{ id: 'a', userId: 'u', balance: 1000000, isActive: true }, { id: 'b', userId: 'v', balance: 1000000, isActive: true }],
    categories: [{ id: 'c', userId: 'u', isSystem: false }, { id: 'd', userId: 'v', isSystem: false }, { id: 'public', userId: null, isSystem: true }], rows: [],
  };
  let sequence = 0;
  const matches = (record: any, where: any) => Object.entries(where).every(([k, v]) => record[k] === v);
  const tx: any = {
    account: {
      findFirst: jest.fn(async ({ where }) => state.accounts.find((a: any) => matches(a, where)) ?? null),
      updateMany: jest.fn(async ({ where, data }) => {
        const a = state.accounts.find((a: any) => matches(a, where));
        if (!a) return { count: 0 };
        a.balance += data.balance.increment;
        return { count: 1 };
      }),
    },
    category: { findFirst: jest.fn(async ({ where }) => state.categories.find((c: any) => matches(c, where)) ?? null) },
    transaction: {
      findFirst: jest.fn(async ({ where }) => state.rows.find((r: any) => matches(r, where)) ?? null),
      create: jest.fn(async ({ data }) => { const row = { ...data, id: `t${++sequence}` }; state.rows.push(row); return { ...row }; }),
      update: jest.fn(async ({ where, data }) => { const row = state.rows.find((r: any) => matches(r, where)); Object.assign(row, data); return { ...row }; }),
      delete: jest.fn(async ({ where }) => { state.rows = state.rows.filter((r: any) => !matches(r, where)); }),
    },
  };
  const prisma = { $transaction: jest.fn(async (op: any, options: any) => {
    expect(options).toEqual({ isolationLevel: 'Serializable' });
    const before = structuredClone(state);
    try { return await op(tx); } catch (error) { state = before; throw error; }
  }) };
  const notifications = { getPreferences: jest.fn(async () => ({ transactionAlerts: true })), createNotification: jest.fn(async () => ({})) };
  const budgets = { checkBudgetAlerts: jest.fn(async () => undefined) };
  const service = new TransactionsService(prisma as any, notifications as any, budgets as any);
  return { service, tx, prisma, notifications, budgets, state: () => state, balance: () => state.accounts[0].balance };
}

describe('DEV-01 manual transaction unit regressions', () => {
  it('expense 1000000 -> 880000 -> 850000 -> 1000000; repeated delete has no effect', async () => {
    const f = fixture();
    const row = await f.service.create('u', dto());
    expect(f.balance()).toBe(880000);
    await f.service.update(row.id, 'u', { amount: 150000 });
    expect(f.balance()).toBe(850000);
    await f.service.remove(row.id, 'u');
    expect(f.balance()).toBe(1000000);
    await expect(f.service.remove(row.id, 'u')).rejects.toThrow('Transaction not found');
    expect(f.balance()).toBe(1000000);
  });

  it('income, description/date-only update and reversal preserve the correct balance', async () => {
    const f = fixture();
    const row = await f.service.create('u', dto(120000, 'INCOME'));
    expect(f.balance()).toBe(1120000);
    await f.service.update(row.id, 'u', { description: 'synthetic note', transactionDate: '2026-12-15T00:00:00Z' });
    expect(f.balance()).toBe(1120000);
    expect(f.tx.account.updateMany).toHaveBeenCalledTimes(1);
    await f.service.update(row.id, 'u', { amount: 150000 });
    expect(f.balance()).toBe(1150000);
    await f.service.remove(row.id, 'u');
    expect(f.balance()).toBe(1000000);
  });

  it.each([0, -1, 1.5, NaN, Infinity, 2147483648, Number.MAX_SAFE_INTEGER])('rejects invalid amount %s without writes', async (amount) => {
    const f = fixture();
    await expect(f.service.create('u', dto(amount))).rejects.toThrow();
    expect(f.prisma.$transaction).not.toHaveBeenCalled();
    expect(f.balance()).toBe(1000000);
  });

  it('rejects update amounts and unknown account/type/category fields', async () => {
    const f = fixture();
    const row = await f.service.create('u', dto());
    for (const patch of [{ amount: 0 }, { amount: 2147483648 }, { accountId: 'b' }, { type: 'INCOME' }, { categoryId: 'd' }]) {
      await expect(f.service.update(row.id, 'u', patch as any)).rejects.toThrow();
    }
    expect(f.balance()).toBe(880000);
  });

  it.each(['create', 'update', 'remove'])('rolls back %s when a later step fails (double only)', async (operation) => {
    const f = fixture();
    if (operation === 'create') {
      f.tx.account.updateMany.mockRejectedValueOnce(new Error('balance write failed'));
      await expect(f.service.create('u', dto())).rejects.toThrow('balance write failed');
      expect(f.state().rows).toHaveLength(0);
    } else {
      const row = await f.service.create('u', dto());
      f.tx.transaction[operation === 'remove' ? 'delete' : 'update'].mockRejectedValueOnce(new Error('record write failed'));
      await expect(operation === 'remove' ? f.service.remove(row.id, 'u') : f.service.update(row.id, 'u', { amount: 150000 })).rejects.toThrow();
      expect(f.state().rows[0].amount).toBe(120000);
      expect(f.balance()).toBe(880000);
      return;
    }
    expect(f.balance()).toBe(1000000);
    expect(f.notifications.getPreferences).not.toHaveBeenCalled();
  });

  it('rejects balance overflow and underflow without persisting changes', async () => {
    const f = fixture();
    f.state().accounts[0].balance = 2147483647;
    await expect(f.service.create('u', dto(1, 'INCOME'))).rejects.toThrow('integer range');
    expect(f.state().rows).toHaveLength(0);
    f.state().accounts[0].balance = -2147483648;
    await expect(f.service.create('u', dto(1))).rejects.toThrow('integer range');
    expect(f.state().rows).toHaveLength(0);
  });

  it('rejects create-stage failures, inactive account, invalid date and TRANSFER', async () => {
    const f = fixture();
    f.tx.transaction.create.mockRejectedValueOnce(new Error('insert failed'));
    await expect(f.service.create('u', dto())).rejects.toThrow('insert failed');
    f.state().accounts[0].isActive = false;
    await expect(f.service.create('u', dto())).rejects.toThrow('inactive');
    await expect(f.service.create('u', { ...dto(), transactionDate: 'bad' })).rejects.toThrow('date');
    await expect(f.service.create('u', dto(1, 'TRANSFER'))).rejects.toThrow('manual');
    expect(f.balance()).toBe(1000000);
  });

  it('enforces two-user ownership and denies public/system categories under current contract', async () => {
    const f = fixture();
    for (const patch of [{ accountId: 'b' }, { categoryId: 'd' }, { categoryId: 'public' }]) {
      await expect(f.service.create('u', { ...dto(), ...patch })).rejects.toThrow();
    }
    const row = await f.service.create('u', dto());
    await expect(f.service.update(row.id, 'v', { amount: 1 })).rejects.toThrow('not found');
    await expect(f.service.remove(row.id, 'v')).rejects.toThrow('not found');
    expect(f.balance()).toBe(880000);
    expect(f.state().accounts[1].balance).toBe(1000000);
    // Also reject legacy rows with a foreign account or category.
    for (const patch of [{ accountId: 'b' }, { categoryId: 'd' }, { categoryId: 'public' }, { type: 'TRANSFER' }]) {
      const original = { ...f.state().rows[0] };
      Object.assign(f.state().rows[0], patch);
      await expect(f.service.update(row.id, 'u', { description: 'no' })).rejects.toThrow();
      await expect(f.service.remove(row.id, 'u')).rejects.toThrow();
      f.state().rows[0] = original;
    }
    expect(f.balance()).toBe(880000);
  });

  it.each(['preferences', 'notification', 'budget'])('post-commit %s failure still returns a committed transaction', async (failure) => {
    const f = fixture();
    if (failure === 'preferences') f.notifications.getPreferences.mockRejectedValueOnce(new Error('offline'));
    if (failure === 'notification') f.notifications.createNotification.mockRejectedValueOnce(new Error('offline'));
    if (failure === 'budget') f.budgets.checkBudgetAlerts.mockRejectedValueOnce(new Error('offline'));
    f.notifications.getPreferences.mockImplementation(async () => {
      expect(f.balance()).toBe(880000);
      if (failure === 'preferences') throw new Error('offline');
      return { transactionAlerts: true };
    });
    expect((await f.service.create('u', dto())).id).toBeDefined();
    expect(f.balance()).toBe(880000);
    expect(f.state().rows).toHaveLength(1);
    expect(f.prisma.$transaction).toHaveBeenCalledTimes(1);
  });

  it('rolls back a conflicting attempt before retrying the whole create', async () => {
    const f = fixture();
    f.tx.account.updateMany.mockRejectedValueOnce({ code: 'P2034' });
    await f.service.create('u', dto());
    expect(f.prisma.$transaction).toHaveBeenCalledTimes(2);
    expect(f.state().rows).toHaveLength(1);
    expect(f.balance()).toBe(880000);
    expect(f.notifications.createNotification).toHaveBeenCalledTimes(1);
  });

  it('rejects a failed balance predicate without persisting the transaction', async () => {
    const f = fixture();
    f.tx.account.updateMany.mockResolvedValueOnce({ count: 0 });
    await expect(f.service.create('u', dto())).rejects.toThrow('Account changed');
    expect(f.state().rows).toHaveLength(0);
    expect(f.balance()).toBe(1000000);
  });

  it('overflow while editing or deleting preserves both the old record and balance', async () => {
    const f = fixture();
    const row = await f.service.create('u', dto());
    // Synthetic boundary state, not a historical rebalance operation.
    f.state().accounts[0].balance = 2147483647;
    await expect(f.service.remove(row.id, 'u')).rejects.toThrow('integer range');
    expect(f.state().rows[0].amount).toBe(120000);
    f.state().accounts[0].balance = -2147483648;
    await expect(f.service.update(row.id, 'u', { amount: 150000 })).rejects.toThrow('integer range');
    expect(f.state().rows[0].amount).toBe(120000);
    expect(f.balance()).toBe(-2147483648);
  });

  it('retries only serialization conflicts, with bounded attempts and notifications once', async () => {
    const f = fixture();
    f.prisma.$transaction.mockRejectedValueOnce({ code: 'P2034' });
    await f.service.create('u', dto());
    expect(f.prisma.$transaction).toHaveBeenCalledTimes(2);
    expect(f.balance()).toBe(880000);
    expect(f.notifications.createNotification).toHaveBeenCalledTimes(1);
    const g = fixture();
    g.prisma.$transaction.mockRejectedValue({ code: 'P2034' });
    await expect(g.service.create('u', dto())).rejects.toEqual({ code: 'P2034' });
    expect(g.prisma.$transaction).toHaveBeenCalledTimes(4);
    expect(g.notifications.getPreferences).not.toHaveBeenCalled();
  });
});
