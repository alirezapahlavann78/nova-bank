import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import ts from 'typescript';
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const emit = source => ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const url = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const utilsUrl = url(emit(read('utils/accountsCards.ts')));
const m = await import(utilsUrl);
const { validRecordId, latinDigits, safeLast4, maskedCard, maskedAccount, parseMoneyRecord, parseMoneyList, buildRecordPayload, createMutationGate } = m;
const owner = 'local-test-owner';
const id = '11111111-1111-4111-8111-111111111111';
const otherId = '22222222-2222-4222-8222-222222222222';
const account = { id, userId: owner, name: 'حساب آزمایش', type: 'BANK', balance: 0, currency: 'IRT', isActive: true, accountNumber: 'IR123456789012345678901234', bank: { name: 'نام ارائه‌دهنده' } };
const card = { id: otherId, userId: owner, accountId: id, name: 'برچسب کارت', last4: '1234', cardType: 'DEBIT', isActive: true };
const form = { name: 'نام', type: 'BANK', currency: 'IRT', balance: '۰', last4: '', accountId: '' };
const accounts = () => [parseMoneyRecord(account, owner, 'accounts')];
test('UUID-only route IDs, no path injection or array IDs', () => {
  assert.equal(validRecordId(id), true);
  for (const invalid of ['', 'test-id', '../accounts', id + '/pay', [id], null, '%2F']) assert.equal(validRecordId(invalid), false);
});
test('accounts preserve authoritative zero/null and omit raw account identifiers', () => {
  const result = parseMoneyRecord(account, owner, 'accounts', id);
  assert.equal(result.balance, 0); assert.equal(result.bank, 'نام ارائه‌دهنده');
  assert.equal(result.maskedNumber, '•••• ۱۲۳۴');
  assert.equal(JSON.stringify(result).includes(account.accountNumber), false);
  assert.equal(Object.hasOwn(result, 'userId'), false);
  for (const invalid of [null, undefined, '', '12', NaN, 0.1, Infinity]) assert.equal(parseMoneyRecord({ ...account, balance: invalid }, owner, 'accounts').balance, null);
});
test('details and lists fail closed on foreign owner or unexpected identity', () => {
  for (const [kind, value] of [['accounts', account], ['cards', card]]) {
    assert.throws(() => parseMoneyRecord(value, 'foreign', kind));
    assert.throws(() => parseMoneyRecord({ ...value, id: '' }, owner, kind));
    assert.throws(() => parseMoneyRecord(value, owner, kind, '33333333-3333-4333-8333-333333333333'));
    assert.throws(() => parseMoneyList([value, value], owner, kind));
    assert.deepEqual(parseMoneyList([], owner, kind), []);
  }
});
test('card numbers accept only final four; no full PAN or secret fields enter view model', () => {
  for (const invalid of ['1234567812345678', '123', null, 'abcd', '12 4']) assert.equal(safeLast4(invalid), '');
  assert.equal(safeLast4('۱۲۳۴'), '1234');
  assert.equal(maskedCard('1234'), '•••• •••• •••• ۱۲۳۴');
  assert.equal(maskedCard('1234567812345678'), 'شماره پوشیده در دسترس نیست');
  const row = parseMoneyRecord({ ...card, pan: 'secret-test-pan', cvv: 'test-secret', pin: 'test-secret', expiry: 'invented' }, owner, 'cards');
  assert.deepEqual(Object.keys(row).sort(), ['accountId','active','createdAt','id','kind','last4','name','type','updatedAt'].sort());
  assert.equal(JSON.stringify(row).includes('secret'), false);
});
test('missing account/provider/status fields remain unknown, archive is not block', () => {
  const row = parseMoneyRecord({ id, userId: owner }, owner, 'accounts');
  assert.equal(row.name, null); assert.equal(row.active, null); assert.equal(row.bank, null); assert.equal(row.currency, null);
  const archived = parseMoneyRecord({ ...card, isActive: false, cardType: '__proto__' }, owner, 'cards');
  assert.equal(archived.active, false); assert.equal(archived.type, null);
  assert.equal(maskedAccount(null), 'شناسه پوشیده در دسترس نیست');
});
test('create account requires explicit integer balance, preserves currencies without conversion', () => {
  for (const currency of ['IRT','USD','EUR']) assert.deepEqual(buildRecordPayload('accounts', { ...form, currency }, false, []), { name: 'نام', type: 'BANK', currency, initialBalance: 0 });
  assert.equal(buildRecordPayload('accounts', { ...form, balance: '١٢٣' }, false, []).initialBalance, 123);
  for (const invalid of ['', '-1', '1.2', '1e3', '2,000', '2147483648']) assert.throws(() => buildRecordPayload('accounts', { ...form, balance: invalid }, false, []));
  assert.throws(() => buildRecordPayload('accounts', { ...form, currency: 'IRR' }, false, []));
  assert.equal(latinDigits('۰١۲'), '012');
});
test('names/types and edit payloads are allowlisted; never patch balances or identifiers', () => {
  assert.deepEqual(buildRecordPayload('accounts', { ...form, balance: '999', accountNumber: 'not-allowed', bankId: id }, true, []), { name: 'نام' });
  for (const name of ['', ' ', 'a'.repeat(101)]) assert.throws(() => buildRecordPayload('accounts', { ...form, name }, true, []));
  assert.throws(() => buildRecordPayload('accounts', { ...form, type: '__proto__' }, false, []));
});
test('card create requires selected own active account and only four digits', () => {
  const input = { ...form, type: 'DEBIT', last4: '۱۲۳۴', accountId: id };
  assert.deepEqual(buildRecordPayload('cards', input, false, accounts()), { name: 'نام', cardType: 'DEBIT', last4: '1234', accountId: id });
  assert.throws(() => buildRecordPayload('cards', input, false, []));
  assert.throws(() => buildRecordPayload('cards', input, false, [{ ...accounts()[0], active: false }]));
  for (const last4 of ['', '1234567812345678', '123', 'test']) assert.throws(() => buildRecordPayload('cards', { ...input, last4 }, false, accounts()));
  assert.deepEqual(buildRecordPayload('cards', input, true, []), { name: 'نام', cardType: 'DEBIT', last4: '1234' });
});
test('mutation gate serializes double clicks and never retries ambiguous failures', async () => {
  const gate = createMutationGate(); let finish; let calls = 0;
  const first = gate.run(() => { calls++; return new Promise(resolve => { finish = resolve; }); });
  assert.equal(await gate.run(async () => { calls++; }), 'busy');
  finish(); assert.equal(await first, 'success'); assert.equal(calls, 1);
  assert.equal(await gate.run(async () => { throw new Error('server-private'); }), 'error');
  assert.equal(await gate.run(async () => { calls++; }), 'uncertain'); assert.equal(calls, 1);
});
test('mutation deadline reports uncertainty, late response cannot turn into success', async () => {
  const gate = createMutationGate(5); let finish;
  const pending = gate.run(() => new Promise(resolve => { finish = resolve; }));
  assert.equal(await pending, 'error'); finish();
  assert.equal(await gate.run(async () => {}), 'uncertain');
});
test('actual service uses existing authenticated CRUD; archive success must be confirmed', async () => {
  const apiUrl = url(emit(read('services/api.ts')));
  const service = await import(url(emit(read('services/accountsCards.ts')).replaceAll('"./api"', JSON.stringify(apiUrl)).replaceAll('"../utils/accountsCards"', JSON.stringify(utilsUrl))));
  const oldFetch = globalThis.fetch; const oldBase = process.env.EXPO_PUBLIC_API_URL;
  const calls = []; let result = { success: true };
  process.env.EXPO_PUBLIC_API_URL = 'https://local-test.invalid/api/v1';
  globalThis.fetch = async (endpoint, options) => { calls.push({ endpoint, options }); return { ok: true, status: 200, json: async () => result }; };
  try {
    await service.readMoneyRecords('accounts', 'test-token');
    await service.readMoneyRecords('cards', 'test-token', otherId);
    await service.createMoneyRecord('accounts', 'test-token', { name: 'test' });
    await service.updateMoneyRecord('cards', otherId, 'test-token', { name: 'edited' });
    await service.archiveMoneyRecord('accounts', id, 'test-token');
    assert.deepEqual(calls.map(call => call.options.method), ['GET','GET','POST','PATCH','DELETE']);
    assert.equal(calls.every(call => call.options.headers.Authorization === 'Bearer test-token'), true);
    result = { success: false }; await assert.rejects(() => service.archiveMoneyRecord('cards', otherId, 'test-token'));
    assert.throws(() => service.readMoneyRecords('accounts', 'test-token', '../x'));
  } finally { globalThis.fetch = oldFetch; if (oldBase === undefined) delete process.env.EXPO_PUBLIC_API_URL; else process.env.EXPO_PUBLIC_API_URL = oldBase; }
});
test('routes/states/confirmations and privacy boundary are wired without extra primary tabs', () => {
  for (const kind of ['accounts','cards']) {
    for (const file of [`app/money/${kind}.tsx`, `app/money/${kind}/[id].tsx`, `app/money/${kind}/new.tsx`]) assert.equal(existsSync(new URL(`../${file}`, import.meta.url)), true);
    assert.match(read(`app/money/${kind}/[id].tsx`), /key=\{value\}/);
  }
  const ui = read('components/features/money/MoneyModuleUI.tsx');
  for (const component of ['NovaPage','PageHeader','CardSurface','StatusBadge','LoadingState','ErrorState','EmptyState']) assert.match(ui, new RegExp(`<${component}`));
  assert.match(ui, /وضعیت رکورد|آرشیوشده در نوا/);
  const edit = read('components/features/money/MoneyRecordForm.tsx');
  assert.match(edit, /<ConfirmationSheet/); assert.match(edit, /maxLength=\{4\}/);
  assert.match(read('components/features/money/MoneyRecordDetail.tsx'), /<ConfirmationSheet/);
  const hooks = read('hooks/useMoneyRecords.ts');
  assert.match(hooks, /current.current !== identity/); assert.match(hooks, /started === epoch.current/);
  assert.doesNotMatch(read('services/accountsCards.ts'), /\/block|\/unblock/);
  const tabs = read('app/(tabs)/_layout.tsx');
  assert.equal((tabs.match(/<Tabs.Screen/g) ?? []).length - (tabs.match(/href: null/g) ?? []).length, 6);
});
