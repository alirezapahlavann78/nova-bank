// Local web development only. No reset, seed, production deploy or credential printing.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import net from 'node:net';

const root = fileURLToPath(new URL('../../', import.meta.url));
const compose = ['compose', '-f', 'infrastructure/docker/docker-compose.yml'];
export function parseEnv(source) {
  return Object.fromEntries(source.split(/\r?\n/).flatMap(line => {
    const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match) return [];
    let value = match[2];
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    else value = value.replace(/\s+#.*$/, '').trim();
    return [[match[1], value]];
  }));
}
export function validateLocal(api, mobile) {
  const db = new URL(api.DATABASE_URL);
  if (!['postgres:', 'postgresql:'].includes(db.protocol) || !['localhost', '127.0.0.1'].includes(db.hostname) || (db.port && db.port !== '5432') || db.pathname !== '/nova_bank' || db.username !== 'nova') {
    throw new Error('Refusing database operation: use the isolated local Compose database (localhost:5432/nova_bank, user nova). Existing env was not changed.');
  }
  if (api.NODE_ENV === 'production' || api.PORT !== '3000' || api.API_PREFIX !== '/api/v1') throw new Error('This launcher requires development PORT=3000 and API_PREFIX=/api/v1.');
  for (const key of ['JWT_SECRET', 'REFRESH_TOKEN_SECRET']) if (!api[key] || api[key].length < 32 || api[key].startsWith('change-me')) throw new Error(`Set a unique local ${key} in apps/api/.env; never paste it into chat.`);
  if (!['http://localhost:3000/api/v1', 'http://127.0.0.1:3000/api/v1'].includes(mobile.EXPO_PUBLIC_API_URL)) throw new Error('For this local web launcher set apps/mobile/.env EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1.');
}
export function createLocalEnv(directory) {
  const api = path.join(directory, 'apps/api/.env');
  const mobile = path.join(directory, 'apps/mobile/.env');
  if (!existsSync(api)) {
    const template = readFileSync(path.join(directory, '.env.example'), 'utf8')
      .replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${randomBytes(32).toString('hex')}`)
      .replace(/^REFRESH_TOKEN_SECRET=.*$/m, `REFRESH_TOKEN_SECRET=${randomBytes(32).toString('hex')}`);
    writeFileSync(api, template, { flag: 'wx', mode: 0o600 });
    console.log('Created apps/api/.env with random local auth secrets (not printed).');
  }
  if (!existsSync(mobile)) writeFileSync(mobile, 'EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1\n', { flag: 'wx', mode: 0o600 });
}
function readConfiguration() {
  if (!existsSync(path.join(root, 'apps/api/.env')) || !existsSync(path.join(root, 'apps/mobile/.env'))) throw new Error('Run corepack pnpm local:setup first.');
  const api = parseEnv(readFileSync(path.join(root, 'apps/api/.env'), 'utf8'));
  const mobile = parseEnv(readFileSync(path.join(root, 'apps/mobile/.env'), 'utf8'));
  validateLocal(api, mobile);
  return { api, mobile };
}
function child(command, args, env = {}) {
  return spawn(command, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, ...env } });
}
async function run(command, args, env) {
  await new Promise((resolve, reject) => {
    const process = child(command, args, env);
    process.once('error', () => reject(new Error(`${command} not available. Install Node22/Corepack and Docker Desktop, then retry.`)));
    process.once('exit', code => code === 0 ? resolve() : reject(new Error(`${command} step failed (exit ${code}). Stop here and resolve the error above; no reset will be performed.`)));
  });
}
const pnpm = (args, env) => run('corepack', ['pnpm', ...args], env);
async function portFree(port) {
  await new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', () => reject(new Error(`Port ${port} is in use. Stop your existing server; this script will not kill it.`)));
    server.listen(port, '0.0.0.0', () => server.close(resolve));
  });
}
async function database() { await run('docker', [...compose, 'up', '-d', '--wait', '--wait-timeout', '90']); }
async function main() {
  if (Number(process.versions.node.split('.')[0]) < 22) throw new Error('Use Node.js22 or newer.');
  const mode = process.argv[2];
  if (!['--setup', '--start', '--check'].includes(mode)) throw new Error('Use local:setup, local:start or local:check.');
  if (mode === '--setup') createLocalEnv(root);
  const { api, mobile } = readConfiguration();
  if (mode === '--check') { console.log('Local configuration checks passed. This does not verify Docker, migrations, API or browser runtime.'); return; }
  await portFree(3000); await portFree(8081);
  if (mode === '--setup') {
    await pnpm(['install', '--frozen-lockfile']);
    await database();
    await pnpm(['--filter', '@nova-bank/api', 'exec', 'prisma', 'generate', '--schema', 'prisma/schema.prisma'], api);
    console.log('Applying committed migrations to the validated isolated local database only.');
    await pnpm(['--filter', '@nova-bank/api', 'exec', 'prisma', 'migrate', 'deploy', '--schema', 'prisma/schema.prisma'], api);
    await pnpm(['-r', '--filter', './packages/*', 'build']);
    console.log('Setup finished. Run: corepack pnpm local:start');
    return;
  }
  await database();
  const processes = [];
  let stopping = false;
  const stop = (code = 0) => {
    if (stopping) return;
    stopping = true;
    for (const process of processes) {
      if (process.exitCode !== null) continue;
      if (globalThis.process.platform === 'win32') spawnSync('taskkill', ['/pid', String(process.pid), '/T', '/F'], { stdio: 'ignore' });
      else { try { globalThis.process.kill(-process.pid, 'SIGTERM'); } catch { process.kill('SIGTERM'); } }
    }
    console.log('Development servers stopped. Database volumes preserved.');
    globalThis.process.exitCode = code;
  };
  const start = (args, env) => {
    const process = spawn('corepack', ['pnpm', ...args], { cwd: root, stdio: 'inherit', shell: globalThis.process.platform === 'win32', detached: globalThis.process.platform !== 'win32', env: { ...globalThis.process.env, ...env } });
    processes.push(process);
    process.once('error', () => stop(1));
    process.once('exit', code => { if (!stopping) stop(code || 1); });
  };
  process.once('SIGINT', () => stop()); process.once('SIGTERM', () => stop());
  start(['--filter', '@nova-bank/api', 'dev'], api);
  start(['--filter', '@nova-bank/mobile', 'exec', 'expo', 'start', '--web', '--port', '8081', '--host', 'lan'], { ...mobile, BROWSER: 'none' });
  console.log('\nOpen http://localhost:8081 (API: http://localhost:3000/api/v1/health).\nWait for BOTH servers to finish compiling. Register/login through the real UI.\nCtrl+C stops both app servers; Docker data is retained.\n');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
