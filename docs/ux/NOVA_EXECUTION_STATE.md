# Nova Bank Execution State

**This file is reconciled.** The authoritative execution board is:

- `docs/NOVA_MASTER_EXECUTION_BOARD.md`

## Current reconciled state (2026-12-14)

- Branch: `arena/556e13bc-nova-bank`
- Baseline for Sprint 3.0: `57e5623` (same branch fast-forwarded after verifying preserved files match published tip)
- Fixed roadmap: Waves 0–9 (no new waves/sprints)
- Wave 0: DONE (prior verification report: `docs/ux/NOVA_WAVE_0_VERIFICATION.md`)
- Wave 1: PARTIAL (source present; no dedicated verification report)
- Sprint 2.1: BLOCKED / DEFERRED — browser runtime unavailable; API/auth prerequisites unresolved.
- Wave 2: PARTIAL / acceptance BLOCKED (mobile automated checks pass; mandatory interactive journeys unverified). Not DONE; user separately authorized only Sprint 3.0.
- Sprint 3.0: SOURCE IMPLEMENTED; automated checks PASS; acceptance PARTIAL (runtime/visual/user acceptance unverified).
- Sprint 3.1: NOT_STARTED, not automatically authorized.
- Waves 4–9: NOT_STARTED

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
