# Sprint 4.0 — Accounts & Cards contract audit

Baseline `8f05375b39f58d3046fb5614fcba520a90194118`, clean worktree on `arena/556e13bc-nova-bank`. Audit performed before UI implementation. VERIFIED below means source-confirmed implementation/contract/ownership, not live API acceptance. Fixed roadmap: 10 Waves / 26 Sprints.

## Common security and validation

AccountsController and CardsController use JwtAuthGuard for every operation; JwtStrategy checks signed token expiry and derives req.user.id from sub. Read/update/delete services scope initial record lookup by id AND userId. Lists filter userId + isActive=true, createdAt descending, no pagination/filter for archived records. Detail may return inactive records. Mobile never treats route IDs as ownership evidence; validates UUID and exact response owner/id.

DTOs define both exported Zod schemas and class-validator decorators. main.ts does NOT install a global ValidationPipe or bind those Zod schemas; server-side request validation is therefore PARTIAL, not promised. Mobile uses strict allowlisted payloads and explicit field validation; this does not fix untrusted direct backend clients. No backend/schema changes in this sprint.

| Operation | Classification | Method / DTO / response | Ownership, validation, errors / UI decision |
|---|---|---|---|
| Account list | VERIFIED | GET /accounts, no params; Account[] with optional bank {id,code,name,nameEn} | userId + isActive filter; return ledger balance Int/currency/type/isActive/dates; UI validates owner and renders loading/error/retry/empty |
| Account detail | VERIFIED | GET /accounts/:id; Account + same bank metadata | findFirst {id,userId}; 404 if missing/foreign; archived records allowed; mask accountNumber immediately, omit raw number from view state; no internal UUID display |
| Create account | VERIFIED service / PARTIAL backend validation | POST /accounts; name(1..100), type BANK/CASH/WALLET/CREDIT, currency IRT/USD/EUR, optional initialBalance nonnegative Int, accountNumber, bankId | userId from JWT; optional bankId existence checked (404). UI supports name/type/currency and explicitly entered initial ledger balance (0..2147483647). No account-number/bank-association input or invented provider. Confirmation before create, no auto retry (not idempotent) |
| Edit account | VERIFIED safe name subset / PARTIAL broader contract | PATCH /accounts/:id; name?,accountNumber?,bankId?,isActive?; updated record | owner lookup then update; bankId existence/format not explicitly rechecked, cannot clear fields safely from DTO semantics. UI edits name only, no direct balance/type/currency change, no bank reassignment or identifier editing |
| Archive account | VERIFIED local record action | DELETE /accounts/:id -> {success:true} | owner lookup, isActive=false; NOT hard deletion or closure at bank. Does NOT cascade archive cards; UI warns about independent linked cards, explicit destructive confirmation, refresh lists on return/focus |
| Reactivate account | PARTIAL | PATCH isActive:true exists | no archived-list contract; not exposed in this sprint, no claim of restoring bank connection |
| Account association/bank metadata | VERIFIED read / PARTIAL management | optional included bank name; cards have accountId; no account.cards relation in GET account | associated cards derived by filtering separately fetched owned active card records. Only active cards discoverable. Provider metadata readonly; no logos or connection claim |
| Card list/detail | VERIFIED | GET /cards -> Card[]; GET /cards/:id -> Card; includes linked account {id,name,type,balance,currency} | lists owner+active; detail {id,userId}, 404 if foreign/missing. Narrow sanitized view uses only last4/name/cardType/isActive/accountId/dates; no unverified nested account financial data reused |
| Create card record | VERIFIED service / PARTIAL backend validation | POST /cards; accountId UUID, name(1..100), last4 exactly 4 ASCII digits, cardType DEBIT/CREDIT/PREPAID; created card | service requires own account (404), active account (403). UI selects only fetched owned active accounts and revalidates selection; no arbitrary typed account UUID. Confirmation required. This registers metadata, does not issue a bank card |
| Edit card record | VERIFIED safe metadata subset / PARTIAL validation | PATCH /cards/:id; name?,last4?,cardType?,isActive? -> record | owner lookup; UI supports validated name/last4/cardType only, no association reassignment; confirmation required |
| Archive card record | VERIFIED local record action | DELETE /cards/:id -> {success:true} | owner lookup then isActive=false; confirmation required. NOT bank-card blocking/cancellation; false active flag described only as archived in Nova |
| Reactivate metadata | PARTIAL | PATCH isActive:true exists | not equivalent to unblocking; no archived list workflow. Not exposed |
| Block/unblock bank card | UNAVAILABLE | no verified endpoint/provider contract | explicit unavailable UI; no simulated banking success |
| Cardholder, expiration, PAN/CVV/PIN | UNAVAILABLE | schema has only name (record label), last4, cardType, accountId, flags/dates; no holder/expiry/secret fields | never invent holder/expiry. Only four final digits accepted; never request/store full PAN/CVV/PIN. Invalid last4 displays unavailable, not an invented mask suffix |

Account balance is the internal ledger Int in currency IRT (Toman), USD or EUR; not available-to-withdraw bank funds. No conversion or cross-currency sum. Missing values never become zero. Existing narrow Home financial formatters supply Persian digits and explicit currency, Jalali/Tehran dates.

## Mutation and runtime boundaries

- Every mutation uses existing authenticated transport. Prevent concurrent/duplicate submits synchronously; explicit confirmation; no optimistic success, retry loop or invented idempotency header.
- Validate sanitized returned owner/id or archive success:true before navigation/success. Clear stale request delivery on session/route changes; no logging raw backend errors or identifiers.
- Ambiguous network/server failures may mean mutation reached the server: show an explicit uncertainty message, require checking refreshed list instead of automatically retrying non-idempotent create.
- Lists/detail and Home refresh on focus; current detail reloaded after successful edit, archived item returns to list. Existing Home profile hook is not duplicated.
- No new primary tabs or redirect changes. Canonical existing list files retained; nested detail/new routes added without duplicate index files. Stack PageHeader back uses history or safe list/Money fallback.
- Live auth/ownership isolation, real writes, browser interactions and 390x844/430x932 visual acceptance remain unverified until executed in a configured local environment. No backend security fix is claimed from mobile validation.
