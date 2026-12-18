# Sprint 2.1 — Windows local runtime acceptance

Prepared, NOT accepted. This agent has access to a Linux sandbox, not your Windows machine.
No browser download is performed by these scripts. Default browser is installed Microsoft Edge;
set `$env:NOVA_BROWSER='chrome'` for installed Chrome. The isolated, locked Playwright
package is tooling only: no application dependencies/contracts were changed.

## 1. Local prerequisites (PowerShell, repository root)

Use Node 22 and Corepack pnpm 9.12.0; Docker Desktop must be running.
Do not reset/switch your working branch or overwrite existing `.env` files.

```powershell
corepack pnpm install --frozen-lockfile
if (!(Test-Path apps/api/.env)) { Copy-Item .env.example apps/api/.env }
if (!(Test-Path apps/mobile/.env)) { Copy-Item apps/mobile/.env.example apps/mobile/.env }
docker compose -f infrastructure/docker/docker-compose.yml up -d
corepack pnpm --filter @nova-bank/api exec prisma generate --schema prisma/schema.prisma
corepack pnpm --filter @nova-bank/api exec prisma migrate deploy --schema prisma/schema.prisma
npm ci --prefix tools/local-runtime --workspaces=false
```

Review `apps/api/.env` privately: DATABASE_URL must match your **isolated local**
Postgres database, JWT_SECRET and REFRESH_TOKEN_SECRET must be valid local secrets.
Never apply these commands to production or invent a test account. Existing Compose
contains local development settings; use those or your own explicitly configured ones.
Do not paste secrets into chat. Native bcrypt must build successfully during install.
No `db push`, reset or schema change is needed. Resolve migration/setup errors before testing.
API ConfigModule reads `.env` in API working directory.

In terminal A: `corepack pnpm --filter @nova-bank/api dev`.
Set `apps/mobile/.env` EXPO_PUBLIC_API_URL to your actual local API URL
(usually `http://localhost:3000/api/v1` for a browser on **the same Windows machine**).
An Arena remote preview cannot use browser-facing localhost: use a reachable API/proxy there.
In terminal B: `corepack pnpm --filter @nova-bank/mobile exec expo start --web --port 8081 --host lan`.
Register a legitimate local test user through the existing registration UI, or use
an existing authorized local test account. No tokens, mocks or guard bypasses.

## 2. Capture real login and run

In terminal C, repository root:

```powershell
$env:NOVA_BROWSER='msedge' # installed Edge; use chrome if appropriate
$env:NOVA_WEB_URL='http://localhost:8081'
powershell -NoProfile -File tools/local-runtime/Run-Acceptance.ps1 -Login
# Complete the REAL login in the opened browser, wait for /home, then press Enter.
powershell -NoProfile -File tools/local-runtime/Run-Acceptance.ps1 -List
powershell -NoProfile -File tools/local-runtime/Run-Acceptance.ps1
```

Login saves real browser storage to ignored `artifacts/session.json`. It may contain
credentials/tokens: never commit/share it. Expired sessions must be recaptured; failing
login/setup must not be interpreted as navigation acceptance. No API responses are mocked.
Playwright storageState does not serialize sessionStorage; if the app's storage mechanism
cannot survive capture, report a prerequisite failure rather than injecting tokens.
Reports/screenshots in ignored `artifacts/` may contain personal financial data. Review
and redact before sharing. Delete artifacts/session.json after testing.

40 discovered test cases: two viewports (390×844, 430×932), six-tab count/selection/round trips,
header profile/notifications/search from each tab and browser back, explicit unavailable
search text, all 8 static and 6 dynamic legacy redirects with exact final paths/IDs,
back after redirects, root/refresh session and clean-context protected-route guard.
Every normal test collects console errors/page errors and fails on them (no allowlist).
Screenshots and horizontal document overflow assertions supplement visual review.

## 3. Required manual evidence — NOT replaced by the automated suite

- At both viewports inspect each saved tab screenshot and live page: RTL, Vazirmatn,
  label/icon/active indicator, header/safe area, bottom overlap, clipped text/cards,
  blank/unresponsive content; scroll the entire page. Screenshots alone do not assert these.
- Click the actual **in-app back control** on profile, notifications and a canonical
  detail reached through its UI. Verify expected origin, no unexpected exit/loop.
- Automated legacy tests click normal same-origin anchors and observe browser-executed
  redirects. They can reload the document: they do NOT prove SPA/client-router transitions.
  Use existing UI links where available to exercise each legacy mapping. If a mapping has
  no UI entry point, record that client-router transition as unverified; do not claim PASS.
- For real detail content/back checks use legitimate IDs from your local data as well as
  the required synthetic `test-*` redirect IDs. Those IDs may yield not-found states.
- In a fresh browser context open `/money` and observe login redirect. Log in through UI;
  open `/`, verify `/home`; refresh `/money`, verify session; use actual logout control;
  reopen `/money`, verify login and denied financial data access. Capture URL/UI/network
  outcome for each step. Logout and post-logout authorization are manual, not automated.
- Capture runtime console errors and record all failures with repro/root cause before fixes.

Update the master board with real executed results and user review; do not mark Wave 2
DONE from discovery, HTTP responses, screenshots alone, or mere suite creation. Wave 3
remains unauthorized until all existing acceptance gates pass.


## Historical Sprint 3.0 Home Foundation coverage (additional, not Wave 2 acceptance)

`specs/home-foundation.spec.cjs` adds a real-session Home case in each configured viewport:
welcome, truthful financial availability copy, five contextual shortcuts, existing six tabs,
loading completion, shortcut destinations/return, overflow, screenshot and console/page errors.
Total suite discovery is now 42 cases; original 40 Wave 2 cases unchanged.
After the real login capture above, run only Home from repository-root PowerShell:

```powershell
Push-Location tools/local-runtime
npx --no-install playwright test specs/home-foundation.spec.cjs
Pop-Location
```

Manually also exercise slow network (loading+skeleton), failed `/users/me` then retry,
profile without names (no invented fallback), large system font scale (one-column shortcuts),
and RTL/header/tab overlap at both sizes. These states are unit-tested but not browser-verified
by suite discovery. Profile/financial empty states must not be confused: financial summary
is explicitly unavailable, not a claim about balances/transactions. Sprint 3.1 is not started.

## Sprint 3.1 Financial Command Center

After local API/DB setup and real login capture above, run from repository-root PowerShell:

```powershell
Push-Location tools/local-runtime
npx --no-install playwright test specs/home-foundation.spec.cjs specs/home-command-center.spec.cjs
Pop-Location
```

Both 390×844 and 430×932 projects run by default. Total discovery is now 48 cases:
40 deferred navigation cases, 2 real-session Home cases, 6 test-fixture financial-state cases.
The financial-state cases deliberately intercept only dashboard reads to test loading,
empty/error, targeted retry, null amounts/progress and foreign-row rejection. They still
require real auth/profile and are **not** proof of real financial API correctness. Fixtures
exist only in tests, never production UI. Full real-data acceptance must also execute the
Home case against real local accounts/transactions/goals/loans, including two distinct users.

Review `docs/ux/NOVA_HOME_FINANCIAL_CONTRACT_AUDIT.md`. Never expect currency totals,
verified bank sync, cash-flow totals, budget progress, market valuations or official credit
scores: those contracts are not safe/available for Home. Account/transaction destinations
are existing Wave 4 structural placeholders, not newly implemented modules.

Manual gates: verify Persian signed amounts (income +, expense −, transfer unsigned),
Toman/Rial labels without conversion, Jalali dates in Tehran, no zero for absent fields,
independent retry, focus-return refresh, ownership/session switching/logout, receipt timestamps
(not bank sync), two viewport layouts, large font scaling, overflow and header/tab spacing.
Inspect screenshots and console; record exact failures. Browser fixture tests and unit tests
do not replace this review. Wave 2.1 remains BLOCKED/DEFERRED; Sprint 3.0 acceptance pending;
Wave 4 not started or automatically authorized.

## Sprint 4.0 — Accounts & Cards acceptance (pending)
Run `npx --no-install playwright test specs/accounts-cards.spec.cjs` with a legitimately
captured session and configured API; both 390×844 and 430×932 projects are required.
Sandbox launch was blocked by missing Edge (exit1); no runtime pass or screenshot claimed.
The test checks malformed-ID failure and overflow only, not authenticated CRUD or in-app back.
Manually verify real empty/loading/error/retry lists, owned detail/deep link, confirmation cancel
and submit, double click, create/edit/archive refresh on Home/focus, inactive-account create rejection,
missing/foreign IDs with two real users, logout/session-switch while reads/writes are pending,
uncertain-write timeout and checking the list before recreating. Verify archived account does not
cascade cards; no bank-block semantics. Review long Persian labels, large fonts, mask order,
Jalali dates, zero vs missing, each currency, header/profile/notifications and six tabs, native/web
back and screenshots at both sizes. Use disposable authorized records; never record credentials,
full PAN/CVV/PIN or real account numbers in artifacts. These remain unverified acceptance gates.

## Sprint 4.1 — Transactions acceptance (pending)
Use the existing legitimate login capture and configured API, then run:
`npx --no-install playwright test specs/transactions.spec.cjs`.
Six cases are discoverable (three per 390×844/430×932); discovery is not execution.
The malformed-ID case was attempted at both sizes; launch failed before interaction because
Edge is absent. No download retried. No runtime, visual, screenshots or two-user acceptance.

Read fixtures in this suite test empty/error/retry/filter query/page reset, NOT live API correctness.
Manually verify real populated list and deep links; income/expense/transfer/unknown/negative/null
and each explicit currency; Jalali grouping/time; page transitions and concurrent insertion warning;
account/category/type and inclusive Tehran date boundaries; rapid filter/page changes, focus retry,
logout/session change and two authorized test users; confirmed description-only PATCH, cancel,
double submit, server failure and uncertain timeout/late response. No create/amount/date/delete
flows should exist: backend financial consistency gaps are documented in the 4.1 contract audit.
No category management, cash-flow or report work is included. Review long descriptions, RTL masks,
large fonts, wrapping/overflow/touch targets, global header/back and six tabs at both sizes.
Use disposable authorized records only. Never store session/financial reports in Git.

## Sprint 4.2 — Categories & Cash Flow (PARTIAL / pending acceptance)
Run `npx --no-install playwright test specs/categories-cash-flow.spec.cjs` after legitimate login
capture and API setup. Six cases discovered; two selected launches (both viewports) failed before
interaction because installed Edge is missing. No downloads retried, screenshots or visual PASS.
Fixtures cover UI requests only, not real API/auth isolation. Browser history Back is NOT in-app
PageHeader back proof. Manual gates at390×844/430×932: owned/foreign/system-null category behavior,
empty/error/retry, long bilingual category names/icons, type selection and selected row on return;
period/type/category query forwarding and page reset, Jalali Nowruz/leap/month/Saturday week/
Tehran-midnight/custom invalid ranges, URL-backed applied period restoration, session switch and
late requests, count0 vs unavailable money, count partial-data state, no unsafe report requests.
Verify Persian/English auth locale, RTL/LTR, fonts/large text/wrapping/no horizontal overflow,
button touch targets, global header/six tabs and in-app back on device/browser. Full numerical cash
flow/trends/weighted category/comparison cannot be accepted until backend currency-safe contracts
are corrected (see4.2 audit). Never use client transaction sums to close this blocker. No category
mutations/tags/report module/bank connections were added. Real backend two-user proof remains pending.

## Sprint4.3 Reports & Bank Connections (PARTIAL)
New API: GET /reports/financial?from=1405/09/01&to=1405/09/23&currency=IRT&granularity=day
`from/to` are validated Jalali dates; 1–366days and preceding comparison must be supported.
Legacy unsafe summary/overview/income-expense/trends/by-category/category-breakdown now410;
old AI report tools fail closed until separately migrated. No unsafe fallback totals.
Run `npx --no-install playwright test specs/reports-banks.spec.cjs` using legitimate auth.
Two cases discovered; both viewport launches attempted, missing Edge before any interaction.
Manual390×844/430×932: real multi-currency data/current+previous periods, Tehran midnight/Jalali
Nowruz/leap month, null/partial/empty/invalid/range-cap/API410 states, chart numeric alternatives,
server bar scaling, category ownership/anonymized bucket, currency change/rapid range switching,
logout and pending requests, all-currency drilldown warning, real back/six tabs/profile/header,
long bilingual labels/font scaling/contrast/wrapping/screenshots. No screenshot/visual pass claimed.
Bank catalogue GET is reference only, no connect/sync/credentials UI. Missing genuine provider,
consent/token custody/refresh/revoke/sync/audit contracts block external connections. Never record
real financial identifiers, tokens or auth state in Git. Full API verification needs generated
Prisma client (engine download currently TLS blocked); tests with mocked Prisma are not DB proof.
