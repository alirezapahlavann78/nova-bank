# NOVA Master Execution Board

**Status:** AUTHORITATIVE — reconciles conflicting execution notes in `docs/ux/NOVA_EXECUTION_STATE.md` and the Wave 2 notes in `docs/ux/NOVA_UX_IMPLEMENTATION_PLAN.md`.
**Date:** 2026-12-14
**Repository:** `alirezapahlavann78/nova-bank`
**Branch:** `arena/556e13bc-nova-bank`
**HEAD (at handoff audit):** `e41383f6750d04ec216f698e6d014de0481ede5c` ("test") — clean working tree before this task.

## 1. Product Scope (fixed)

Nova is a Persian-first Iranian financial super-app (target market: Iran; future: international).

Domains (fixed): Home / Financial Command Center, Money Management, Payments & Transfers, Goals/Budgets/Investments (Grow), Credit & Lending, AI Financial Assistant.

Platform:
- Mobile: React Native + Expo + TypeScript + Expo Router + NativeWind (`apps/mobile`)
- Backend: NestJS + TypeScript + Prisma + PostgreSQL (`apps/api`)
- Shared packages: `packages/types`, `packages/validation`, `packages/config`, `packages/localization`

Localization / market rules (non-negotiable): Persian-first, structural RTL, Vazirmatn, Jalali calendar, Persian digit formatting, Toman/Rial correctness, Iran-market banking terminology.

AI security rule (non-negotiable): AI agents must never access Prisma or PostgreSQL directly. All financial data access/mutations go through approved tools and existing domain services. Financial mutations require explicit confirmation and backend authorization.

## 2. Architecture Summary (verified by source inspection)

- Monorepo (pnpm workspaces): `apps/api`, `apps/mobile`, `packages/*`, `infrastructure/docker`, `docs/*`.
- API modules present: auth/users/accounts/cards/transactions/transfers/categories/banks/recurring/reports/payments/beneficiaries/payment-templates/scheduled-payments/budgets/goals/investments/credit/lending/ai/notifications + prisma/common.
- Mobile uses Expo Router file routing under `apps/mobile/app` with grouped routes: `(auth)`, `(tabs)`, and feature stacks (money/pay/grow/credit + legacy compatibility routes).
- Auth: JWT access token + opaque refresh token. Mobile stores refresh token in SecureStore (native) and access token in platform-aware secure storage (native) with legacy migration; web fallback is AsyncStorage (platform limitation). Root guard in `app/_layout.tsx` gates auth.
- API base URL: `EXPO_PUBLIC_API_URL` (validated absolute HTTP/HTTPS URL) in `apps/mobile/services/api.ts`.
- AI boundary: `ToolManagerService` uses domain services (e.g. `CreditScoreService`) and does not inject Prisma for financial tools (verified by Wave 0 smoke + source).

## 3. Documentation Reconciliation

Conflicts found (actual state, 2026-12-14):
- `docs/ux/NOVA_EXECUTION_STATE.md` described an outdated "Stage 1" with only 3 visible tabs (Home/AI/Credit) and named next stage "Notifications and custom alerts vertical slice". This did not match the actual route tree or Wave 2 intent.
- `docs/ux/NOVA_UX_IMPLEMENTATION_PLAN.md` contained a Wave 2 implementation record (section 20) and a Wave 2.1 runtime verification record (section 21, BLOCKED on interactive verification). The record claimed "six primary tabs" in text, but source showed `money/pay/grow` were still `href: null` in `(tabs)/_layout.tsx` at handoff.
- `docs/ux/NOVA_WAVE_0_VERIFICATION.md` was accurate for Wave 0 scope but is not a current execution board.

Resolution:
- This file is the single authoritative execution board.
- `docs/ux/NOVA_EXECUTION_STATE.md` is updated to point here and reflect the real current state.
- No new waves/sprints added. Fixed Waves 0–9 remain unchanged.

## 4. Fixed Roadmap (Waves 0–9) — Status Summary

| Wave | Name | Status | Evidence level (summary) |
|---|---|---|---|
| 0 | Contract / Trust Stabilization | DONE (prior report) | Verified by `NOVA_WAVE_0_VERIFICATION.md` + smoke/typecheck/lint/build/tests recorded there; smoke still passes now. Runtime device verification was previously Web-only. |
| 1 | Design System Foundation | PARTIAL (evidence gap) | Design-system source/components exist (`components/ui/nova/*`, tokens, DomainShell/GlobalHeader). No dedicated Wave 1 verification report in repo. Prior PASS claimed by handoff; not re-verified end-to-end in this session. |
| 2 | Navigation / IA | PARTIAL (interactive runtime unverified) | Source + automated checks now satisfy navigation/route structure; Expo Web route-load smoke performed. Interactive tab/active-state/back/profile/notification runtime not browser-verified in this environment. |
| 3 | Home | NOT_STARTED (Wave 2 gate) | No Wave 3 work started. Home remains existing dashboard-derived screen. |
| 4 | Money | NOT_STARTED | Canonical money routes exist mostly as structural placeholders/re-exports; full feature set not implemented. |
| 5 | Pay | NOT_STARTED | Canonical pay routes exist; send/history re-export legacy screens; transfer/templates/beneficiaries/scheduled are placeholders. |
| 6 | Grow | NOT_STARTED | Canonical grow routes exist; many re-export legacy screens; no Wave 6 rebuild. |
| 7 | Credit | NOT_STARTED | Canonical credit routes exist; many re-export legacy lending screens; no Wave 7 rebuild. |
| 8 | AI | NOT_STARTED | AI tab/screen exists (prior work); no Wave 8 scope closure. |
| 9 | Global Quality / Accessibility / Release Readiness | NOT_STARTED | Not started. |

Status legend: DONE / PARTIAL / BLOCKED / NOT_STARTED / UNVERIFIED / DEFERRED.

## 5. Per-Wave Breakdown

### Wave 0 — Contract / Trust Stabilization (DONE per prior report)
- Scope: loan payment contract, budget/goal delete contract, API env config, payment idempotency header/key behavior, token storage hardening, AI Prisma boundary for financial tools, route smoke baseline.
- Evidence (repo): `docs/ux/NOVA_WAVE_0_VERIFICATION.md` records PASS with mobile smoke/typecheck/lint, API jest/typecheck/build/prisma validate/generate, git diff --check.
- This session evidence: mobile Wave 0 smoke PASS (`pnpm --filter @nova-bank/mobile test:wave0`).
- Not re-run this session: API jest/typecheck/build/prisma validate/generate (blocked by missing Prisma generated client in this environment; see Blockers). No API code changed in this session.
- Residual note (known, not Wave 0 blocker): investment market data still mock-backed (`MockMarketDataProvider`).

### Wave 1 — Design System Foundation (PARTIAL / evidence gap)
- Scope (fixed): tokens, typography, spacing, surfaces, canonical components, state primitives, RTL/a11y utilities.
- Source evidence (present): `apps/mobile/theme/*`, `apps/mobile/components/ui/nova/*` (Page/Surface/State/Typography/Button/Form/Money/Status/Progress/Icon/SectionHeader), `components/navigation/DomainShell.tsx`, `components/navigation/GlobalHeader.tsx`.
- Gaps: no `NOVA_WAVE_1_VERIFICATION.md`; no component-level visual/a11y audit recorded in this session. Prior PASS claim not contradicted by source but not formally re-verified.
- Acceptance gate: remains "component tests or visual QA..." per plan; not formally closed here.

### Wave 2 — Navigation / IA (PARTIAL)
- Scope (fixed): 6 visible tabs (HOME/MONEY/PAY/GROW/CREDIT/AI), canonical destinations, global header access to profile/notifications, non-functional global search labeled unavailable, legacy route compatibility, dynamic param preservation, no redirect loops, auth root behavior, back behavior, runtime verification.
- Implemented in source (this session):
  - `(tabs)/_layout.tsx`: all 6 primary tabs are now visible (HOME/خانه, MONEY/پول, PAY/پرداخت, GROW/رشد, CREDIT/اعتبار, AI/هوش مالی). `dashboard` and `lending` remain hidden (`href: null`).
  - `GlobalHeader`: rendered for all tab routes (no longer hidden on home/dashboard/ai) so Profile and Notifications are accessible from the global header on every tab. Search entry routes to `/search` which shows explicit unavailable-contract message.
  - `DomainShell`/`PlaceholderScreen`: support `inTab` (no top safe-area double padding under global header; adequate bottom padding for absolute tab bar) and `onBack` for stack usage.
  - `Page` (`nova/Page.tsx`): accepts `edges` prop (backward-compatible) to support tab/stack safe-area control.
  - `profile/index.tsx`: has in-app back action.
  - `dashboard.tsx`, `ai.tsx`, `lending.tsx`: top padding adjusted to coexist with always-visible global header (layout fix; no feature redesign).
- Legacy compatibility (source): root `_layout.tsx` central redirects cover `/dashboard→/home`, `/lending→/credit`, `/payments→/pay/history`, `/payments/new→/pay/send`, `/investments→/grow/portfolio`, `/analytics→/money/reports`, `/budgets→/grow/budgets`, `/budgets/new→/grow/budgets/new`, `/goals→/grow/goals`, `/goals/new→/grow/goals/new`, plus dynamic regex redirects for lending loans (incl. /pay), investments assets, payments detail, budgets (incl. /edit), goals (incl. /edit). Canonical routes exist and many re-export legacy screens preserving params.
- Placeholders (Wave-safe): money subpages (accounts/cards/transactions/cash-flow/categories/connected-banks) and some pay subpages (beneficiaries/templates/scheduled/transfer) are explicit structural placeholders with no fake financial values. `/search` is explicit unavailable (no backend aggregation contract).
- Automated verification (this session): mobile Wave 0 smoke PASS (35 baseline routes + canonical IA/contract checks). Mobile typecheck PASS. Mobile lint PASS (0 errors, 34 warnings). `git diff --check` PASS.
- Runtime verification (this session, Expo Web dev server, `CI=1 npx expo start --web --port 8081 --host lan`): HTTP 200 for all 6 tabs (`/home,/money,/pay,/grow,/credit,/ai`), profile/search/notifications, key canonical routes (`/money/accounts,/pay/history,/pay/send,/grow/portfolio,/credit/products,/credit/loans`), representative legacy routes (`/dashboard,/payments,/payments/new,/investments,/lending,/goals,/budgets,/analytics,/lending/my-loans,/lending/products,/lending/eligibility,/lending/applications,/investments/holdings,/budgets/new,/goals/new`), and dynamic routes (canonical + legacy) including `/grow/assets/:id`, `/credit/loans/:id`, `/credit/loans/:id/pay`, `/credit/loans/:id/installments`, `/investments/asset/:id`, `/lending/loan/:id`, `/lending/loan/:id/pay`, `/payments/:id`, `/budgets/:id`, `/budgets/:id/edit`, `/goals/:id`, `/goals/:id/edit`, `/grow/goals/:id`, `/grow/goals/:id/edit`, `/grow/budgets/:id`, `/grow/budgets/:id/edit`, `/pay/history/:id`. No fatal route/bundle exception observed in served logs; only pre-existing `shadow*`/pointerEvents deprecation warnings and global.css @apply warnings.
- Runtime NOT verified (environment limitation): interactive browser tap-based tab switching, visible active-tab state, profile tap navigation, notifications tap navigation, real back-navigation behavior, authenticated/unauthenticated runtime session transitions, and client-side redirect visual confirmation. Expo Web export (`expo export --platform web`) did not complete a verifiable export artifact in this environment (command exited 0 quickly without producing export output). No device/emulator available.
- Status decision: PARTIAL (not BLOCKED on code; blocked only on interactive runtime/browser verification).

### Wave 3 — Home (NOT_STARTED)
- Depends on: Wave 2 closure. No implementation started in this session.

### Wave 4 — Money (NOT_STARTED)
- Feature areas: accounts/cards/transactions/cash-flow/categories/reports/connected-banks. Canonical placeholder routes exist for unbuilt screens; reports re-exports existing analytics.

### Wave 5 — Pay (NOT_STARTED)
- Feature areas: send/transfer/beneficiaries/templates/scheduled/history/detail. `send` and `history` re-export legacy payment screens; others are placeholders.

### Wave 6 — Grow (NOT_STARTED)
- Feature areas: goals/budgets/portfolio/holdings/assets/transactions/watchlists/wealth analytics. Many canonical routes re-export existing legacy screens.

### Wave 7 — Credit (NOT_STARTED)
- Feature areas: score/history/health/eligibility/products/application/applications/loans/installments/payment. Canonical routes mostly re-export legacy lending screens.

### Wave 8 — AI (NOT_STARTED)
- Existing AI chat screen present; Wave 8 acceptance (conversations, contextual entry points, insight/recommendation gating, full confirmation UX) not closed.

### Wave 9 — Global Quality / Accessibility / Release Readiness (NOT_STARTED)
- Not started.

## 6. Known Blockers / Deferred / Unverified (current)

| # | Item | Status | Notes |
|---|---|---|---|
| B1 | Interactive Wave 2 runtime verification (browser) | UNVERIFIED | No browser/device. Tab tap switching, active tab state, profile/notification tap flows, client-side redirect observation, and back behavior not interactively verified. HTTP route-load smoke passed. |
| B2 | Expo Web export artifact | UNVERIFIED | `expo export --platform web` exited code 0 quickly without producing export output in `/tmp/nova-web-export` during this session; dev-server bundling did serve routes. |
| B3 | API automated verification in this sandbox | UNVERIFIED (env) | Prisma client not generated and engine download blocked (`binaries.prisma.sh` not in allowed hosts). API jest/typecheck/build/prisma validate could not run. No API code changed this session. |
| B4 | Investment market data mock-backed | DEFERRED / KNOWN | `MockMarketDataProvider` remains (Wave 0 finding). |
| B5 | Global search aggregation contract | NOT VERIFIED | No backend aggregation contract; UI explicitly unavailable. |
| B6 | Net-worth aggregation contract | NOT VERIFIED | No verified aggregation. |
| B7 | Savings / tags backend capability | MISSING | No verified model/endpoint. |
| B8 | Bills/recharge providers | NOT VERIFIED | No verified provider/endpoint. |
| B9 | External bank linking/OAuth | NOT VERIFIED | No verified provider/security review. |
| B10 | Push delivery / deep-link delivery | NOT VERIFIED | Not implemented/verified. |
| B11 | Scan/deposit/withdraw contracts | NOT VERIFIED | No verified contracts. |
| B12 | Official external credit-score provider | NOT VERIFIED | Internal/derived only; do not present as official external score. |

## 7. Dependencies (Wave 2 relevant)

- No new backend/API/Prisma dependency required for the Wave 2 fixes applied.
- Expo Router tab/navigation behavior (existing).
- `EXPO_PUBLIC_API_URL` for mobile API client (already required).
- Auth/session state for root-guard behavior (`useAuth` / auth services).
- Browser/device runtime needed for full interactive acceptance.

## 8. Wave 2 Acceptance Criteria (gate)

| Criterion | Result | Evidence |
|---|---|---|
| Exactly 6 visible primary tabs exist (HOME/MONEY/PAY/GROW/CREDIT/AI) | PASS (source) | `app/(tabs)/_layout.tsx` shows 6 visible tab screens + 2 hidden legacy tabs. |
| All 6 tabs navigate correctly | PARTIAL (runtime) | Routes `/home,/money,/pay,/grow,/credit,/ai` all HTTP 200 on Expo Web dev server; tab labels present in built entry bundle. Interactive tap-switch not browser-verified. |
| Home is canonical | PASS (source) | `/home` tab is primary; `/dashboard` hidden and redirected to `/home` in root layout. |
| Profile and notifications work from global header | PARTIAL (runtime) | GlobalHeader always rendered in tabs layout with profile (`/profile`) and notifications (`/notifications`) actions; both routes HTTP 200. Interactive tap not browser-verified. |
| Legacy routes resolve correctly | PASS (source) / PARTIAL (runtime) | Root redirect map + dynamic regexes in `_layout.tsx`; legacy paths return HTTP 200 on Expo Web. Client-side redirect execution not visually confirmed. |
| Dynamic parameters preserved | PASS (source) | Regex redirects preserve id segments; canonical/legacy screens read params (`goalId/id`, `loanId`, `id/paymentId`). Dynamic route HTTP 200 checks pass. |
| Auth root routing works | PASS (source) / UNVERIFIED (runtime) | Root layout redirects unauthenticated non-auth to `/(auth)/login`; authenticated `/` and auth-group to `/home`. No live auth session runtime test in this environment. |
| No redirect loops exist | PASS (static analysis) | Redirect targets are canonical paths not matched by legacy redirect rules; no circular mapping observed. |
| Back behavior verified | PARTIAL | Stack placeholder/profile screens now expose in-app back; existing screens retain back handlers. Interactive back behavior not browser-verified. |
| Runtime verification evidence exists | PARTIAL | Expo Web dev server route-load HTTP 200 matrix captured; no interactive browser evidence. |
| Automated regression passes | PASS (mobile) / UNVERIFIED (API env) | Mobile smoke/typecheck/lint + git diff --check pass. API blocked by Prisma engine download restriction. |
| Documentation reconciled | PASS | This board + updated `NOVA_EXECUTION_STATE.md`. |

## 9. Changes Applied (Wave 2 closure, prior turn on this branch)

- Fixed 6-tab visibility in `(tabs)/_layout.tsx`.
- Made GlobalHeader always visible on tab routes; kept search explicitly unavailable.
- Fixed safe-area/top-padding coordination for tab screens (DomainShell `inTab`, `Page` `edges` prop, dashboard/ai/lending padding adjustment) so the global header does not double-pad.
- Added in-app back action for stack placeholder/profile screens.
- No backend/API/Prisma/schema/contract changes.

## 10. Sprint 2.1 — Interactive Runtime Acceptance Attempt (2026-12-14)

**Objective:** perform mandatory interactive browser runtime acceptance for Wave 2 and close Wave 2 if evidence passes.

### Environment / preflight (verified)
- Branch `arena/556e13bc-nova-bank`, HEAD `e41383f6750d04ec216f698e6d014de0481ede5c`, dirty working tree contains only prior-turn Wave 2 changes + this board/state/doc (no unrelated changes).
- Node v22.22.3, npm 10.9.8, corepack pnpm 9.12.0. node_modules present.
- No browser binary available (no chromium/chrome/headless shell; no /ms-playwright). No docker/psql/redis.
- Playwright package installable from npm registry, but browser download blocked by sandbox allowlist:
  - `npx -y @playwright/test@1.49.0 --version` => `Version 1.49.0` (PASS).
  - `npx -y @playwright/test@1.49.0 install chromium` => FAILED (`ECONNRESET` downloading `https://playwright-verizon.azureedge.net/builds/chromium/1148/chromium-linux.zip`; host not in allowlist). Evidence captured.

### Automated verification (re-run this sprint)
| Command | Result |
|---|---|
| `corepack pnpm --filter @nova-bank/mobile test:wave0` | PASS — `Wave 0 smoke: PASS (35 baseline routes, canonical IA and contract checks)` (exit 0) |
| `corepack pnpm --filter @nova-bank/mobile typecheck` | PASS — `tsc --noEmit` clean (exit 0) |
| `corepack pnpm --filter @nova-bank/mobile lint` | PASS — 0 errors, 35 warnings (pre-existing; exit 0) |
| `git diff --check` | PASS (exit 0) |
| `corepack pnpm --filter @nova-bank/api exec prisma generate --schema prisma/schema.prisma` | BLOCKED (env), exit 1 — Prisma engine download TLS/network failure (`binaries.prisma.sh`) |
| `corepack pnpm --filter @nova-bank/api exec jest --runInBand` | BLOCKED (env, partial), exit 1 — 4 suites passed / 31 failed, 26 tests passed / 26 total; failures are Prisma-client-generation-missing import errors (`.prisma/client/default`) only. No API code changed. |

### Runtime verification (Expo Web dev server, fresh)
- Command: `CI=1 BROWSER=none npx expo start --web --port 8081 --host lan` (cwd `apps/mobile`, 0.0.0.0:8081 listening).
- Route-load matrix (HTTP 200, SSR/dev server response; **not interactive proof**): 29/29 returned 200.
  - 6 tabs: `/home,/money,/pay,/grow,/credit,/ai`
  - Global header targets: `/profile,/notifications,/search`
  - Legacy static (required): `/dashboard,/lending,/payments,/payments/new,/investments,/analytics,/budgets,/goals`
  - Legacy dynamic (required): `/lending/loan/test-loan,/lending/loan/test-loan/pay,/payments/test-payment,/investments/asset/test-asset,/budgets/test-id,/goals/test-id`
  - Canonical dynamic preservation: `/grow/assets/test-asset,/credit/loans/test-loan,/credit/loans/test-loan/pay,/pay/history/test-payment,/grow/goals/test-id,/grow/budgets/test-id`
  - Also confirmed: `/` and `/(auth)/login` and `/(auth)/register` returned 200.
- Server logs: no fatal route/component/hook/bundling exception observed. Only pre-existing warnings: `shadow*` style props deprecation, `props.pointerEvents` deprecation, React Native DevTools download warning (network). 
- SSR HTML inspection: `/home` returned 65,643-byte HTML shell but Persian labels were not present in initial SSR HTML (client-rendered). This confirms browser execution is required for interactive acceptance.

### Interactive acceptance checklist (required by sprint) — status
| Check | Result | Evidence / limitation |
|---|---|---|
| Six tabs visible (all 6) | UNVERIFIED (interactive) | Source shows 6 visible tabs; bundle served; no browser to click/see. |
| Tap/click each tab loads correct destination | UNVERIFIED | No browser. |
| Active tab indicator changes | UNVERIFIED | No browser. |
| No blank screen / runtime exception on tabs | PARTIAL (non-interactive) | No server-side fatal errors; no browser console/visual proof. |
| Return to tab / layout stable | UNVERIFIED | No browser. |
| Profile opens `/profile` from header | UNVERIFIED | Route 200; handler exists in source; no click proof. |
| Notifications opens `/notifications` from header | UNVERIFIED | Route 200; handler exists in source; no click proof. |
| Search opens `/search` with explicit unavailable state | PASS (source) + UNVERIFIED (interactive) | `/search` renders explicit unavailable-contract message in source; route 200. |
| Header does not overlap / safe-area correct | UNVERIFIED | Layout code adjusted (inTab/edges); no visual proof. |
| Legacy redirects client-side (8 required) | UNVERIFIED (interactive) | Root-layout redirect code present; routes 200 as shells only. |
| Dynamic route IDs preserved (6 required) | PASS (source) + UNVERIFIED (interactive) | Regex/param handling verified in source; route shells 200. |
| Unauthenticated protected route → login | UNVERIFIED (interactive) | Root guard code present; no running API/DB/browser session. |
| Login succeeds with valid local test account | BLOCKED (env) | No docker/postgres/redis; Prisma engine unavailable; API cannot start. No test account/DB. |
| Authenticated `/` → `/home` | UNVERIFIED (interactive) | Code path present. |
| Refresh preserves session | UNVERIFIED | No browser+API. |
| Logout returns to unauth flow | UNVERIFIED | No browser+API. |
| Protected routes blocked after logout | UNVERIFIED | No browser+API. |
| Back navigation (profile/notification/detail/legacy redirect) | UNVERIFIED | onBack handlers exist in source; no browser. |
| Visual QA (390x844, 430x932, RTL, no overflow) | UNVERIFIED | No browser. |

### Defects found/fixed this sprint
- None. No new code defects reproduced (no interactive browser available to reproduce). Previous turn fixed the code-level 6-tab visibility / safe-area coordination issue.

### Exact blocker (why Wave 2 cannot be marked DONE)
1. **No browser automation runtime in sandbox (hard env blocker):** Playwright browser binary download blocked by allowlist (`playwright-verizon.azureedge.net` not allowed). No chromium/chrome/headless-shell installed. This prevents all mandatory interactive checks (tab taps, active state, header clicks, client-side redirects, back behavior, visual QA).
2. **No API+DB runtime for auth flows (hard env blocker):** no docker/postgres/redis binaries/services; Prisma engine download blocked (`binaries.prisma.sh` not allowed) so API cannot be generated/built/started; therefore login/session/refresh/logout/protected-route runtime verification cannot be executed.
3. **Expo web export artifact inconclusive:** `expo export --platform web` previously exited 0 quickly without producing output (not blocking by itself, but not evidence).

### What is required to resolve
- Run the Sprint 2.1 checklist on a machine with: (a) a browser (Playwright Chromium/Chrome) that can open Expo Web, (b) Postgres+Redis (docker compose), (c) Prisma engine available / `prisma generate` succeeding, (d) a valid local test account (or seed flow). Then capture pass/fail evidence for every checklist item above and update this board.
- Manual fallback for auth (if automation unavailable): start docker compose, set `.env` (DATABASE_URL/JWT_SECRET/REFRESH_TOKEN_SECRET/EXPO_PUBLIC_API_URL), run migrations+seed/create user, start API + Expo web, and manually execute the auth steps A–E/F in a browser while recording console/network/screenshots.

## 11. Verification Commands & Results (prior turn + Sprint 2.1)

| Command | Result |
|---|---|
| `corepack pnpm install --frozen-lockfile --ignore-scripts` | PASS (prior turn; deps installed; scripts skipped because bcrypt native build fails in env) |
| `corepack pnpm --filter @nova-bank/mobile test:wave0` | PASS — `Wave 0 smoke: PASS (35 baseline routes, canonical IA and contract checks)` (re-run Sprint 2.1, exit 0) |
| `corepack pnpm --filter @nova-bank/mobile typecheck` | PASS — `tsc --noEmit` clean (re-run Sprint 2.1, exit 0) |
| `corepack pnpm --filter @nova-bank/mobile lint` | PASS — 0 errors, 35 warnings (pre-existing) (re-run Sprint 2.1, exit 0) |
| `git diff --check` | PASS (re-run Sprint 2.1, exit 0) |
| `CI=1 BROWSER=none npx expo start --web --port 8081 --host lan` + HTTP GET route matrix | PASS (route-load only) — 29/29 required routes + `/`, `/ (auth)/login`, `/(auth)/register` returned HTTP 200; no fatal server errors (Sprint 2.1). NOT interactive proof. |
| `npx -y @playwright/test@1.49.0 --version` | PASS — package resolves (1.49.0). |
| `npx -y @playwright/test@1.49.0 install chromium` | BLOCKED (env) — CDN download blocked (`playwright-verizon.azureedge.net` not allowlisted). |
| `CI=1 npx expo export --platform web --output-dir /tmp/nova-web-export` | UNVERIFIED/INCOMPLETE — exited code 0 quickly with no export artifact produced (prior turn) |
| `corepack pnpm --filter @nova-bank/api exec prisma generate --schema prisma/schema.prisma` | BLOCKED (env) — engine download blocked (`binaries.prisma.sh`) |
| `corepack pnpm --filter @nova-bank/api exec jest --runInBand` | BLOCKED (env) — 4/35 suites passed, 26 tests passed; 31 suites failed due missing generated Prisma client only; no API code changed |

## 12. Next Authorized Sprint

- **Sprint 2.1 (continue, closure only):** execute the interactive browser acceptance checklist on an environment with browser+API+DB; record evidence; if all pass mark Wave 2 DONE. 
- **After Wave 2 DONE only:** Sprint 3.1 / Wave 3 (Home) may begin. Do not start Wave 3 now.

## 13. Evidence / Source References

- Wave 0 prior report: `docs/ux/NOVA_WAVE_0_VERIFICATION.md`
- Wave 2 plan/notes: `docs/ux/NOVA_UX_IMPLEMENTATION_PLAN.md`
- Conflicting/outdated state (reconciled): `docs/ux/NOVA_EXECUTION_STATE.md`
- Smoke baseline: `apps/mobile/tests/routeInventory.json`, `apps/mobile/tests/wave0-smoke.mjs`

## 14. Sprint 2.1 handoff corrections and changed-file ledger

Sprint 2.1: **BLOCKED**. Wave 2: **PARTIAL / acceptance BLOCKED**, not DONE.
Decision: **BLOCKED — NOT_READY_FOR_WAVE_3**. Fixed roadmap remains 10 Waves / 26 Sprints.
No application code or dependencies were changed in this acceptance attempt; no runtime defect was reproduced or fixed.

Browser install exit-code correction: the actual command was
`npx -y @playwright/test@1.49.0 install chromium 2>&1 | tail -20`.
The shell returned 0 from `tail`; the installer output reported download failure (ECONNRESET).
The installer's own exit code was not independently captured. Do not report that pipeline as browser-install PASS or as measured exit 1.
API build was not run; current API typecheck was not rerun (previous attempt failed with missing generated Prisma client).
Absence of Docker/psql/Redis executables does not itself prove absence of remote services; no working API/database or valid test account was established here.
No browser console evidence was captured. Server logs are not evidence of absence of client runtime errors.

### Manual completion procedure (trusted local development machine)
1. Install workspace dependencies with native build scripts working (including bcrypt); make Prisma engines available. Start the local services using `docker compose -f infrastructure/docker/docker-compose.yml up -d`.
2. Configure API environment from repository examples for that local database and auth configuration. Run `corepack pnpm --filter @nova-bank/api exec prisma generate --schema prisma/schema.prisma`, apply existing migrations to an isolated local test database, and provision a legitimate test user through the supported registration/seed flow. Do not bypass guards or inject session tokens.
3. Start API with `corepack pnpm --filter @nova-bank/api dev`. Configure mobile API access for the browser; when using a remote preview, use a same-origin proxy rather than browser-facing localhost. Start Expo Web and open a real browser with console/network recording.
4. In a fresh browser context open `/money`: verify login redirect; log in using that test user; open `/` and verify `/home`; refresh `/money` and verify session continuity; log out using the UI; revisit `/money` and verify access blocked. Capture resulting URL, UI and network outcomes for each step, without recording secrets.
5. Repeat all A–F checklist items above at 390×844 and 430×932. Capture tab selections, all header targets, every specified static/dynamic redirect (including final IDs), profile/notification/detail/legacy back paths, screenshots and console exceptions. Only close Wave 2 after every gate passes and user review is possible.

### Exact cumulative working-tree paths (includes preserved Wave 2 work)
- `apps/mobile/app/(tabs)/_layout.tsx`
- `apps/mobile/app/(tabs)/ai.tsx`
- `apps/mobile/app/(tabs)/dashboard.tsx`
- `apps/mobile/app/(tabs)/grow.tsx`
- `apps/mobile/app/(tabs)/lending.tsx`
- `apps/mobile/app/(tabs)/money.tsx`
- `apps/mobile/app/(tabs)/pay.tsx`
- `apps/mobile/app/profile/index.tsx`
- `apps/mobile/components/navigation/DomainShell.tsx`
- `apps/mobile/components/navigation/GlobalHeader.tsx`
- `apps/mobile/components/ui/nova/Page.tsx`
- `apps/mobile/css.d.ts`
- `docs/NOVA_MASTER_EXECUTION_BOARD.md`
- `docs/ux/NOVA_EXECUTION_STATE.md`

This acceptance attempt updated only the two documentation paths. Next authorized work: continue existing Sprint 2.1 acceptance; Wave 3 is not authorized.

## 15. Sprint 2.1 local runtime preparation (2026-12-14)

Status: **PARTIAL preparation / runtime acceptance BLOCKED**. Wave 2 not DONE; Wave 3 not started.
Inspection: branch unchanged, HEAD `239cd971190de6017c6ffe3f1f80588b3215a824`, clean starting worktree.
Node 22.22.3, Corepack pnpm 9.12.0; Expo Metro/static web configuration inspected.
No installed system Chromium/Chrome/Edge, Docker or psql executable found. Existing npm-cache
Playwright 1.49 package found but no browser. No new browser download attempted.
`.env`, `apps/api/.env`, `apps/mobile/.env` absent; no secrets printed.
Existing Compose defines Postgres 16 and Redis 7; API ConfigModule uses cwd `.env`,
API listens on 0.0.0.0 with CORS and default /api/v1 prefix. No valid local connection/account
established; API/auth runtime remains blocked. Windows machine is not accessible to this agent.

Prepared isolated locked Playwright 1.66.0 tooling under `tools/local-runtime` (essential
test-only dependency, not an app dependency), installed-browser configuration, real UI login
capture, PowerShell runner, 40 discovered test cases across two viewports, and exact Windows
setup/run/manual checklist in `tools/local-runtime/README.md`. Sensitive session/report artifacts
are ignored. No product defect reproduced or fixed; no backend/schema/design changes.

Executed commands/results:
- `npm install --prefix tools/local-runtime --workspaces=false --ignore-scripts`: exit 0;
  initial 1.49 tooling reported two audit issues, replaced before handoff.
- `npm install --prefix tools/local-runtime --workspaces=false --ignore-scripts --save-dev --save-exact @playwright/test@latest`: exit 0; resolved/pinned 1.66.0, audit 0 vulnerabilities.
- From tools/local-runtime: `npx --no-install playwright test --list`: exit 0, 40 cases discovered (NOT executed).
- From tools/local-runtime: `npx --no-install playwright test --project=390x844 --grep 'all six tabs'`:
  exit 1, browser launch blocked: installed msedge missing at /opt/microsoft/msedge/msedge.
  No application interaction occurred; no interactive PASS.
- `corepack pnpm --filter @nova-bank/mobile test:wave0`: exit 0 (35 routes).
- `corepack pnpm --filter @nova-bank/mobile typecheck`: exit 0.
- `corepack pnpm --filter @nova-bank/mobile lint`: exit 0, 35 warnings / 0 errors.
- `git diff --check`: exit 0 after preparation.
API tests/generation/build not rerun: previous engine restriction plus absent local env/services remain unresolved.

User execution: follow README from Windows PowerShell, install locked tooling using
`npm ci --prefix tools/local-runtime --workspaces=false`; start configured local API/DB/Expo;
run `powershell -NoProfile -File tools/local-runtime/Run-Acceptance.ps1 -Login`, then
`powershell -NoProfile -File tools/local-runtime/Run-Acceptance.ps1`.
All 40 browser cases remain unverified. Additional mandatory manual gates: UI back controls,
canonical detail back, actual SPA legacy-link transitions (normal anchor tests may reload),
logout/post-logout access, and visual RTL/spacing/overlap review. No automatic PASS for these.

Exact changed paths: `.gitignore`; `tools/local-runtime/package.json`;
`tools/local-runtime/package-lock.json`; `tools/local-runtime/playwright.config.cjs`;
`tools/local-runtime/login.cjs`; `tools/local-runtime/specs/navigation.spec.cjs`;
`tools/local-runtime/Run-Acceptance.ps1`; `tools/local-runtime/README.md`;
`docs/NOVA_MASTER_EXECUTION_BOARD.md`; `docs/ux/NOVA_EXECUTION_STATE.md`.
Next authorized work remains Sprint 2.1 local acceptance only, fixed 10 Waves / 26 Sprints.
