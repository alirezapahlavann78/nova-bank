# NOVA Master Execution Board

**Status:** AUTHORITATIVE — reconciles conflicting execution notes in `docs/ux/NOVA_EXECUTION_STATE.md` and the Wave 2 notes in `docs/ux/NOVA_UX_IMPLEMENTATION_PLAN.md`.
**Date:** 2026-12-14
**Current directive:** Sprint4.3 Reports & Bank Connections authorized only; §21 current. Safe Reports source implemented, external banking UNAVAILABLE, sprint PARTIAL pending API/runtime/visual acceptance. Wave2.1 BLOCKED/DEFERRED;3.0/3.1/4.0/4.1 acceptance pending,4.2 historical limitations retained. No future sprint authorized.
**Repository:** `alirezapahlavann78/nova-bank`
**Branch:** `arena/e10973e3-nova-bank`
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
| 3 | Home | PARTIAL — Sprints 3.0/3.1 source implemented | Audited financial previews implemented; automated checks pass; runtime/visual/user acceptance unverified. Sprint 4.0 separately authorized. |
| 4 | Money | PARTIAL —4.3 corrected Reports source implemented | Versioned currency-safe report backend/UI; legacy unsafe monetary routes retired. External connections unavailable; full API/runtime/visual pending. No future sprint started. |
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

### Wave 3 — Home (PARTIAL, Sprints 3.0/3.1 implemented)
- User explicitly authorized Sprints 3.0 and 3.1 while Wave 2.1 acceptance stays BLOCKED / DEFERRED. See §16/§17 for Home; §18/§19 for separately authorized 4.0/4.1. Runtime gates remain pending.

### Wave 4 — Money (PARTIAL — 4.0/4.1 and safe4.2 source)
- Accounts/cards and transaction reads/description edit implemented in §18/§19; transaction financial writes blocked by audited backend integrity gaps. Categories and safe Cash Flow period/count subset in§20; financial Cash Flow BLOCKED; Sprint4.3+ reports/bank connections NOT_STARTED. No roadmap changes.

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


## 16. Sprint 3.0 — Home Foundation implementation & verification (2026-12-14)

### Authorization / evidence levels
- User explicitly authorized **only Sprint 3.0**, superseding prior automatic Wave 2 gate for this limited scope. Fixed roadmap stays **10 Waves / 26 Sprints**, no scope added to Sprint 3.1.
- Wave 0 DONE per prior reports; Wave 1 PARTIAL unchanged. Wave 2 navigation source implemented, final runtime acceptance **BLOCKED / DEFERRED**, never PASS.
- Sprint 3.0: **SOURCE IMPLEMENTED / AUTOMATED CHECKS PASS / ACCEPTANCE PARTIAL**.
- Runtime: Expo Web bundling + route-shell checks only; real authenticated interactions UNVERIFIED.
- Visual QA at 390×844 and 430×932: UNVERIFIED. User acceptance: NOT RECORDED.
- Sprint 3.1: **NOT_STARTED**, not automatically authorized/readiness-approved by this handoff.

### Safe repository inspection
Initial local HEAD was `e41383f` with preserved prior-turn changes. Fetched published branch and
byte-compared all 22 affected working-tree paths against `origin/arena/556e13bc-nova-bank`;
all matched published `57e5623`. Staged that identical tree and fast-forwarded the **same**
branch to `57e5623`, leaving a clean baseline. No reset/switch/force-push/deletion of user work.
Inspected Home/dashboard, global header/tab/root routes, Nova tokens/primitives, auth store/hook,
API transport, users controller/service, account service, state primitives, localization/formatters,
Home page spec and existing smoke/local-runtime test conventions before implementation.

### Architecture / source implementation
- Canonical `/home` is now focused composition, no longer re-exports the legacy dashboard.
  Legacy dashboard file and all canonical/legacy routes remain intact; root `/dashboard` redirect unchanged.
- `HomeWelcome`: real available first/last name only, trimmed; generic Persian welcome otherwise.
  Never treats phone number or fabricated identity as name. Existing authenticated profile may
  provide welcome context while the profile request loads/errors.
- `HomeShortcuts`: contextual two-column entry points to `/money,/pay,/grow,/credit,/ai`, one
  column below 360px or above 1.2 font scale. No second persistent nav, header, or extra tabs.
- `useHomeProfile`: existing auth token/store + `getWithAuth<User>('/users/me', token)` using
  established useEffect/useState pattern; explicit retry and no cross-session stale response delivery.
- `utils/home.ts`: independently tested name formatting, canonical shortcut metadata and cancellable
  profile-state delivery. 15-second timeout shows actionable error; late responses ignored. Transport
  is not aborted (existing API helper has no signal parameter); no financial or backend changes.
- `HomeProfileStatus`: canonical LoadingState + Skeleton, EmptyState for absent name only,
  ErrorState + retry for failed/invalid profile, unavailable state without token, refresh action on success.
- Financial summary explicitly UNAVAILABLE; copy explains this is NOT zero balance or no transactions.
  No aggregate endpoint invented, no money calculations, credit gauge, fake totals, transactions,
  insights or other Financial Command Center implementation.

### Verified contract / design / localization
Only new Home request is existing guarded `GET /users/me` (UsersController.getMe →
UsersService.findById selects public profile fields; no password). Existing API base URL and
Bearer auth transport unchanged. No Prisma access on mobile, no new endpoint/schema/service mutation.
Net-worth/Home aggregation remains unverified and intentionally not called.

Reused NovaPage/PageBackground/maxContentWidth, GlassSurface (welcome only, controlled intensity),
Typography/Vazirmatn variants, SectionHeader, Button, LoadingState, Skeleton, ErrorState, EmptyState,
layout/spacing/theme tokens. No new palette or typography system. Solid readable state surfaces.
Global header owns top safe area; Home edges=[] avoids double insets; extra scroll bottom clearance
for existing absolute tab bar. Names wrap; no one-line clipping; no horizontal scroller.
Web section container uses `dir=rtl`, native retains established I18nManager RTL; logical layout,
no absolute left/right positioning. Existing monetary/Jalali/Persian number helpers inspected but
not used for fabricated metrics or unnecessary dates: this sprint displays no amounts/numeric dates.
Actual no-overflow/font-scale/safe-area/RTL appearance remains pending real-device/browser review.

### Reproduced defect and minimal fix
Initial HTTP route-load logs reported `Invalid style property of "direction"` from RN Web
when Home used ViewStyle.direction. Repro: start Expo Web, request `/home`, inspect server logs.
Cause: RN Web rejects that style. Fix: web-only `dir=rtl` prop (native global RTL unchanged).
Regression assertion added in Home tests. Restarted CI Metro, reran all seven route loads;
warning no longer reproduced. Remaining logs: existing shadow/pointerEvents deprecations,
DevTools network fallback and pre-existing CSS @apply warnings during initial compilation.
This is server/bundling evidence, not interactive/visual acceptance.

### Commands / actual results
| Command | Result |
|---|---|
| `corepack pnpm install --frozen-lockfile --ignore-scripts` | exit 0; locked dependencies restored, no lockfile change; native/API lifecycle scripts not validated |
| `corepack pnpm --filter @nova-bank/mobile test:home` | exit 0; 11/11 tests passed, including name integrity, routes, loading/ready/empty/error/unavailable, retry, invalid profile, cancellation, timeout and composition regression |
| `corepack pnpm --filter @nova-bank/mobile typecheck` | exit 0 |
| `corepack pnpm --filter @nova-bank/mobile test:wave0` | exit 0; 35 baseline routes + canonical IA/contracts |
| `corepack pnpm --filter @nova-bank/mobile lint` | exit 0; 0 errors, 35 warnings on final run (34 before Metro generated .expo/types/router.d.ts; extra warning is unused eslint-disable in generated file) |
| `git diff --check` | exit 0 |
| `npm ci --prefix tools/local-runtime --workspaces=false --ignore-scripts` | exit 0; audit 0 vulnerabilities |
| `(cd tools/local-runtime && npx --no-install playwright test --list)` | exit 0; 42 cases discovered, including 2 Home cases, not executed |
| `(cd tools/local-runtime && npx --no-install playwright test --project=390x844 --grep 'Home foundation:')` | exit 1 at browser launch; msedge missing at /opt/microsoft/msedge/msedge; no app interaction |
| `CI=1 BROWSER=none corepack pnpm --filter @nova-bank/mobile exec expo start --web --port 8081 --host lan` | server listening on 0.0.0.0:8081; bundle compiled; NOT interactive proof |
| Python urllib HTTP GET of `/home,/dashboard,/money,/pay,/grow,/credit,/ai` against local Expo | exit 0; 7/7 HTTP 200 after fix, HTML shells only |

API tests/build not rerun: no API files changed; existing missing local API/DB/test-account/Prisma
prerequisites remain unresolved. Browser availability rechecked, no system browser found and no
download retried. No screenshots fabricated. Unit tests use test-only identity fixtures/injected
loaders; production contains no fake API response or financial values. Pure logic + structural
checks are not React interaction tests.

### Exact files / publication
Modified: `apps/mobile/app/(tabs)/home.tsx`, `apps/mobile/package.json`,
`tools/local-runtime/README.md`, `docs/NOVA_MASTER_EXECUTION_BOARD.md`, `docs/ux/NOVA_EXECUTION_STATE.md`.
Created: `apps/mobile/components/features/home/HomeWelcome.tsx`,
`apps/mobile/components/features/home/HomeShortcuts.tsx`,
`apps/mobile/components/features/home/HomeProfileStatus.tsx`, `apps/mobile/hooks/useHomeProfile.ts`,
`apps/mobile/utils/home.ts`, `apps/mobile/tests/home-foundation.test.mjs`,
`tools/local-runtime/specs/home-foundation.spec.cjs`. Deleted: none.
Publication confirmed: implementation commit `3eddcc8` (`feat(mobile): implement home foundation`)
pushed to `origin/arena/556e13bc-nova-bank`, merged into `main` through
[PR #3](https://github.com/alirezapahlavann78/nova-bank/pull/3).
`gh pr view 3 --json state,mergedAt,mergeCommit,url` confirmed `state=MERGED`,
merge commit `9d99c84f156cf46f24b29f9c68720c7bf02e0b8b`. No branch switch or direct main push.
This documentation follow-up records the confirmed publication; merge does not certify runtime acceptance.

### Remaining acceptance / technical debt / next authorized work
Run local setup + real login from `tools/local-runtime/README.md`, then from repository root
PowerShell: `cd tools/local-runtime; npx --no-install playwright test specs/home-foundation.spec.cjs`.
Both configured viewport cases must execute, review screenshots manually, exercise slow/failed
profile request + retry, missing-name profile, large font scale, tab/header/back interaction and
real session transitions. No real auth/API outcome is certified here. Deferred Wave 2 gate remains open.
Home is a maintainable source foundation, not full financial aggregation. Legacy dashboard stays
in place for compatibility; future cleanup is not part of this sprint. Profile request duplicates
startup profile fetch by design to support explicit Home recovery; a shared cache could be assessed
later, not introduced as a new architecture here. No cross-domain feature implementation authorized.
Do not start Sprint 3.1 automatically; source readiness does not replace runtime/visual/user acceptance.


## 17. Sprint 3.1 — Financial Command Center implementation & verification

### Authorization and evidence levels
Explicit user authorization for **Sprint 3.1 only**, fixed **10 Waves / 26 Sprints** unchanged.
Initial branch `arena/556e13bc-nova-bank`, HEAD `040ccbe8520275d863eabbfda6d24944174e4ebd`,
clean working tree. Inspected recent history, entire Home foundation, header/navigation, tokens,
states/formatters, auth/DTO/schema/service/controller contracts and tests before implementation.
No user work discarded or branch switched. No backend/schema/financial-logic changes.

- Sprint 3.1: **SOURCE IMPLEMENTED / AUTOMATED CHECKS PASS / ACCEPTANCE PARTIAL**.
- Real API/auth/two-user browser runtime: **UNVERIFIED**, not claimed from source audit.
- Visual QA/user acceptance: **UNVERIFIED** at 390×844 and 430×932.
- Wave 2.1: **BLOCKED / DEFERRED**. Sprint 3.0 runtime/visual acceptance still pending.
- Wave 4 onward: **NOT_STARTED**, no automatic readiness or authorization.

### Mandatory contract inventory (created before dashboard data implementation)
Full request/response, ownership, authoritative/derived semantics and per-domain state inventory:
`docs/ux/NOVA_HOME_FINANCIAL_CONTRACT_AUDIT.md`.
VERIFIED here means source implementation/contract/ownership confirmed, NOT live API acceptance.

| Domain | Classification and Home decision |
|---|---|
| Accounts | VERIFIED ledger records; GET /accounts, active user-owned records; per-account balance/currency, optional provider and type/status. No available-funds/bank-sync claim |
| Cards | VERIFIED active records; not fetched (out of dashboard scope), no full cards module |
| Recent transactions | VERIFIED bounded read; GET /transactions?page=1&limit=5, user-filtered, date-desc. No status contract; category metadata not shown because independent ownership is not verified |
| Goals | VERIFIED internal progress records; GET /goals, user+active filter; backend supplied current/target/percentage, no client monetary/progress aggregation |
| Loans | VERIFIED list subset; GET /loans, user-filtered, product included. Per-loan remaining balance/currency only, no application/installments read from list |
| Reports/cash flow | PARTIAL: sums omit currency segregation and some response period/currency metadata. Not fetched; honest unavailable link |
| Budgets | PARTIAL: calculateSpent filters user/date/category but not currency. Not fetched; progress unavailable, no mixed-currency figure |
| Official credit | PARTIAL internal score, external official provider UNAVAILABLE. Not fetched; explicit disclaimer |
| Investment/wealth | PARTIAL/mock-backed valuations; real market pricing UNAVAILABLE. PortfolioService injects MockMarketDataProvider. Not fetched |
| Available total/net worth/bank sync | UNAVAILABLE: no verified currency-aware authoritative contract. No client sum or conversion; local receipt time never described as bank sync |

### Composition and financial integrity
Canonical Home retains welcome, shortcuts, one existing profile hook and global header integration.
New focused components: overview, accounts, recent transactions, goals, individual loans and
unavailable cash-flow/budget/wealth sections. Reuses NovaPage, SectionHeader, CardSurface,
Typography, MoneyAmount, ProgressBar, LoadingState, ErrorState, EmptyState, Button and tokens.
No palette/typography overhaul; welcome remains the only selectively glass Home section.

`homeDashboard` service delegates to existing account/goal/loan services and the verified transaction
read. `useHomeDashboard` owns one resource instance per endpoint; accounts shared across overview
and list, not refetched by each component. Existing effect/state strategy, no query library/new cache.
Refresh on Home focus and explicit per-section retry; blur/unmount/session changes stop late delivery.
Token+owner+attempt guards prevent old results from being displayed. Independent failures do not
suppress successful sections; 15-second deadline; retries hide previous values. No raw API error leakage.
No new profile hook/request duplication beyond inherited Sprint 3.0 profile behavior.

Runtime parsers check list envelope, unique IDs and exact userId ownership before publishing any
financial rows. Missing/invalid/noninteger/unsafe amounts stay unavailable, never coerced to zero.
Account balances remain signed; transaction magnitudes must be nonnegative and use backend type
for +/-/unsigned transfer display (negative legacy magnitude is unavailable, not abs-converted).
Supported API currencies IRT/USD/EUR remain separate; IRT means Toman. Formatter can explicitly
label IRR as Rial without conversion, but no IRR is invented/accepted from the current API schema.
No client balance/income/expense/wealth sums. Goal percentage comes from backend only; null amounts
suppress percentage, no fabricated 0% bars. Enum allowlists handle unknown/prototype names safely.

Bounds: three account/goal/loan previews, five transactions. Overview may count active records from
successful complete account response, not connected-bank count or wealth. Empty only after successful
empty response. Unavailable contracts show reason and existing destination. Account/transaction
routes remain Wave 4 placeholders; UI explicitly says their detail pages are in preparation.
Financial rows contain no hard-coded sample values. Local tests use clearly isolated fixtures only.

Persian numeric strings passed into canonical MoneyAmount avoid its default English numeric formatting;
new narrow formatter rejects unknown currencies instead of shared legacy USD fallback/rounding.
Jalali date/receipt formatting explicitly Persian digits and Asia/Tehran, missing dates unavailable.
Same RTL shell, max width, wrapping amounts and bottom clearance as foundation; no horizontal list,
fixed-width financial cards, hard-coded left/right coordinates or new navigation system.
Actual clipping/overflow/safe-area/font-scale appearance requires real browser review.

### Tests and actual results
| Command | Result |
|---|---|
| `corepack pnpm --filter @nova-bank/mobile test:home` | exit 0; 27/27 tests (11 foundation + 16 finance); parsing, ownership, mixed currencies/no totals, null/invalid values, signs, Jalali, loading/empty/error/retry, deadlines/cancellation, unknown enums, section/state composition and route/source assertions |
| `corepack pnpm --filter @nova-bank/mobile test:wave0` | exit 0; 35 baseline routes + canonical IA/contracts |
| `corepack pnpm --filter @nova-bank/mobile typecheck` | exit 0 after discriminated-state type correction |
| `corepack pnpm --filter @nova-bank/mobile lint` | exit 0; 0 errors, 35 warnings (includes existing generated Expo declaration warning) |
| `git diff --check` | exit 0 |
| `(cd tools/local-runtime && npx --no-install playwright test --list)` | exit 0; 48 cases in 3 files, discovery only |
| `(cd tools/local-runtime && npx --no-install playwright test specs/home-command-center.spec.cjs --project=390x844 --grep 'independent error')` | exit 1 before interaction; installed Edge missing at /opt/microsoft/msedge/msedge |
| `CI=1 BROWSER=none corepack pnpm --filter @nova-bank/mobile exec expo start --web --port 8081 --host lan` | fresh server on 0.0.0.0:8081; bundle compiles. No interactive proof |
| Python urllib GET `/home,/dashboard,/money/accounts,/money/transactions,/grow/goals,/credit/loans` | exit 0; 6/6 HTTP 200 route shells only |

Initial typecheck caught non-discriminated status union; split into literal-state variants and reran
successfully. After formatting, one structural assertion failed on optional arrow parentheses; made
assertion formatting-tolerant and reran. Added malformed enum regression, observed exit 1 (unexpected
prototype string retained); added enum allowlists, reran 27/27. No backend defect fix hidden in UI.
Backend currency-aggregation gaps were documented, not changed or silently presented as correct.
No new server bundle error observed; existing shadow/pointerEvents deprecation and DevTools network
fallback warnings remain. No browser download retried; no screenshot or interactive PASS fabricated.
API tests and Prisma validation not rerun: no backend/schema changes; local env files absent and
existing API/DB/account/Prisma setup unresolved. Source ownership checks are not live auth isolation.
Unit tests execute production pure models; composition assertions are structural, NOT React UI execution.

### Files changed
Created:
- `apps/mobile/components/features/home/HomeFinanceSection.tsx`
- `apps/mobile/components/features/home/HomeFinancialOverview.tsx`
- `apps/mobile/components/features/home/HomeAccountsSection.tsx`
- `apps/mobile/components/features/home/HomeRecentTransactions.tsx`
- `apps/mobile/components/features/home/HomeGoalsSection.tsx`
- `apps/mobile/components/features/home/HomeCreditPreview.tsx`
- `apps/mobile/components/features/home/HomeUnavailableSections.tsx`
- `apps/mobile/hooks/useHomeDashboard.ts`
- `apps/mobile/services/homeDashboard.ts`
- `apps/mobile/utils/homeFinance.ts`
- `apps/mobile/tests/home-finance.test.mjs`
- `docs/ux/NOVA_HOME_FINANCIAL_CONTRACT_AUDIT.md`
- `tools/local-runtime/specs/home-command-center.spec.cjs`
Modified:
- `apps/mobile/app/(tabs)/home.tsx`
- `apps/mobile/package.json`
- `apps/mobile/tests/home-foundation.test.mjs`
- `tools/local-runtime/specs/home-foundation.spec.cjs`
- `tools/local-runtime/README.md`
- `docs/NOVA_MASTER_EXECUTION_BOARD.md`
- `docs/ux/NOVA_EXECUTION_STATE.md`
Deleted: none. No project dependencies, lockfiles, API or schema changes.

### Remaining limitations / local acceptance / publication
Follow `tools/local-runtime/README.md` local API/DB setup and real login capture. In PowerShell:
`cd tools/local-runtime; npx --no-install playwright test specs/home-foundation.spec.cjs specs/home-command-center.spec.cjs`.
Both viewport projects must execute. Six new fixture-state cases require real auth/profile but
intercept dashboard reads: they test UI states, not production financial service correctness.
Real-data Home cases, two-user ownership/session/logout, focus refresh, individual retry, signed
amounts, large fonts, screenshot/layout/console review remain mandatory and unverified.

Technical debt: backend currency-safe summaries/budget spend, verified market/official-credit/bank
sync contracts unavailable; no endpoints added to work around them. Existing transport does not
abort timed-out requests; late delivery is suppressed. Account/goal/loan endpoints are unpaginated,
so returned lists are bounded visually but full lists fetched; pagination needs a future approved
contract. No persistent cache, no silent stale-data reuse. Inherited profile startup/Home duplicate
fetch unchanged. Category metadata intentionally omitted pending independent ownership assurance.
Wave 4 not ready for automatic progression; this sprint's acceptance remains PARTIAL.

Publication confirmed: commit `b3c0ffe386f2b7ab45ede871f84b06d1b4e9ca21`
(`feat(mobile): implement financial command center`) pushed on the current branch and merged
into `main` through [PR #5](https://github.com/alirezapahlavann78/nova-bank/pull/5).
`gh pr view 5 --json state,mergeCommit,url` confirmed `MERGED`, merge commit
`7942a139e692e3693346a8eef40176bf051397fc`. No direct main push, force push or branch switch.
This documentation follow-up records the confirmed implementation publication, not runtime acceptance.


## 18. Sprint 4.0 — Accounts & Cards (2026-12-14)

### Authorization / result
Only 4.0 authorized. SOURCE IMPLEMENTED / acceptance PARTIAL. Sprint4.1+ NOT_STARTED.
Fixed 10 Waves / 26 Sprints. 2.1 BLOCKED/DEFERRED, 3.0/3.1 runtime/visual pending.
Baseline8f05375 on the same working branch; backend account/card controllers/services/DTOs,
JWT/ownership, transport, schema, canonical routes and Home contracts inspected. Audit authored
before implementation: `docs/ux/NOVA_ACCOUNTS_CARDS_CONTRACT_AUDIT.md`.

### Scope / safety
Owned account/card list/detail, account create + name edit, card metadata create/edit and archive;
optional bank metadata readonly, separately owned related records; masks and Persian/Jalali/currency
formatters. UUID and response owner/id checks; null≠zero; no totals or conversion. Existing
GET/POST collection and GET/PATCH/DELETE detail routes only. Explicit confirmations for all
writes; synchronous duplicate lock, session/focus guards and 20s uncertainty deadline. Late writes
may still reach server; no automatic retry, idempotency or cancellation guarantee. No secrets inputs,
raw account identifiers in model, raw error logs, bank blocking/closure or fake success.
Provider/identifier editing, archived-list/reactivation and bank block/unblock unavailable in UI.
Server ValidationPipe/Zod wiring gap remains; client validation is not server enforcement.
No API/schema/dependency/lockfile changes. No direct Prisma/DB operations.

### Exact changed-file ledger
- `apps/mobile/app/money/accounts.tsx`
- `apps/mobile/app/money/accounts/[id].tsx`
- `apps/mobile/app/money/accounts/new.tsx`
- `apps/mobile/app/money/cards.tsx`
- `apps/mobile/app/money/cards/[id].tsx`
- `apps/mobile/app/money/cards/new.tsx`
- `apps/mobile/components/features/home/HomeAccountsSection.tsx`
- `apps/mobile/components/features/money/MoneyModuleUI.tsx`
- `apps/mobile/components/features/money/MoneyRecordCreate.tsx`
- `apps/mobile/components/features/money/MoneyRecordDetail.tsx`
- `apps/mobile/components/features/money/MoneyRecordForm.tsx`
- `apps/mobile/components/features/money/MoneyRecordsList.tsx`
- `apps/mobile/hooks/useMoneyRecords.ts`
- `apps/mobile/package.json`
- `apps/mobile/services/accountsCards.ts`
- `apps/mobile/tests/accounts-cards.test.mjs`
- `apps/mobile/utils/accountsCards.ts`
- `docs/NOVA_MASTER_EXECUTION_BOARD.md`
- `docs/ux/NOVA_ACCOUNTS_CARDS_CONTRACT_AUDIT.md`
- `docs/ux/NOVA_EXECUTION_STATE.md`
- `tools/local-runtime/README.md`
- `tools/local-runtime/specs/accounts-cards.spec.cjs`

Deleted: none.

### Checks / acceptance limits
- `pnpm --filter @nova-bank/mobile test:accounts-cards`: exit0,12/12 model/transport/structural tests.
  Transport uses intercepted fetch, not live API. IDs/ownership/nulls/currency/masks/payloads,
  duplicate and uncertainty locks covered; structural assertions are not rendered interaction tests.
- `test:home`: exit0,27/27; `test:wave0`: exit0,35 baseline routes.
- Mobile `typecheck`: exit0; `lint`: exit0,0 errors/35 existing warnings; `git diff --check`: exit0.
- Playwright4.0 attempted 390×844: exit1 before interaction, missing `/opt/microsoft/msedge/msedge`.
  No browser downloads retried, screenshots, real API/write/isolation or visual pass claimed.
  Both target sizes, RTL/font/overflow/back/tabs and authenticated CRUD remain manual gates in
  `tools/local-runtime/README.md`. Nova shared tokens/page/buttons/states reused in source only.
- API/Prisma tests not run: no backend/schema change; no configured real API/DB/auth established.

### Publication
Implementation `cb691b3` (`feat(mobile): implement accounts and cards`) pushed on the current branch.
[PR #7](https://github.com/alirezapahlavann78/nova-bank/pull/7) confirmed MERGED via gh;
merge `56ff6317aae83a689108071ab7a306a89765dcee`. No branch switch/direct main push.
Publication does not resolve acceptance gaps. Sprint4.1 not automatically ready;
requires explicit authorization and unresolved runtime/security acceptance review.


## 19. Sprint 4.1 — Transactions (2026-12-14)

### Scope, inspection and status
Explicit4.1 authorization only, baseline17b0ca7 / clean tree. SOURCE IMPLEMENTED safe subset;
acceptance PARTIAL, NOT full financial mutation completion. Sprint4.2+ NOT_STARTED. Fixed10Waves/
26Sprints. Wave2.1 BLOCKED/DEFERRED;3.0/3.1/4.0 runtime/visual acceptance pending.
Audited existing transaction controller/service/create/updateDTOs/schema; JwtGuard/strategy/main
validation wiring, category ownership read, shared types, transport, Home preview/lifecycle/money/
Jalali utilities, Accounts/Cards and canonical form/states/navigation. No dedicated bank-transaction
backend tests found (investment tests are a separate domain). Audit authored before code:
`docs/ux/NOVA_TRANSACTIONS_CONTRACT_AUDIT.md`.

### Implemented contracts and unavailable/unsafe operations
- VERIFIED source: GET `/transactions?page&limit` (fixed20), GET `/transactions/:id`, fixed newest
  transactionDate DESC; actual server type/account/category/fromDate/toDate filters. Explicit page
  controls/reset on filter changes; deadline and stale/session/focus delivery suppression.
- List/date grouping/detail/signed stored amounts, account currency, nullable fields, created/updated
  dates; category labels only joined to separately owned GET `/categories`. Account options use
  owned GET `/accounts`; account detail links pass only a validated UUID as filter, never ownership.
  Existing server where.userId still enforces all filtered reads. No category-management scope.
- PATCH `/transactions/:id` description only, Zod<=500, explicit confirmation, owned response/id
  verification; shared duplicate/uncertainty gate. Confirmed success refetches detail; list/Home
  refetch on focus. No automatic retry/idempotency/cancel promise. Home links now real details/list.
- PARTIAL unsafe financial writes deliberately NOT exposed: POST inserts record separately from
  balance update, lacks category-owner check/idempotency; later notification failure can report
  failure after writes. PATCH amount and DELETE do not reconcile balances; transfer creation lacks
  destination/balance movement semantics. Date edit withheld due attribution/reconciliation gap.
  Requires separately authorized backend work; no backend/schema changes/speculative fix here.
- UNAVAILABLE search/status/amount range/user sorting/receipt/bank reference/notes/manual origin/
  cancellation/reversal/archive. No fake search or client filtering over incomplete pages.
- Only stored ledger semantics; no bank completion/settlement claims. Null≠zero, no totals or FX.
  Negative stored amounts retain sign with anomaly warning; unknown types not inferred. No secret
  fields/raw relation metadata/UUIDs displayed or logged. Related account id must match accountId.
- Server ValidationPipe/Zod binding remains absent. Mobile validation does not secure direct clients.
  Offset pagination/count not snapshot-consistent; same-date order lacks tie-break. Page replacement
  avoids misleading append deduplication; concurrent records can still shift pages (UI warns).

### Exact files changed
- `apps/mobile/app/money/transactions.tsx`
- `apps/mobile/app/money/transactions/[id].tsx`
- `apps/mobile/components/features/home/HomeRecentTransactions.tsx`
- `apps/mobile/components/features/money/MoneyRecordDetail.tsx`
- `apps/mobile/components/features/transactions/TransactionDetail.tsx`
- `apps/mobile/components/features/transactions/TransactionList.tsx`
- `apps/mobile/components/features/transactions/TransactionUI.tsx`
- `apps/mobile/hooks/useTransactions.ts`
- `apps/mobile/package.json`
- `apps/mobile/services/transactions.ts`
- `apps/mobile/tests/transactions.test.mjs`
- `apps/mobile/utils/transactions.ts`
- `docs/NOVA_MASTER_EXECUTION_BOARD.md`
- `docs/ux/NOVA_EXECUTION_STATE.md`
- `docs/ux/NOVA_TRANSACTIONS_CONTRACT_AUDIT.md`
- `tools/local-runtime/README.md`
- `tools/local-runtime/specs/transactions.spec.cjs`

Deleted: none. No dependencies, lockfiles, backend or schema changes.

### Tests and evidence
| Command/check | Actual result |
|---|---|
| `corepack pnpm --filter @nova-bank/mobile test:transactions` | exit0,15/15 production-model/lifecycle/transport/structural tests; ownership/IDs/pages/signs/null/unknown/currency/Jalali/date-boundaries/categories/filter queries/descriptionZod/duplicate+uncertainty gate covered |
| `test:accounts-cards` | exit0,12/12 |
| `test:home` | exit0,27/27 |
| `test:wave0` | exit0,35 baseline routes/IA/contracts |
| mobile `typecheck` | exit0 |
| mobile `lint` | exit0,0errors/35existing warnings |
| `git diff --check` | exit0 |
| Playwright transactions `--list` | exit0,6cases/2viewport projects, discovery only |
| Playwright transactions `--grep 'malformed dynamic'` | exit1,2launch failures (390×844 and430×932); missing installed Edge, no interaction |
| GET5route shells on restarted0.0.0.0:8081 Expo preview | HTTP200 for transaction list/valid-format detail/invalid-ID shell/Home/accounts; fresh bundle compiles, NOT auth/navigation/visual proof |

Formatting initially broke a whitespace-specific structural assertion; corrected it to allow
whitespace and reran successfully. No functional production failure hidden by that correction.
Tests intercept fetch / run pure models; structural assertions are not rendered React UI tests.
No browser downloads retried or screenshots fabricated. Existing shadow/pointerEvents deprecation
warnings remain. No API/Prisma tests run because no backend/schema changes; configured real API/DB/
authorized users not established. No Prisma/DB direct access performed.

### RTL/responsive and remaining acceptance
Shared NovaPage/PageHeader (through MoneyModulePage), tokens/surfaces/buttons/input/confirmation/
skeleton/error/empty states. Persian digits, JalaliTehran dates, explicit currency, wrapping layouts;
filter panel collapsible, page size20. Date input supports1402–1499 only to avoid false historic
Tehran DST assumptions; older records still readable. Existing broad legacy currency helpers not used.
Source reuse is NOT visual acceptance. Both requested viewports, long descriptions/large fonts,
amount sign order/overflow/touch targets/header/back/six tabs and native behavior remain UNVERIFIED.
Real populated reads, description PATCH/confirmation/cancel/failure, two-user isolation and session
switch under pending requests must run with legitimate local auth via `tools/local-runtime/README.md`.
Lists of account/category options remain unpaginated per existing contracts; no speculative API.

### Publication / next sprint
Implementation `341dfa4b492c68ba7f6d48a19c11ba10f37e1147`
(`feat(mobile): implement transactions module`) pushed on the current branch.
[PR #9](https://github.com/alirezapahlavann78/nova-bank/pull/9) confirmed MERGED with gh;
merge `eec22c13d4c151ca4e46877288d6b8b61e08f962`. No direct main push/branch switch.
Publication is not runtime/visual acceptance. Sprint4.2 not started or automatically ready;
requires explicit authorization. Runtime/visual/security/financial mutation blockers remain open.


## 20. Sprint4.2 — Categories & Cash Flow (2026-12-14)

### Authorization, inspection and status
Only4.2 authorized; baseline5e4a415 / clean tree, same branch. Fixed10Waves/26Sprints.
Categories SOURCE IMPLEMENTED; Cash Flow safe subset SOURCE IMPLEMENTED, numerical Cash Flow
BLOCKED; overall PARTIAL, not production-complete. Sprint4.3+ NOT_STARTED. Wave2.1 BLOCKED/
DEFERRED;3.0/3.1/4.0/4.1 runtime/visual acceptance pending. No gates waived.
Initial source/doc inspection covered board/state/4.1+Home audits, Category/Transaction/Report
controllers/services/DTOs/models/JWT/main validation, reports tests, mobile Home/money/transactions/
shared Nova UI/hooks/transport/localization/date/currency utilities. Compared MONEY-008/009 in
original page specification: unavailable charts/totals allowed; broad report VERIFIED labels
were rejected as currency-safety evidence. Audit BEFORE code:
`docs/ux/NOVA_CATEGORIES_CASH_FLOW_CONTRACT_AUDIT.md`.

### Verified contracts / financial blocker
GET `/categories` returns full owned list, including inactive, excluding null-owner system rows;
mobile validates UUID/owner/duplicates, bilingual names, icon allowlist/unknown fallback and type.
Complete-list type filtering only; separate income/expense and unknown groups. No query search,
tags/detail/edit/delete; POST exists but partial server validation and original formN/A: not exposed.
Category list has no counts/totals/percentages; no fake zero, no request-per-category.

GET `/transactions?page=1&limit=20&fromDate&toDate` used ONLY for validated server total record
count including transfers; no summing20rows or money inference. Category/type/date route queries
forward to existing4.1 API filters, reset pagination, preserve category selection via route params.
Cash Flow applied period also URL-backed for return navigation; custom drafts do not alter data
until validation. Reuses stale/session/focus/deadline protection. GET categories once per screen,
no new cache/query dependency or redundant per-row queries.

Reports income-expense ignores date queries, sums mixed currency and groups UTC Gregorian months;
trends sums currencies in UTC days; overview/category-breakdown/by-category sum mixed amounts,
percentages unsafe, category joins not owner scoped. No unsafe report endpoints called. Income/
expense/net/trend/weighted category and financial comparison explicitly unavailable. Previous
same-length date range links are browsing only, NOT financial comparison. All current links/counts
share one selected range; shown category list is ALL owned categories, not claimed period spending.
Defect/financial implications/required future currency+timezone+completeness+owner-safe report
contract recorded in audit; no speculative backend/schema or client aggregate fix.

### Localization / design / limitations
Jalali presentation and date validation1402–1499, Asia/Tehran inclusive day bounds, Saturday-week;
current week/month/three-month presets through selected today, last month complete. Refresh can
re-anchor presets; custom range remains explicit. Tests cover Nowruz/leap/Tehran-midnight.
Persian first and digits/RTL; English labels/names/LTR via existing auth user.locale on new pages.
Legacy transaction screens/shared controls remain primarily Persian (not globally redesigned).
No currency assumption/FX/money totals/null->zero/mock chart/official bank claim or new bank API.
NovaPage/PageHeader/surfaces/buttons/inputs/icon/skeleton/states/tokens reused; no new visual system,
primary tabs/global header/redirects unchanged. No font-scale/overflow/native/visual acceptance
claimed. Existing profile startup behavior unchanged, owned category response unpaginated.

### Exact files changed
- `apps/mobile/app/money/cash-flow.tsx`
- `apps/mobile/app/money/categories.tsx`
- `apps/mobile/app/money/transactions.tsx`
- `apps/mobile/components/features/categoriesCashFlow/CashFlowScreen.tsx`
- `apps/mobile/components/features/categoriesCashFlow/CategoriesScreen.tsx`
- `apps/mobile/components/features/categoriesCashFlow/CategoryRows.tsx`
- `apps/mobile/components/features/categoriesCashFlow/MoneyInsightsUI.tsx`
- `apps/mobile/components/features/transactions/TransactionList.tsx`
- `apps/mobile/hooks/useCategoriesCashFlow.ts`
- `apps/mobile/package.json`
- `apps/mobile/services/categoriesCashFlow.ts`
- `apps/mobile/tests/categories-cash-flow.test.mjs`
- `apps/mobile/utils/categoriesCashFlow.ts`
- `apps/mobile/utils/homeFinance.ts`
- `docs/NOVA_MASTER_EXECUTION_BOARD.md`
- `docs/ux/NOVA_CATEGORIES_CASH_FLOW_CONTRACT_AUDIT.md`
- `docs/ux/NOVA_EXECUTION_STATE.md`
- `tools/local-runtime/README.md`
- `tools/local-runtime/specs/categories-cash-flow.spec.cjs`

Deleted: none. No backend/schema/dependency/lockfile changes or direct Prisma/DB operations.

### Automated and actual evidence
| Check | Actual result |
|---|---|
| `corepack pnpm --filter @nova-bank/mobile test:categories-cash-flow` | exit0,15/15; no prior dedicated Category suite found; models/complete-list type filtering/owner/privacy/unsafe totals rejection/currencies/periods/URL/Jalali/null/malformed/empty/error/retry/cancel tests |
| `test:transactions` | exit0,15/15 |
| `test:accounts-cards` | exit0,12/12 |
| `test:home` | exit0,27/27 |
| `test:wave0` | exit0,35baseline routes/IA/contracts |
| Mobile `typecheck` | final exit0; initial exit2 type inference fixed by typed CategoryRecord map return |
| Mobile `lint` | exit0,0errors/35existing warnings |
| `git diff --check` | exit0 |
| Playwright4.2 `--list` | exit0,6cases /390×844 and430×932, discovery only |
| Playwright4.2 `--grep 'failed read'` | exit1,2launch failures before interaction: missing installed Edge; no download retry |
| Restarted Expo preview0.0.0.0:8081 +4route shells | categories/cash-flow/filtered-transactions/Home HTTP200, bundle compile; NOT browser/auth/visual acceptance |

Tests execute production pure models/lifecycle and structural source assertions, not rendered UI
or actual report service correctness. Browser fixture tests require legitimate captured auth;
no fake token injection. Existing shadow/pointerEvents/DevTools-network warnings remain.
API tests/Prisma validation not rerun: no backend/schema changes. Real API/DB/authorized test users
not configured/proven; native/browser flows, screenshots, cross-user isolation and actual dates/
count/Back/selected-state/English+Persian/font/overflow review remain UNVERIFIED. Manual acceptance
and commands updated in `tools/local-runtime/README.md`; browser history Back not in-app-back proof.

### Publication / next planned sprint
Implementation `fb53ef4d32fdcee37cbde99b05d6dffa7bd09f67`
(`feat(mobile): implement categories and cash flow`) pushed on the current branch.
[PR #11](https://github.com/alirezapahlavann78/nova-bank/pull/11) confirmed MERGED with gh;
merge `a010d0889ae9d2fbd73860868e81c6a47336e841`. No direct main push/branch switch.
Sprint4.3 Reports & Bank Connections
is next planned only, NOT_STARTED and not automatically authorized. Numerical4.2 financial blocker
must remain explicit; publication or passing models do not close it or runtime acceptance.


## 21. Sprint4.3 — Reports & Bank Connections (2026-12-14)

### Preflight / scope / result
Branch arena/e10973e3-nova-bank, baseline7a6e5e2f21c54592b1daaeddbd8335d6e58b9aed,
clean worktree, ls-remote main matched. No branch switch or unrelated edits. Only4.3 authorized;
fixed10Waves/26Sprints, no4.4/future work. Mandatory board/state/audits/backend/Money UI/runner
inspection completed. Audit created BEFORE implementation:
`docs/ux/NOVA_REPORTS_BANK_CONNECTIONS_CONTRACT_AUDIT.md`.
Sprint PARTIAL: corrected Reports source implemented, mandatory full API/runtime/visual criteria
remain UNVERIFIED, external banking BLOCKED/UNAVAILABLE. Previous acceptance gates not closed.

### Backend contract / correctness
GET /reports/financial explicit from/to Jalali1402–1499,currency IRT/USD/EUR,granularity day/month;
Zod strict parsed in service (not merely exported DTO), invalid/unknown/pagination params400;
1–366days and preceding equal-duration range. Typed version1 response currency+period+Tehran/
Persian calendar metadata; overview income/expense/net/count/status, daily/Jalali-month buckets,
category amounts/shares by type and currency, prior overview/net change. Server computes chart
widths/percentages; no mobile totals. Transfers count only, not double-counted as income/expense.
Empty periods/buckets null amounts, actual zero preserved, malformed amounts partial/null, unsafe
integer sums/comparison rejected. Query scoped transaction.userId AND account.userId/currency;
category metadata separate owned-only query, unknown/foreign categories anonymized (no foreignID).
Bounded10001 sentinel across current+previous ->400 if over10000, no truncated totals. Deterministic
transactionDate/id order; existing userId+transactionDate index reused, no index/schema changes;
query plan/load test pending. Both periods from same transaction read; metadata can change later.
Unsafe legacy summary/income-expense/overview/trends/by-category/category-breakdown now410 with
migration notice, not silently changed response shape. Existing AI callers fail closed on those
routes; no AI expansion. Budget/goal-performance implementations untouched and not in new UI.

### Mobile / bank findings
Canonical /money/reports and legacy /analytics use new Nova Reports composition: period presets
(week/month/last-month/three-month), custom validated dates, explicit supported currency, daily/
monthly view, overview, real server-scaled horizontal trend bars with numeric text alternatives,
category shares, equal-duration comparison, loading/skeleton/empty/error/retry/partial states.
IRR explicitly unsupported, IRT=Toman, no conversion. Transaction drilldowns retain dates/type/
category but explicitly ALL CURRENCIES (transaction API lacks currency filter), never fake filtering.
4.2 Cash Flow remains conservative fallback with explicit corrected-Reports link, not reclassified.

Banks source only GET /banks and GET:id active reference catalogue; JWT, no user financial data.
UI sanitized bilingual reference names and unavailable external connection explanation, manual
Nova account link. No connect/sync/secret inputs/token state. Missing contracted provider,
consent/OAuth, secure token custody/refresh/revoke, owned connection lifecycle/sync/audit; no fake
success or bank-settlement claim. No DB access by agent/mobile, no new dependencies.
Shared NovaPage/PageHeader via MoneyInsightsPage, surfaces/typography/Money/Progress/buttons/
inputs/states/tokens, Persian/English labels, RTL/Jalali/Tehran/Persian digits. No unrelated redesign,
6tabs/global header/redirects preserved. Real responsive/font/contrast/back acceptance pending.

### Exact changed files
- `apps/api/src/reports/financial-report.ts`
- `apps/api/src/reports/reports.controller.ts`
- `apps/api/src/reports/reports.service.ts`
- `apps/api/test/financial-report-service.spec.ts`
- `apps/api/test/financial-report.spec.ts`
- `apps/api/test/reports.service.spec.ts`
- `apps/mobile/app/analytics/index.tsx`
- `apps/mobile/app/money/connected-banks.tsx`
- `apps/mobile/app/money/reports.tsx`
- `apps/mobile/components/features/categoriesCashFlow/CashFlowScreen.tsx`
- `apps/mobile/components/features/reports/BankConnectionsScreen.tsx`
- `apps/mobile/components/features/reports/ReportsScreen.tsx`
- `apps/mobile/package.json`
- `apps/mobile/services/financialReports.ts`
- `apps/mobile/tests/financial-reports.test.mjs`
- `apps/mobile/utils/financialReports.ts`
- `docs/NOVA_MASTER_EXECUTION_BOARD.md`
- `docs/ux/NOVA_EXECUTION_STATE.md`
- `docs/ux/NOVA_REPORTS_BANK_CONNECTIONS_CONTRACT_AUDIT.md`
- `tools/local-runtime/README.md`
- `tools/local-runtime/specs/reports-banks.spec.cjs`

Deleted: none. No Prisma schema/migration/dependency/lockfile changes. Existing analytics route
implementation replaced intentionally to remove unsafe legacy money calls; URL retained.

### Executed tests / limitations
- Initial deps absent: tsc/jest/prettier unavailable. Installed frozen lockfile --ignore-scripts,
  no package versions changed; local acceptance npm ci --ignore-scripts, no browser download.
- Targeted API Jest financial-report + service: exit0,2suites/13tests, mocked Prisma only. Multi-
  currency, owned transaction/account/category query, null/malformed/overflow/zero/empty, calendar/
  Tehran/Nowruz/leap/month buckets/comparison, query rejection/cap/legacy410 covered.
- Mobile financial reports: exit0,6tests; production model/schema context/nullable safety, bank
  token stripping/connection capability false, actual authenticated GET transport and UI source
  composition. Tests are models/transport/structural, not rendered React/native/browser proof.
- Categories/CashFlow15,Transactions15,Accounts/Cards12,Home27 each exit0.
- Wave0 initially exit1 because static smoke requires explicit default export on /analytics;
  fixed export without changing smoke, rerun exit0 (35baseline routes).
- Mobile typecheck exit0;mobile lint exit0,0errors/33warnings. API lint exit0,0errors/414warnings.
- Full API Jest exit1:31suites failed on missing generated Prisma imports,6suites passed/39tests;
  API typecheck exit2 (missing generated Prisma model members). Not declared API PASS.
- Prisma generate attempted once exit1: binaries.prisma.sh TLS connection failure, no retry.
  Schema unchanged; validation/migration not claimed. No real API/DB/test-account established.
- Playwright reports-banks --list exit0,2viewport cases; attempted both390×844/430×932 exit1 before
  interaction, missing /opt/microsoft/msedge/msedge. No downloads/screenshots fabricated.
- git diff --check exit0. Runtime/visual/real auth/two-user isolation/API integration/native/
  query-performance acceptance remains UNVERIFIED. Updated tools/local-runtime/README.md manual gates.

### Publication / next
Implementation `c5967117c891e79891e66d5fea83af763ec61883` pushed on current branch.
[PR #13](https://github.com/alirezapahlavann78/nova-bank/pull/13) confirmed MERGED via gh,
merge `3f72ba4a8b13b9468b5d7eefefc482f0f276bce8`. No direct main push/branch switch.
Sprint remains PARTIAL regardless publication. External bank
connections unavailable. Wave2.1BLOCKED/DEFERRED;3.0/3.1/4.0/4.1runtime/visual pending,4.2historical
fallback not numerically complete. No future sprint authorized or started; roadmap unchanged.
