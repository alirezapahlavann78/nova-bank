# Nova Bank Execution State

**This file is reconciled.** The authoritative execution board is:

- `docs/NOVA_MASTER_EXECUTION_BOARD.md`

## Current reconciled state (2026-12-14)

- Branch: `arena/e10973e3-nova-bank`
- Baseline for Sprint4.3: `7a6e5e2f21c54592b1daaeddbd8335d6e58b9aed` (clean tree and matching remote main)
- Fixed roadmap: Waves 0–9 (no new waves/sprints)
- Wave 0: DONE (prior verification report: `docs/ux/NOVA_WAVE_0_VERIFICATION.md`)
- Wave 1: PARTIAL (source present; no dedicated verification report)
- Sprint 2.1: BLOCKED / DEFERRED — browser runtime unavailable; API/auth prerequisites unresolved.
- Wave 2: PARTIAL / acceptance BLOCKED (mobile automated checks pass; mandatory interactive journeys unverified). Not DONE; user separately authorized Sprint 3.0 and now Sprint 3.1.
- Sprint 3.0: SOURCE IMPLEMENTED; automated checks PASS; acceptance PARTIAL (runtime/visual/user acceptance unverified).
- Sprint 3.1: SOURCE IMPLEMENTED; automated checks PASS; runtime/visual/user acceptance PARTIAL / UNVERIFIED.
- Sprint 4.0: SOURCE IMPLEMENTED; runtime/visual acceptance pending.
- Sprint 4.1: SOURCE IMPLEMENTED safe subset; financial mutations blocked by audited backend defects; runtime/visual pending.
- Sprint4.2: PARTIAL — Categories source + safe Cash Flow count/period navigation implemented; numerical Cash Flow BLOCKED by backend currency/period defects, runtime/visual pending.
- Sprint4.3: PARTIAL — corrected Reports source/backend tests; full API/runtime/visual pending, external connections unavailable.
- Wave4: PARTIAL; no future sprint authorized.
- Waves 5–9: NOT_STARTED

## Deferred Wave 2 acceptance gate (not waived by Sprint 3.0 authorization)

- 6 visible primary tabs: HOME / MONEY / PAY / GROW / CREDIT / AI
- Profile and Notifications accessible from global header (not a 7th tab)
- Legacy route compatibility + dynamic param preservation
- Authenticated/unauthenticated root behavior
- No redirect loops, back behavior verified
- Interactive runtime evidence recorded

See `docs/NOVA_MASTER_EXECUTION_BOARD.md` for full evidence, blockers, and next authorized task.

## Historical Sprint 2.1 local acceptance preparation (2026-12-14)

Playwright suite + Windows runner prepared: `tools/local-runtime/README.md`.
40 cases discovered, none verified in a browser; attempted test blocked by missing installed Edge.
Local API/DB environment and real test account unresolved. User must execute Windows setup,
real login capture, tests and the documented manual gates. Preparation PARTIAL; Sprint 2.1
acceptance BLOCKED; Wave 2 not DONE; Wave 3 not authorized. See master board §15 for exact evidence.


## Sprint 3.0 — Home Foundation

Current authorization supersedes earlier blanket “Wave 3 not authorized” notes **only for Sprint 3.0**.
Roadmap remains exactly 10 Waves / 26 Sprints; Sprint 3.1 not started.
Canonical Home now composes welcome, five canonical product shortcuts, recoverable profile state
and truthful financial-summary-unavailable content. Uses real auth identity and existing guarded
GET /users/me; no financial amounts, fake data, new endpoints or schema changes.
11 focused Home tests passed; mobile typecheck, Wave 0 smoke and lint passed (35 warnings / 0 errors on final run, including generated Expo declaration warning).
Expo bundle/7 route-shell loads verified, NOT interactive acceptance. Home browser test prepared
for both requested viewports, attempted execution blocked before interaction by missing Edge.
No visual QA or user acceptance recorded. Full file ledger/commands/defect fix/publication status:
`docs/NOVA_MASTER_EXECUTION_BOARD.md` §16. Implementation `3eddcc8` pushed and merged via
[PR #3](https://github.com/alirezapahlavann78/nova-bank/pull/3), confirmed merge `9d99c84`.
Publication does not change the PARTIAL acceptance status or deferred Wave 2.1 gate.


## Sprint 3.1 — Financial Command Center (historical handoff)

Explicitly authorized after the historical Sprint 3.0 snapshot above; roadmap 10 Waves / 26 Sprints
unchanged. Source implemented: shared account overview/ledger previews, latest five transactions,
recorded goal progress, per-loan remaining balances; independent loading/empty/error/retry/freshness.
Read contracts VERIFIED IN SOURCE: GET /accounts, /transactions?page=1&limit=5, /goals, /loans.
Cash-flow/budget currency aggregation PARTIAL and market wealth/official credit/available total
UNAVAILABLE: no speculative API calls or invented zero/total/progress. Full audit:
`docs/ux/NOVA_HOME_FINANCIAL_CONTRACT_AUDIT.md` (source verification is not live acceptance).

Home tests 27/27, Wave 0 smoke, typecheck, lint (0 errors/35 warnings), diff check pass.
48 browser cases discovered, attempted finance case blocked before interaction by missing Edge.
Expo bundle + 6 route-shell responses verified only. Runtime/visual and real API/auth isolation
remain UNVERIFIED. Wave 2.1 BLOCKED / DEFERRED; Sprint 3.0 acceptance still pending.
Wave 4 NOT_STARTED and not automatically ready. Full file ledger/commands/debt/publication:
master board §17. Implementation `b3c0ffe` pushed and confirmed merged via
[PR #5](https://github.com/alirezapahlavann78/nova-bank/pull/5), merge `7942a13`.
No backend/schema changes. Publication does not change PARTIAL acceptance or authorize Wave 4.


## Sprint 4.0 — Accounts & Cards (historical handoff)
Explicit authorization supersedes historical no-Wave-4 notes ONLY for 4.0.
Source implemented, acceptance PARTIAL: owned list/detail/create/edit/archive using existing
JWT endpoints; masked identifiers, no bank blocking or invented provider/holder/expiry support.
Contract audit: `NOVA_ACCOUNTS_CARDS_CONTRACT_AUDIT.md`; master board §18 contains exact files.
12 module tests and 27 Home tests PASS; Wave0 35 baseline routes PASS; typecheck exit0;
lint exit0 (35 warnings); diff check exit0. Browser launch exit1: missing installed Edge,
no download retried, no screenshots or runtime/visual acceptance claimed. Backend/DB/auth
and real writes/two-user isolation remain unverified. Server validation wiring gap documented,
not repaired by client validation. No backend/schema/dependency changes.
Wave2.1 BLOCKED/DEFERRED; 3.0/3.1 runtime/visual pending. Fixed10Waves/26Sprints.
Sprint4.1 NOT_STARTED and not automatically ready. Implementation `cb691b3` published through PR #7, confirmed MERGED as
`56ff6317aae83a689108071ab7a306a89765dcee`; publication does not imply runtime acceptance.


## Sprint 4.1 — Transactions (historical handoff)
Only4.1 explicitly authorized. Fixed10Waves/26Sprints. SOURCE IMPLEMENTED safe subset /
acceptance PARTIAL: paginated owned list/detail, Jalali grouping, server account/category/type/date
filters, reset/page guards, Home/detail/account navigation, confirmed description-only Zod edit.
Audit: `NOVA_TRANSACTIONS_CONTRACT_AUDIT.md`; exact ledger/evidence in master board §19.
Search/status/amount filters, receipt/reference/status/manual origin/cancel/reverse unavailable.
POST create exists but non-atomic record/balance writes and unchecked category owner make it unsafe;
PATCH amount and DELETE do not reconcile balances. No financial-write form exposed. No backend fix
or full financial management completion claimed. Date edits also withheld. Category read used only
for transaction selection/privacy, not category management or Sprint4.2.
15 transaction tests,12 Accounts/Cards,27 Home pass; Wave0(35 baseline routes), typecheck, lint
(0errors/35warnings), diff check exit0. Six browser cases discovered only; two attempted viewport
cases failed before interaction (missing Edge).5route shells200/bundle compile only; real API/auth,
PATCH/two-user isolation, RTL/large-font/overflow/screenshots/native runtime unverified.
Read requests suppress late session/filter/page delivery; no client totals/currency conversion.
Metadata writes confirm and lock duplicates/uncertain failure; timeout does not abort server write.
Server validation, category ownership and financial atomicity gaps remain documented limitations.
No backend/schema/dependency changes.2.1 BLOCKED/DEFERRED;3.0/3.1/4.0 runtime/visual pending.
Implementation `341dfa4b492c68ba7f6d48a19c11ba10f37e1147` pushed; PR #9 confirmed MERGED
as `eec22c13d4c151ca4e46877288d6b8b61e08f962`. Publication is not runtime acceptance.
Sprint4.2 NOT_STARTED; no automatic readiness/authorization.


## Sprint4.2 — Categories & Cash Flow (historical handoff)
Explicitly authorized4.2 only; fixed10Waves/26Sprints. PARTIAL, not full numerical Cash Flow
production completion. Categories owned list/bilingual names/allowlisted icons/income-expense
filter/unknown types/selection-on-return source implemented. No search/tags/category writes.
Cash Flow: Jalali Saturday-week/month/previous-month/three-month/custom ranges; Tehran bounds,
URL-backed applied range, real server transaction count and same-period category/type transaction
navigation; skeleton/loading/error/retry/empty/partial/unavailable states. No report money fetched.
Audit `NOVA_CATEGORIES_CASH_FLOW_CONTRACT_AUDIT.md` documents currency-mixed aggregates, UTC
buckets and ignored date queries in income-expense; numerical overview/net/chart/weighted categories/
financial comparison BLOCKED. Required future backend contract correction documented, NOT implemented.
No client monetary sums, FX, null->zero, fabricated chart or bank settlement/provider claims.
15 new category/cash-flow +15transaction+12accounts/cards+27Home tests PASS; Wave0(35routes),
typecheck/lint(0errors35warnings)/diff-check exit0. Browser6cases discovered;2launches fail before
interaction (missing Edge); no download retried/screenshots/runtime/visual/cross-user proof.4fresh
route-shell200/bundle compile only. Native/back/English+Persian visual/large-font checks remain pending.
Exact files/commands/limitations/publication in master board§20. No backend/schema/dependency changes;
no Prisma/DB direct access. Wave2.1 BLOCKED/DEFERRED;3.0/3.1/4.0/4.1 acceptance gates unchanged.
Implementation `fb53ef4d32fdcee37cbde99b05d6dffa7bd09f67` pushed; PR #11 confirmed MERGED
as `a010d0889ae9d2fbd73860868e81c6a47336e841`. Publication does not close numerical/runtime gates.
Next planned4.3 Reports & Bank Connections requires explicit authorization;
NOT_STARTED and not automatically ready; numerical4.2 blocker remains open.


## Sprint4.3 — Reports & Bank Connections (current handoff)
Only4.3 authorized. New branch arena/e10973e3-nova-bank from7a6e5e2, initially clean.
PARTIAL: currency-safe GET /reports/financial with strict Zod query, Jalali/Tehran period/buckets,
income/expense/net, category breakdown with owned-only metadata, equal-duration comparison,
server-scaled chart and explicit null/empty/partial semantics. Legacy unsafe monetary reports410,
including old AI report tools (no AI expansion); canonical Reports and legacy analytics use new UI.
Bank reference catalogue only: no provider/OAuth/consent/token/sync/revoke/audit contract. No fake
connection buttons or credentials. No DB/schema/dependency changes; existing index reused.
Audit NOVA_REPORTS_BANK_CONNECTIONS_CONTRACT_AUDIT.md; exact ledger/evidence/master board§21.
13targeted API tests pass;6new mobile+15categories+15transactions+12accounts+27Home pass;
Wave0 final exit0 (route export fixed);mobile typecheck/lint exit0(33warnings);API lint exit0(414warnings).
Full API suite exit1:31suites fail missing generated Prisma,6pass/39tests. API typecheck exit2;
Prisma generate exit1(TLS engine download), no repeated download. No schema change, no migration.
Browser2cases discovered;both attempted launches missing Edge exit1 before interaction.
No screenshot/runtime/visual/two-user/DB acceptance. Dependencies installed frozen ignore-scripts,
no version changes. Implementation `c5967117c891e79891e66d5fea83af763ec61883` pushed on current branch;PR13
confirmed MERGED as `3f72ba4a8b13b9468b5d7eefefc482f0f276bce8`. Publication is not acceptance.
Fixed10Waves/26Sprints;Wave2.1BLOCKED/DEFERRED;
3.0/3.1/4.0/4.1runtime pending;4.2fallback not declared numerically complete. No future sprint started.
