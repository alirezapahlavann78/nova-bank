# Local web quick start (Windows, macOS, Linux)

Prerequisites: **Node.js22 + Corepack**, **Docker Desktop/Compose v2 running**, Git.
Run from the repository root in a terminal (PowerShell works):

```sh
corepack pnpm local:setup
corepack pnpm local:start
```

First command: frozen dependency install (native bcrypt build must succeed), create missing
ignored API/mobile env files with random auth secrets, start existing Compose services and wait
for health, generate Prisma, deploy committed migrations into isolated local Postgres, build shared
packages. No seed, reset, `db push`, new account or data deletion. Setup is NOT a production deploy.
Subsequent runs only need `corepack pnpm local:start`. Rerun setup after pulling migrations or
package changes (stop existing app servers first). Internet is needed for dependencies/Prisma engines.

Open **http://localhost:8081** after both servers compile. API health:
**http://localhost:3000/api/v1/health**. Register/login normally; no sample credentials.
Ctrl+C stops API and Expo; database remains running and data stays in Docker volume.
Optional stop of database containers (not volumes):
`docker compose -f infrastructure/docker/docker-compose.yml stop`.

## Existing env / safety

Existing `.env` files are NEVER overwritten. If configuration check fails, edit them privately.
This runner supports only the repository's isolated local Compose DB:
`localhost:5432/nova_bank`, user `nova` (default local Compose password in example), API3000,
prefix/api/v1 and local browser API URL. Use a dedicated development database, never a tunnel to
production; localhost alone cannot prove a database is disposable. Review this before first setup.
Example default auth secrets must be replaced by unique random32+character values if an older env
already exists. Do not paste secrets into chat or commit env files. `local:check` validates config
without Docker, migration or network, and `test:local-launcher` runs pure guard/file-creation tests.

For changed ports, remote databases or physical phones use the existing manual setup in
`tools/local-runtime/README.md`. Browser-facing localhost is correct only when browser/API run on
the same computer; do not use this local runner as an Arena remote API/proxy setup.

## Failure means stop, not success

Docker unavailable/port conflict: start Docker Desktop or stop your own conflicting service; launcher
does not kill unrelated processes. Migration error: inspect exact error and database history; never
reset existing data to force success. Prisma TLS/download failure or native bcrypt build error must
be resolved locally; do not ignore exit codes. Failed child stops the other application server.
Reports/provider/runtime acceptance limitations from Sprint4.3 still apply; running is not QA PASS.

Validation in coding environment:3launcher tests PASS;Node syntax and git diff checks PASS.
No Docker binary in sandbox, so full install/migration/server orchestration and Windows process
shutdown were NOT executed or claimed accepted. No browser screenshots/visual proof provided.
