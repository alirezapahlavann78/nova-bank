import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Execute production pure TypeScript logic without adding a test/runtime dependency.
const source = readFileSync(new URL('../utils/home.ts', import.meta.url), 'utf8');
const emitted = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { homeDisplayName, HOME_SHORTCUTS, requestHomeProfile } = await import(`data:text/javascript;base64,${Buffer.from(emitted).toString('base64')}`);
const profile = { id: 'test-profile', phone: 'not-a-display-name', locale: 'fa-IR', timezone: 'Asia/Tehran' };
const flush = () => new Promise(resolve => setImmediate(resolve));

test('welcome uses available trimmed names, never phone or invented identity', () => {
  assert.equal(homeDisplayName(null), '');
  assert.equal(homeDisplayName(profile), '');
  assert.equal(homeDisplayName({ firstName: '  ', lastName: null }), '');
  assert.equal(homeDisplayName({ firstName: ' مریم ', lastName: ' رضایی ' }), 'مریم رضایی');
  assert.equal(homeDisplayName({ firstName: null, lastName: ' رضایی ' }), 'رضایی');
});
test('shortcuts are exactly five distinct canonical product routes, not legacy tabs', () => {
  assert.deepEqual(HOME_SHORTCUTS.map(item => item.route), ['/money', '/pay', '/grow', '/credit', '/ai']);
  assert.equal(new Set(HOME_SHORTCUTS.map(item => item.label)).size, 5);
});
test('no session means unavailable and no network call', () => {
  const states = [];
  requestHomeProfile(null, () => { throw new Error('must not request'); }, state => states.push(state));
  assert.deepEqual(states, [{ status: 'unavailable' }]);
});
test('real loader result moves loading -> ready with exact identity', async () => {
  const states = []; const user = { ...profile, firstName: 'مریم' };
  requestHomeProfile('test-token', async token => { assert.equal(token, 'test-token'); return user; }, state => states.push(state));
  assert.deepEqual(states, [{ status: 'loading' }]);
  await flush();
  assert.deepEqual(states, [{ status: 'loading' }, { status: 'ready', user }]);
});
test('missing name is empty profile, never empty financial records', async () => {
  const states = [];
  requestHomeProfile('test-token', async () => profile, state => states.push(state));
  await flush(); assert.deepEqual(states.at(-1), { status: 'empty', user: profile });
});
test('HTTP/loader error exposes no raw details, then retry can succeed', async () => {
  const states = [];
  requestHomeProfile('test-token', async () => { throw new Error('private server detail'); }, state => states.push(state));
  await flush(); assert.deepEqual(states.at(-1), { status: 'error' });
  requestHomeProfile('test-token', async () => ({ ...profile, firstName: 'مریم' }), state => states.push(state));
  await flush(); assert.equal(states.at(-1).status, 'ready');
  assert.equal(JSON.stringify(states).includes('private server detail'), false);
});
test('malformed identity is an error, not an empty successful account', async () => {
  for (const invalid of [null, {}, { ...profile, id: '' }]) {
    const states = [];
    requestHomeProfile('test-token', async () => invalid, state => states.push(state));
    await flush(); assert.deepEqual(states.at(-1), { status: 'error' });
  }
});
test('cancelled/old-session request cannot overwrite current result', async () => {
  let resolveOld; const states = [];
  const cancel = requestHomeProfile('old', () => new Promise(resolve => { resolveOld = resolve; }), state => states.push(state));
  cancel();
  requestHomeProfile('new', async () => ({ ...profile, firstName: 'تازه' }), state => states.push(state));
  await flush();
  resolveOld({ ...profile, firstName: 'قدیمی' }); await flush();
  assert.equal(states.at(-1).user.firstName, 'تازه');
  assert.equal(states.filter(state => state.status === 'ready').length, 1);
});
test('unmounted rejected request does not publish an error', async () => {
  let reject; const states = [];
  const cancel = requestHomeProfile('old', () => new Promise((_, fail) => { reject = fail; }), state => states.push(state));
  cancel(); reject(new Error('late')); await flush();
  assert.deepEqual(states, [{ status: 'loading' }]);
});
test('hung request times out and ignores late identity', async () => {
  const states = []; let resolve;
  requestHomeProfile('test', () => new Promise(done => { resolve = done; }), state => states.push(state), 5);
  await new Promise(done => setTimeout(done, 20));
  assert.deepEqual(states.at(-1), { status: 'error' });
  resolve({ ...profile, firstName: 'دیر' }); await flush();
  assert.deepEqual(states.at(-1), { status: 'error' });
});
test('Home composition uses shared shell/states and truthful unavailable financial copy', () => {
  const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const page = read('app/(tabs)/home.tsx');
  assert.match(page, /NovaPage edges=\{\[\]\}/);
  for (const section of ['HomeWelcome', 'HomeShortcuts', 'HomeProfileStatus']) assert.match(page, new RegExp(`<${section}`));
  assert.match(read('components/features/home/HomeFinancialOverview.tsx'), /به معنی صفر بودن موجودی یا نبود تراکنش نیست/);
  for (const section of ['HomeFinancialOverview', 'HomeAccountsSection', 'HomeRecentTransactions', 'HomeGoalsSection', 'HomeCreditPreview', 'HomeUnavailableSections']) assert.match(page, new RegExp(`<${section}`));
  assert.match(page, /dir: 'rtl'/);
  assert.doesNotMatch(page, /direction: 'rtl'/); // RN Web rejects ViewStyle.direction
  assert.doesNotMatch(page, /HomeMetric|balanceAmount|formatCurrency|GlobalHeader|\/accounts|\/reports/);
  const states = read('components/features/home/HomeProfileStatus.tsx');
  for (const component of ['LoadingState', 'Skeleton', 'ErrorState', 'EmptyState']) assert.match(states, new RegExp(`<${component}`));
  assert.match(states, /onAction=\{onRetry\}/);
  const hook = read('hooks/useHomeProfile.ts');
  assert.match(hook, /getWithAuth<User>\('\/users\/me'/);
  assert.match(hook, /result.token === accessToken/);
  assert.match(hook, /result.attempt === attempt/);
});
