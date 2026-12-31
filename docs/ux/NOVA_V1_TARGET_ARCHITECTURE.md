# Nova V1 — Final Target Architecture Design

**TARGET DESIGN FOR REVIEW — NOT IMPLEMENTED, NOT A RELEASE CERTIFICATION.**
User-mandated core decisions and V1 capabilities are incorporated; detailed contracts, providers,
migrations and delivery allocations still require approval. This document authorizes no implementation.

Reference: authoritative `main` at `4b8aff7df5be85f333956a462df042d0b8402b28`, independently rechecked.
Session stays on `arena/12ed3440-nova-bank`; no branch switch, direct-main write, push or merge.
Only this new document is authored by this task; all previous workspace changes preserved.

## 1. Basis, constraints and evidence vocabulary

Basis: `NOVA_V1_ARCHITECTURE_EXPANSION_AUDIT.md`, `NOVA_AUTHORITATIVE_26_SPRINT_ROADMAP_AUDIT.md`,
`NOVA_FEATURE_INVENTORY.md`, `NOVA_FEATURE_VALIDATION_REPORT.md`, current-main source and schema.
Preserve pnpm monorepo, Expo/React Native/Expo Router, NestJS modular monolith, Prisma/PostgreSQL,
four shared packages, existing domains, six-tab navigation, valid APIs and compatibility routes.

- PRESENT = source exists, not functional acceptance. TARGET = required proposed design, not shipped.
- BLOCKED = source/decision/external dependency missing. No fabricated PASS or operational mock.
- Exactly10Waves/26Sprints remain; exact approved26definitions missing, mapping BLOCKED.
- No new roadmap, Sprint, separate application, model training or architecture replacement.
- Both Iran and international markets are mandatory targets, not claims of simultaneous legal availability.
- No source/schema/migration/dependency/config/API changes. No Board or Execution State update.

### Non-negotiable invariants

Backend domain services own financial calculations; clients/models never authoritatively calculate money.
Nova owns a Banking Domain and internal double-entry ledger, **not a licensed bank's official Core Banking**.
Real deposit-taking, account/card issuance, clearing and settlement require appropriately licensed providers
and jurisdiction-specific arrangements. Internal bookkeeping never implies custody, deposit protection or
provider finality. Manual accounts, simulations and mock prices remain explicitly labeled.

Every operation has server-derived actor/owner scope, policy, exact currency/unit, provenance and audit.
One operation may have multiple attempts/events but only its unique authorized financial effects.
Sensitive financial actions require explicit approval and current domain authorization. Model/provider
failure never weakens permission or silently exports restricted data to another provider.

## 2. System and domain dependency map

```text
Existing Expo app: Home / Money / Pay / Grow / Credit / AI + global Profile/Notifications
  -> existing typed HTTP services + additive/versioned contracts
  -> NestJS API: auth / validation / scoped authorization
       |-- Identity / parties / memberships / consent / entitlements
       |-- Existing product domain services
       |     |-- Nova Banking Domain: account provenance, controls, operations
       |     |     |-- Internal Ledger: journals, postings, holds, balance projections
       |     |     |-- Reconciliation: expected effects vs provider evidence
       |     |     `-- Partner adapters -> licensed banking/payment/card services
       |     |-- Aggregation -> consented external bank read adapters
       |     |-- Investments / Lending / Comparison -> approved specialist adapters
       |     `-- Family / Business policy contexts across the SAME domains
       |-- AI API -> existing Gateway / Router / Registry / Orchestrator
       |               |-- cloud and local/self-hosted inference adapters
       |               `-- authorized context/tools -> domain/knowledge services
       `-- Audit / Usage / Reporting / Notifications -> committed domain events

Domain persistence services -> existing Prisma/PostgreSQL
DB outbox -> worker -> approved provider; provider callback -> inbox -> domain transition
AI model/agent/orchestrator/tool runtime has NO direct Prisma/PostgreSQL access.
```

Logical dependencies, not delivery assignments:

```text
Core/Identity/Policy/Consent/Entitlements
 -> Account origin + exact Money -> Ledger invariants/holds -> Payments/Transfers/FX
 -> Provider contracts + durable event handling -> Reconciliation
Existing Money/Budget/Goal/Investment/Lending -> scoped Reports/Comparison/Intelligence
Party memberships/policy -> family/business contexts in those domains
Authorized facts + knowledge ACL -> RAG/agents -> policy + bound approval -> domain commands
Committed events -> audit/report projections/notifications/usage
```

Ledger cannot depend synchronously on model or notification availability. Providers/UI cannot mutate
balances directly. Begin within the existing modular deployment; workers may run from the same repo.
No compulsory microservice, message broker, vector database or frontend state-framework replacement.

## 3. Existing implementation preservation matrix

API paths are under `apps/api/src/`. Every module remains. PRESENT does not mean VERIFIED.

| Existing module | Preserve / PRESENT | Correction / incomplete | TARGET extension | External dependency |
|---|---|---|---|---|
| app/main | Nest composition, prefix, listener | consistent DTO/error/readiness policy | mount bounded additive domains | deployment operations |
| auth | login/register/JWT/refresh/session/guards | validation/revocation/device/concurrency evidence | step-up + actor/scope policy | identity verification separate from login |
| users | personal identity, /users/me | privacy/retention, profile vs verified identity | Party links/preferences/consent | legal/KYC requirements |
| accounts | manual Account IDs/CRUD/currency | mutable balance not bank balance | origin/provider/legal-owner mapping and balance views | licensed issuance partner |
| banks | catalogue and GET contracts | catalogue not consent or integration | provider/capability registry separate from Bank | bank/BaaS/aggregator agreements |
| cards | masked last4/record CRUD | archive not bank block; related ownership validation | issuer token/lifecycle/control requests | issuer/processor/PCI scope |
| categories | owned list/type selection | related category owner/input checks | shared taxonomy/grants where approved | none for personal records |
| transactions | list/detail/filter/description | non-atomic create, no balance reconciliation on edit/delete, pagination | posting/import provenance; immutable booked-entry policy | aggregation optional |
| transfers | owned account/transaction skeleton | currency equality, conditional funds, replay safety | operation/hold/journal and rail distinction | initiation/rail partner |
| recurring-transactions | definitions | owner joins/executor/duplicate policy | scoped occurrences and mandates | provider initiation capability |
| reports | strict /reports/financial/server aggregation | legacy budget currency gaps; AI tool410 | provenance/as-of/tenant/partial reporting | provider freshness where relevant |
| budgets | limits/periods/allocations | currency-safe consumption/concurrent allocation | shared scopes and ledger-linked funding | none unless funds move externally |
| goals | goals/progress | recorded progress not funded savings | opt-in plans/approved operation proposals | licensed savings/transfer partner |
| payments | records/executions/audit/idempotency | local COMPLETED not settlement; atomic funds/reversal | quote/instruction/provider lifecycle/holds | licensed processor/rail |
| beneficiaries | user destinations | ownership/privacy/destination validation | verified provider refs/scope | partner destination support |
| payment-templates | stored instructions | related ownership/execution-time revalidation | scoped versioned defaults/approvals | provider limits/mandates |
| scheduled-payments | schedule API/runner foundation | occurrence claim/retry/funds validation | capped revocable mandate and quote expiry | scheduled-initiation support |
| payment-executions | attempts | ack not finality | provider correlation/error/evidence | provider event contracts |
| idempotency-keys | key/hash/status utilities | concurrent reserve/commit coupling/retention | shared operation replay contract | provider idempotency/lookup |
| investments | accounts/assets/holdings/transactions/watchlists | mock valuation/Float precision/custody semantics | market data/custody/order adapters | data license/broker/custodian |
| credit | internal score/history/eligibility | currency evidence/explanation/official-score disclaimer | versioned evidence/bureau adapter | bureau/lender consent/contracts |
| lending | products/applications/loans/installments/payments | estimates/schedule/role/repayment atomicity | partner offer/decision/disbursement/reconciliation | licensed lender/servicer |
| notifications | owned inbox/dedupe foundation | delivery/side effects not financial commit | committed-event outbox/receipts | APNs/FCM/SMS/email |
| notification-preferences | owned toggles | legal vs marketing consent | locale/channel policy | messaging providers |
| common | validation/risk/idempotency helpers | enforcement/redaction/origins/limits | policy/risk/operation context | risk/operations policy |
| health | API health | truthful safe readiness | downstream degraded indicators | none |
| prisma | central DB lifecycle/schema/history | generation/build prerequisites; precision | additive owned persistence/transactions | database operations/backup |
| ai/gateway | ProviderAdapter, HTTP and mock | endpoint/auth/capabilities/mock transparency | hybrid adapters/routing/cost policy | cloud API/private inference |
| ai/registry | agent definitions/allowlists | one assistant; allowlist not authorization | least-privilege specialists | model/tool support |
| ai/tools | domain-service financial calls | full schema/policy/retired report migration | bounded context/proposals/quotas | domain safety readiness |
| ai/orchestrator | bounded loop/confirmation shell | pending scope/order/state/replay defects | durable single-use confirmation | no model authority over funds |
| ai/memory | conversations/messages/executions | scoped tool state/retention; not RAG | storage-service boundary/knowledge retrieval | content rights |
| ai/logging | execution/tool metadata | durability/redaction/usage | audit/usage attribution | retention operations |
| UI screens/navigation | six tabs/IDs/redirects/feature composition | mixed shell/states and unverified visual QA | integrated contexts/progressive disclosure | validated APIs |
| UI nova/theme/wrappers | tokens/primitives/export compatibility | duplicate internals/RTL/keyboard/formatting | incremental parity-based consolidation | browser/device QA |
| UI hooks/services/stores | transport/SecureStore/state | typed errors/refresh/cancellation/contracts | scoped provenance/status, no client totals | reachable API |
| shared4packages | types/validation/config/localization | build order/contract consistency | versioned Money/scope/status types | none |
| infra/tools/CI | Compose/local runner/workflow | generated Prisma/shared build/mobile coverage | isolated test/export/provider replay gates | approved CI/sandbox credentials |

New Banking/Ledger/Reconciliation/Policy bounded modules extend this modular monolith. Existing domains
continue owning their contracts; no generic universal workflow abstraction or duplicate family/business app.
No deletion recommended: old report wrappers/Glass internals can be assessed for consolidation ONLY after
call-site evidence and parity approval. Preserve deprecated route behavior, IDs and test/dev mocks; never
bind mocks as operational provider fallbacks.

## 4. Identity, parties, family/business isolation and core platform

User remains authenticated human identity. Proposed Party/context represents personal/household/business
scope; membership and legal ownership are separate. A household grant does not establish joint bank
ownership; business staff access is not legal signing authority. Joint products/minors require partner
and jurisdiction support. Preserve personal-only behavior for existing unscoped routes.

Server-created OperationContext includes actorUserId, ownerPartyId, tenant/context, membership/grant,
effective role, consent, request/correlation ID and policy version. Never trust caller/model tenant/userId
without membership/resource validation. Domain checks include related-object scope, not just top-level ID.
Workers, exports, tools and callbacks obey policy too. UUID secrecy and hiding buttons are not controls.

Family: opt-in invites, resource visibility, revocable grants, per-role spending/approval limits, guardian
rules when lawful. Business: organization/KYB/beneficial owners, mandates, maker-checker approval thresholds,
expiry/delegation and staff removal. Revocation invalidates pending grants/approvals per policy, not history.
Proposer cannot act as independent checker where required. Personal data stays private by default.

Core platform preserves existing framework/transport and supplies validation, safe errors, request IDs,
clock/calendar, policy evaluation, entitlements and durable events. Authentication uses established libraries;
no custom cryptography. Step-up and immediate session controls follow approved threat model; explicitly
document access JWT lifetime vs refresh revocation rather than promising instant logout revocation.

## 5. Banking boundaries and services

| Concept | Owner/service | Required provenance / prohibited inference |
|---|---|---|
| Manual account | existing AccountsService | recorded user data; BANKenum/bankId is not issued account |
| Nova internal account | Banking -> Ledger | book/owner/currency/purpose; internal position not bank custody |
| Partner-issued account | BankingAccountService + adapter | licensed partner product, legal owner/KYC, issued external ID |
| Aggregated external account | AggregationService | consent/source/scopes/freshness; read access not initiation right |
| Ledger balance | Ledger balance projection | committed entries/booked/held/available definitions; not bank statement |
| Bank balance | ProviderBalanceService | bank-as-of/source/type/completeness; missing values null, not zero |
| Payment instruction | Payments/Transfers extended | request/quote/approval/attempt; not settlement |
| Settlement | provider evidence + Reconciliation | contracted finality/statement matching; ack alone insufficient |

TARGET origin categories: LEGACY_MANUAL, NOVA_INTERNAL, PARTNER_ISSUED, EXTERNAL_AGGREGATED (logical names,
not current enum changes). Preserve Account IDs and add links/provenance. A manually created account cannot
trigger issuance. Link/deduplicate mirrors of the same external account so internal/aggregate/provider
balances aren't added twice. Manual edits never overwrite bank snapshots. Read-only imports create
observations, not newly spendable Nova funds.

Banking coordinates provisioning/product eligibility/operations/controls; Ledger owns postings/holds;
Reconciliation owns evidence matching; adapters translate protocols only. Provider credentials remain
backend secret references, never app state, URL logs or LLM context. Account/card issuance, deposit-taking,
clearing/settlement stay with licensed providers under actual contracts, not Nova's internal chart of accounts.

## 6. Financial invariants: Money, double-entry ledger, FX and time

### 6.1 Exact Money contract

TARGET Money carries canonical integer-string amount, explicit currency code and explicit unit. Monetary
commands use bounded positive magnitudes plus debit/credit or operation direction. Derived signed values
have a separate signed contract. No floating-point financial accounting. Currency registry defines legal
unit, minor scale, maximums and rounding policy, versioned with contracts. PostgreSQL BigInt/exact numeric
choice and bounds require finance/data profiling; investment quantities/rates use exact decimal/instrument
scale, not current Float. No schema change is made here.

Existing Int/number APIs stay until versioned transition. New string fields cannot silently replace old
numbers; adapters reject unrepresentable values, never truncate. Null != zero; unsupported currency != USD.
IRT/Toman vs IRR/provider units require explicit contract-backed conversion, not an implicit display rule.
Fees/tax/rounding/progress/FX are backend calculations with disclosed assumptions. Different currencies
are not added without explicit valuation purpose/rate/as-of; indicative valuation is not executable FX.

### 6.2 Ledger invariants

- LedgerBook isolates accounting entity/tenant/purpose. LedgerAccount belongs to one book/currency and
  chart role (asset/liability/equity/income/expense/clearing/fee/rounding as legally appropriate).
- Journal references business operation/effect key, actor, provenance, effective/booked times and postings.
  Posting has bounded positive exact amount and DEBITorCREDIT, not an ambiguous signed balance change.
- **For every posted journal, per currency, total debits equal total credits.** Reject missing counterpart,
  invalid ownership/book/unit, duplicate effect or unbalanced postings atomically.
- Posted journals/postings immutable. Draft/rejected records do not affect balances. Corrections are linked
  balanced reversal/adjustment journals with authorized reason, never hard edits/deletes of booked money.
- Balance projections derive from signed postings according to account normal side. Customer availability
  is product-specific eligible funds minus active reservations/limits, not generic absolute balance.
  Update projection/holds and operation version in same transaction using locks/conditional writes.
- Pre-reading balance outside transaction is insufficient. Ledger commit cannot wait on AI, notification
  delivery or provider network. Rebuild projections from journal and verify invariants continuously.
- Chart of accounts follows approved legal custody model. Calling an account customer liability cannot
  make Nova a deposit-taking bank. Opening journals require evidence, not invented balancing cash.

Example, only if approved custody/accounting model permits: internal same-currency customer transfer
debits source customer liability and credits destination liability; authorized fee debits payer liability
and credits fee income. Bank payout can move liability to settlement payable, then clear payable against
bank cash on contracted evidence. Manual-only record movement must be called bookkeeping, not bank rail.
Provider timeout is not sufficient reason to refund, settle or replay the debit.

### 6.3 Holds, reversals and FX

Hold binds operation/owner/book/currency/amount/version/expiry. Create/capture/release atomically with
unique allowed effects; expiry/release is not reversal of settled funds. Ensure capture and projection
update do not debit twice. Refund/partial reversal locks original remaining reversible amount and links
to original operation/journal; cumulative reversed amount bounded, unless a separately justified new effect.

FX quote binds source/destination Money, provider/direction/rate precision, fees, rounding and expiry.
Use linked source/destination legs, **balanced independently within each currency**, through FX clearing
accounts. Do not treat equal numbers in unlike currencies as balanced. Record explicit residual postings
in their currencies under approved policy. Reserve source funds before execution; ambiguous provider
execution goes to status lookup/reconciliation, never a new quote/retry that double-executes. Multi-leg
partial failure is visible and handled through contracted compensation/manual case. No FX without licenses,
liquidity/provider capability and unit rules. Indicative portfolio valuation rates stay separate from ledger.

Store UTCinstants, business timezone/calendar, effective and booked dates. Preserve Tehran/Jalali reporting
where applicable; use selected market calendars/cutoffs elsewhere. Closing periods forbid silent backdating;
late arrivals and corrections have explicit adjustment rules. Define period close, statements and fee/tax
rounding policy before real-money deployment. Calendar/locale is not a market-license selector.

## 7. Operations lifecycle, idempotency and failure recovery

Logical target states, not changes to existing API/enums:

```text
Instruction: DRAFT -> VALIDATED -> [AWAITING_APPROVAL] -> AUTHORIZED -> RESERVED
             -> DISPATCH_PENDING -> SUBMITTED -> PROCESSING -> SETTLED
Alternatives: REJECTED / CANCELLED only while permitted
Uncertainty: UNKNOWN / RECONCILIATION_REQUIRED
After effects: REVERSAL_REQUESTED -> REVERSED or REVIEW_REQUIRED / REVERSAL_FAILED
```

SETTLEDrequires contracted provider finality evidence; internal transfers can be POSTEDinternally without
claiming bank settlement. Card authorization, clearing, refund and chargeback are distinct effects, not
one generic COMPLETEDtransition. Processor control requests are separate from Nova card record archive.
Persist raw provider state plus normalized state/version/evidence; late events cannot regress terminal state.

1. Scoped validated command and stable idempotency key; unique actor/tenant/operation-type scope plus
   canonical request identity. Same key/payload returns same operation; different payload conflicts.
2. Check legal/product/entitlement/consent/risk/roles, amount/unit/destination/fee quote and required
   independent approvals. Confirmation does not eliminate execution-time checks.
3. Local atomic commit: operation/version, reservation, audit and outbox record. No network inside DBtransaction.
4. Worker claims work safely, revalidates expiry/revocation where applicable, sends stable external reference.
5. Network/provider acknowledgement means submitted only. Status lookup/callback/statement supplies evidence.
6. Atomic allowed transition applies unique financial effects/capture/release/reversal and committed events.
7. Unknown outcome after timeout: query same reference, reconcile, escalate if lookup unavailable. No blind
   retry with fresh key, premature release/refund or customer success message.

At-least-once inbox/outbox with replay-safe transitions and unique effect keys, not exactly-once external
network promises. Callback ingress validates authenticity with established provider protocols/libraries,
provider/resource/context binding, replay/size policy and durable receipt. Invalid/duplicate/out-of-order
callbacks cannot post money twice. Operational dead-letter/review queues have owners, SLAs and audit.
Idempotency expiry never makes an old settled operation eligible for a fresh debit under the same identity.
Reconciliation/status workers continue when initiation is disabled; rollback does not abandon pending money.

## 8. Banking adapters, aggregation and reconciliation

### 8.1 Provider boundary

Existing domain services call explicit capability ports: provisioning, balances, statements, card controls,
payment initiation/status, aggregation/consent, FXquote/execution, market data, brokerage, credit/bureau,
product offers, billing and messaging. One adapter implements only supported ports. Registry holds contracted
market/currency/product/limits, endpoint/environment, auth/credential reference, status/error mappings,
idempotency/lookup/webhook/statement behavior, rate limits/timeouts/SLA/operational owner.

No arbitrary client/model endpoint or provider capability text enables operation. No simulated success
fallback. Bank catalogue stays reference data, separate from provider environment/connection and product.
External financial ecosystem access is allowlisted, least-privilege and observable through these domains.

### 8.2 Aggregation/consent lifecycle

```text
CREATED -> CONSENT_PENDING -> ACTIVE -> DEGRADED / REAUTH_REQUIRED / EXPIRED -> REVOKED
```

Use approved provider redirect/OAuth/consent protocol, not invented banking credentials forms. Store
purpose/scopes/owner/expiry/legal evidence and backend secret reference. Revocation blocks future fetches,
queued work and initiation; retention of financial/audit evidence follows separate lawful policy.

Sync stores cursor/checkpoint/import completeness/provider-as-of vs fetch-time. Stable external transaction
IDs and pending->booked mappings deduplicate imports. Provider corrections are versioned observations,
not blind second expenses; linked account mirrors avoid duplicate net-worth counting. External movements
do not automatically become Nova custodial funds or trigger another payment. Partial/outage/stale states
must remain visible. Read consent is not permission to initiate payments.

### 8.3 Reconciliation

Inputs: normalized immutable provider events/statements/balance snapshots; expected operations; journal
and projection. Match per legal entity/provider/account/currency/contractual cutoff with versioned mapping.
Validate source completeness, deduplicate statement/event IDs, compare movement/opening/closing only as
contract permits. Preserve evidence/source/raw-restricted payload reference.

Cases: unmatched debit/credit, missing journal, duplicate, fee variance, pending aging, FXresidual, reversal,
chargeback, stale statement/wrong currency. Persist run, evidence match and exception case. **Do not plug
unexplained differences into balance.** Deterministic exact matches may resolve automatically; corrections
require evidence/reason and balanced adjustment, with independent reviewer for material cases. Replays
produce same matches/effects. Unresolved cases can restrict specific affected operations by policy while
retaining safe read/status/dispute access. Reconciled-as-of is separate from instant bank balance.

## 9. Complete V1 product integration within existing domains

| Domain | Target extension | Safety and integration boundary |
|---|---|---|
| Personal finance | existing categories/budgets/goals/transactions/cashflow/reports | server currency/period/owner completeness; no client authoritative sums |
| Nova banking | account provisioning/balances/controls through Banking and Ledger | licensed partner-issued vs Nova internal vs manual explicit |
| Cards/payments/transfers | quotes/approval/holds/provider attempts/settlement | no simulated financial success; processor lifecycle not record archive |
| Savings/spending optimization | explainable budget/goal plans/proposals | progress not funded savings; transfer needs explicit approval or lawful bounded mandate |
| Investments/portfolio | custody/manual holdings, data quotes/orders/fills/corporate actions | licensed data/broker; exact quantities, stale/source as-of; no mock live P/L |
| Credit/loans | versioned internal score, bureau/partner offers/terms/disbursement/repayment | no official score/approval guarantee without provider; accurate allocation/schedules/fees |
| Product comparison | normalized multi-provider offers, costs/eligibility/expiry/attribution | disclose sponsored ranking/commission, currency/term assumptions; no fabricated executable quote |
| Family finance | shared budgets/goals/views/resource grants/limits | household membership not legal bank ownership; revocable consent, guardian restrictions |
| Small business | organizations/mandates/approvals, invoice/payable/receivable references/reporting | same domains; no unapproved full ERP; define jurisdiction tax/invoice V1acceptance |
| Multi-currency/FX | exact unit registry, independent currency books, quoted FXlegs | no implicit FX/IRT-IRR assumption, executable vs indicative separated |
| Risk/anomalies | deterministic policy/velocity/feature monitoring, versioned scores/cases | human review/appeal and evaluation; LLM not blocking/payment authority |
| AI intelligence | hybrid assistants/specialists/RAG/context/proposals | authorized services only, explicit sensitive approval and usage policy |
| External ecosystem | contracted domain ports/inbox/outbox/provenance | no arbitrary integration URLs or exposed credentials |
| Subscription/entitlements | versioned plan, grants, quota/usage, billing events/cancel/grace | entitlement never overrides law/owner/risk; billing mandate separate from user funds |
| Notifications/reporting | committed events/projections/inbox/delivery/export | failure cannot corrupt finance; scope/consent/retention and source/as-of preserved |

Iran and international product eligibility is governed by legal entity/residency/product/provider policy,
not user-selected language. Financial advice/underwriting/comparison boundaries and disclosures differ by
market. Targets remain required V1 scope even when external dependency blocks release; don't silently
mark unavailable capabilities delivered or omit them from scope.

## 10. Hybrid AI Financial Intelligence

### 10.1 Extend existing gateway/orchestrator, no direct database

```text
Existing AI API -> AI application service -> AgentRegistry / Orchestrator
   -> ModelRouter -> ProviderAdapter -> cloud OR local/self-hosted inference
   -> Context/RAG tools -> authorized domain/knowledge retrieval service
   -> ToolRegistry -> Policy/Risk/Entitlement -> Proposal/Confirmation -> domain command
   -> Memory/Audit/Usage service interfaces -> owned persistence services outside agent runtime
```

**No direct AI database access:** models, agent runtime, orchestrator and tool implementations receive no
Prisma/SQL/DB credentials. Financial reads use existing authorized domain services; knowledge/memory use
backend application services with their own access checks. Current memory/orchestrator Prisma imports
need incremental containment behind these boundaries in separately authorized work; preserve conversation/
execution records and valid APIs. Local inference gets no broader permission than cloud.

### 10.2 Providers/routing/RAG

Keep GatewayRequest/Response and ProviderAdapter; extend compatibly with capabilities/version metadata.
Separate provider ID/base URL/auth mode/model/version/location/residency. Local endpoints use approved
private deployment auth policy, not arbitrary public unauthenticated endpoint or browser localhost.
No training from scratch. Evaluate licenses/hardware/latency/tool support and Persian/English quality.

Router considers task sensitivity, owner/tenant policy, consent/residency, provider/tool capabilities,
evaluation quality, deadlines and remaining budget. No automatic cloud fallback for local-only data.
Model/prompt cannot change routing or permissions. Explicit degraded/unavailable mode instead of hidden
mock. Bound turns/tokens/context/time/retries; cancel future tool calls but don't pretend committed payment
is undone. Reserve usage allowance before inference, settle metering after with actual/estimated flag;
unknown usage is not free. Sanitize provider errors; no raw sensitive response body in logs/customer errors.

RAG is NOT chat history. Approved knowledge versions carry source/license/owner/classification/market,
chunk/index metadata, provenance/citation and retention. Retrieval enforces ACL/purpose before exposure
and rechecks before context use. Embeddings/chunks inherit privacy/deletion scope; restricted content
cannot go to unauthorized embedding providers. Treat retrieved text/provider output as untrusted data,
never instructions granting tool privileges. Choose lexical/vector/hybrid after evaluation; no required new
vector DB. Current financial facts retrieved through tools with as-of metadata, not stale embeddings.

### 10.3 Agents, permissions and approval

Specialist configurations reuse existing registry: assistant, spending/budget, savings, investment explanation,
credit/repayment, comparison and business/family contexts as justified by approved evaluation. Each has
least-privilege tools/model policy/advice restrictions. Risk agent explains alerts, cannot autonomously freeze
funds or approve payments. No disconnected apps or bespoke orchestrators per agent.

Autonomy: explain -> authorized retrieve -> propose -> **explicitly confirmed domain execution**. A model's
confirmation text is not authorization. Existing confirmation scope/order/state defects remain unaccepted.
Target Confirmation binds exact canonical validated args, actor/owner/conversation/execution, tool/schema/
policy versions, currency/fees/quote, required independent approvers, expiry and idempotency reference.

```text
PENDING -> APPROVED / REJECTED / EXPIRED / INVALIDATED
APPROVED -> atomically CLAIMED -> EXECUTING -> SUCCEEDED / FAILED / UNKNOWN
```

Check call ownership BEFORE update; conditional single-use claim; duplicate/cancel/foreign/stale call cannot
execute. Material argument/quote/role changes invalidate approval. Execution reauthorizes domain eligibility,
limits and funds. Unknown effect resolves through operation status/reconciliation, not resetting approval.

Enforce allowed tools AGAIN at execution, full argument schema/range/unknown-key policy, current role/consent/
risk/entitlement; registry permission labels alone insufficient. Read tools cannot hide writes. No arbitrary
SQL/URL/filesystem tools. Sensitive commands call existing safe domain services; AI never directly posts.
Optional recurring mandate is separately consented/capped/revocable under legal policy, not standing LLM
permission to invent transfers. Default per-operation confirmation. Audit minimized context/tool inputs,
approval outcome and operation/evidence IDs; preserve privacy and retain explainable user-visible rationale.

## 11. Proposed database entity map — logical design, NOT schema changes

Preserve existing40Prisma models/relations/IDs. Reuse existing equivalents only when semantics match.
Names below are proposals requiring schema/API/security review, not claims tables already exist.

| Entity group | Existing anchors and proposed entities/links | Required invariants |
|---|---|---|
| Identity/parties | User/Session/Device -> Party, PersonalPartyLink, Household, OrganizationProfile, Membership, Invitation, RoleGrant | actor vs legal owner, scoped expiry/revoke, personal default private |
| Consent/legal | ConsentRecord/Scope, DisclosureVersion, VerificationCase, Mandate | purpose/provider/market/version/evidence/expiry, restricted identity docs |
| Provider registry | Bank retained; Provider/Capability/Environment/Connection/CredentialReference | catalog distinct, environment/owner scope, no plaintext credentials in app DB fields |
| Provenance | Account/Card -> AccountOriginLink, ProviderAccountLink, ProviderCardLink, BankingProduct, ProvisioningRequest | external resource IDs appropriately unique by provider/environment/scope; explicit legal owner/mirror links |
| Evidence/import | ProviderBalanceSnapshot, StatementImport/Line, ExternalTransactionRevision | stable dedupe/pending->booked identity, immutable/versioned source/as-of/completeness |
| Ledger | LedgerBook/Account, Journal, Posting, BalanceProjection, Hold, ClosePeriod | balanced per currency, unique operation effect, immutable postings, exact amounts, rebuild and locks |
| Operations | Payment/Transfer/PaymentExecution/IdempotencyKey -> FinancialOperation, OperationApproval, FeeQuote, ProviderAttempt | one authoritative effect source, stable IDs/versions/approvals/currency/funds eligibility |
| Event transport | OutboxEvent, InboxEvent, DeliveryAttempt | atomic DB event, unique callback/effect, retry/dead-letter/replay policy |
| Reconciliation | ReconciliationRun, EvidenceMatch, ExceptionCase, AdjustmentApproval | provider/account/currency/cutoff, reviewer separation, no silent difference plug |
| Personal finance | Category/Budget/BudgetAllocation/Goal/RecurringTransaction -> SavingsPlan, OperationProposal | no duplicate spendable balance; scope and funded-vs-recorded distinction |
| Investments | InvestmentAccount/Asset/Holding/InvestmentTransaction/Watchlist/WatchlistItem -> InstrumentIdentifier, PriceSnapshot, Order/Fill, CorporateAction | exact scale/source/venue/license/custody; unique fill effects |
| Credit/lending | CreditProfile/ScoreHistory, LoanProduct/Application/Loan/Installment/Payment/CreditAudit -> OfferVersion, PartnerDecision, DisbursementLink | consent/terms/evidence/version; correct repayment allocation and effect uniqueness |
| Comparison | ComparisonRequest, ProductOfferSnapshot, RankingExplanation, CommercialDisclosure | normalized fee/term/currency/eligibility basis, source/as-of/expiry/commission |
| FX/market | CurrencyDefinition, MarketPolicy, FXQuote, FXExecutionLink, IndicativeRateSnapshot | versioned units/rounding, indicative vs executable, balanced linked legs |
| Shared/business | Membership/RoleGrant above, SharedResourceGrant, SpendPolicy, ApprovalPolicy, BusinessDocument/InvoiceReference | authority not automatic ownership; checker separation; defined business scope |
| Risk | RiskDecision, RuleVersion, FeatureSnapshot, AnomalyCase, ReviewAction | legal data basis, measured decisions/review/drift/retention and immutable operation linkage |
| AI/knowledge | AIConversation/Message/AgentExecution/ToolExecution -> ConfirmationRecord, KnowledgeSourceVersion, DocumentChunk/IndexRef, RetrievalTrace, RoutingDecision | scope/ACL/expiry/bound args; storage service boundary; minimized sensitive context |
| Subscription | PlanVersion, Subscription, EntitlementGrant, UsageReservation/Event, BillingEventRef | effective dates/grace/expiry, webhook dedupe, quota concurrency; no money permission override |
| Reporting/messaging | Notification/Preference -> ReportSnapshot/ExportJob, DeliveryReceipt, ReadModelCheckpoint | source/as-of/revision and same ACL, retention and revocation as underlying facts |
| Audit | existing PaymentAudit/CreditAudit -> AuditEvent, EvidenceRef | append-only actor/owner/cause/correlation, restricted evidence and retention/legal holds |

Use DBconstraints/composite relationships and scoped persistence services for book/tenant/currency integrity;
UUID alone not ownership. Global catalogues are not tenant-mutable financial resources. Existing User cascades
must not erase legally required booked finance: design reviewed retention/pseudonymization before real-money
launch, not ad-hoc deletion. Define indexes from query plans/load. Numeric format migrations require explicit
API version and audited backfill; arbitrary precision schema choice not silently made by this document.

## 12. API boundary map — proposed responsibilities, no new live endpoints

Existing `/api/v1`routes stay. Target families below are illustrative; finalize schemas, errors, pagination,
idempotency, scope, deprecation and versions before implementation. Old manual create cannot provision
bank account. Response contracts exclude secrets/raw KYC/provider credentials and unsafe errors.

| Boundary | Existing endpoints preserved | TARGET additions/responsibility | Gate |
|---|---|---|---|
| Identity/context | /auth/*,/users/me | memberships/invites/consents/step-up/context | verified actor and owner grants; no arbitrary tenant selection |
| Accounts/cards | /accounts,/cards,/banks | origin/balance/provisioning/control requests | manual vs bank issued explicit; capability/KYC/legal policy |
| Connections | catalogue /banks | connect/consent/status/revoke/import progress | provider/actor binding, expiry, no bank password collection |
| Ledger | no raw posting endpoint assumed | internal command/query interface; customer facts via Accounts/Reports | authorized domains only, balanced atomic posts; restricted correction |
| Payments/transfers | /payments,/transfers/history/details | quote/propose/approve/submit/status/cancel/reversal | exact approved amounts/fees/current policy/version/idempotency |
| Financial records | /transactions | provenance/posting/import link + safe metadata command | no unapproved hard-edit/delete of booked finance |
| Reconciliation | no user adjustment workflow assumed | restricted run/case/evidence/review | staff policy/dual control; no arbitrary balance adjustment |
| Personal finance | /budgets,/goals,/categories,/reports/financial | scoped sharing/savings proposals/provenance/export | currency/period/completeness/cap validation |
| Investment | /investments/* | quote/custody/order/fill/price provenance | licensing/consent/market eligibility; manual vs executable |
| Credit | /credit/*,/loans/*,/loan-products,/loan-applications | offers/terms/partner decision/disbursement/servicing | internal score label, legal product and role control |
| Comparison | existing catalogue retained | comparison request/result/source/rank explanation | normalize assumptions, expiry/attribution/disclosure |
| AI | /ai/chat,/confirm,/conversations | mode/usage/governed retrieval/proposals/bound confirmations | ACL+tool policy/quota, no AI direct DB |
| Subscription | no current billing assumed | plan/entitlement/usage/customer billing lifecycle | backend grants, billing-provider truth, customer ownership |
| Notification/report | inbox/preferences/Reports | delivery/as-of/exports/read model provenance | same resource ACL/retention, no failure-as-empty |
| Provider ingress | no universal webhook assumed | provider/environment callback -> inbox | authenticity/replay/resource binding/durable receipt |

Reads carry recorded/provider-confirmed/reconciled provenance, selected currency/unit, as-of/fetch times,
completeness and explicit pending/unknown/unavailable. Bounded deterministic pagination, typed safe errors
and retry semantics; server domain authorization for every related join. Admin workflows have separately
approved role and audit; no open-ended universal execute endpoint. Offline UI cannot pretend payment success.

## 13. Security, privacy, audit, fraud and operations

Trust zones: device/browser, public API, scoped domain services, persistence/secrets, provider workers/ingress,
cloud/local inference and restricted operations. Least-privilege service identities, approved secure transport
and established credential libraries. Models have no DB/secrets/control-plane access. Production origins,
rate limits/body limits/DTO enforcement and safe errors must be explicit; JWT presence alone insufficient.

Keep native SecureStore; document web storage risk and mitigate appropriately rather than claiming same
native guarantee. Redact authorization/refresh tokens, PAN/CVV/PIN, KYC documents, sensitive provider error
bodies and model context across logs/traces/notifications/exports. Audit references restricted evidence,
not a secret-bearing full request dump. Provider credentials kept under approved secure secret custody with
rotation/revocation/environment separation. Health never returns them.

Consent separate from login/subscription: purpose, scope, market, provider, expiry, legal basis. Revoke blocks
new reads/initiation/jobs/AI context; legally required journal/audit retained under separate basis and access
restriction. Export/deletion requests authenticated/audited, account for legal holds, derived indexes/backups
and provider retention; no automatic cascade wiping financial records. Define incident handling/emergency
operation controls and backup/restore/RPO/RTO with real recovery drills. No homegrown crypto algorithms.

Risk extends static threshold utility to versioned rules/velocity/device/behavior signals/anomaly scoring,
with legal feature basis, decisions/reasons/evidence/model version/case/review/appeal. Measure false positives,
missed events and drift/fairness under approved methodology. Human operators have restricted case access;
AI explains, not authorizes. Anomaly scoring alone is not AML compliance. Dangerous/uncertain operations
can be blocked or reviewed by backend policy regardless of subscription/agent recommendation.

Iran and each international market require qualified legal/compliance/provider review: licensed banking/
issuer/payment/broker/lending arrangements, KYC/KYB/beneficial owners, AML/sanctions/consumer obligations
as applicable, privacy/residency/cross-border inference, market data redistribution, credit/advice disclosures,
billing/tax/cancellation/complaints and minors/shared access. No assumed uniform rules or legal certification.

## 14. Provider dependency register

None selected/connected/certified by this design. Each requires named owner, market/product/currency contract,
sandbox proof, privacy/data rights, limits/SLA/incidents, exit/portability and revocation plan.

| Dependency | Required evidence/capabilities | Missing/unavailable fallback — not V1completion |
|---|---|---|
| Licensed bank/BaaS | legal ownership/KYC/KYB/provisioning/balances/statements/finality/limits | clearly labeled internal/manual records; no issuance/deposit claim |
| Issuer/processor | token issuing/control/auth/clearing/disputes/PCI responsibility | last4metadata only, no fake block |
| Payment rail | idempotency/lookup/fees/finality/reversal/events | no real initiation; truthful legacy history |
| Aggregator | consent/revoke/refresh/scopes/cursor/stable IDs/as-of | catalogue and unavailable connection |
| FX/liquidity | licensed quote/expiry/execution/settlement/unit precision | currency-separated display, no invented conversion |
| Market data | rights/identifiers/prices/as-of/corporate actions | explicit unavailable/manual valuations; mocks test-only |
| Broker/custodian | orders/fills/positions/cash/statement reconciliation | manual holdings, no trading claim |
| Lender/bureau | consent/terms/decision/disbursement/servicing | internal score and loan records labeled |
| Product feeds | licensed offers/fees/eligibility/terms/expiry/source | no fabricated comparison/eligibility |
| Cloud/local inference | license/residency/privacy/tool quality/hardware/metering/SLA | permitted alternative or unavailable; never mock-as-live |
| Knowledge/embedding | content rights/ACL/index privacy/retention | authorized lexical fallback if adequate, else unavailable |
| Billing | recurring mandate/invoice/tax/cancel/refund/events | no fake paid subscription activation |
| Messaging | channel delivery/consent/opt-outs/deep links | in-app inbox only, not push-delivered |
| Identity/risk datasets | permitted verification/signals/accuracy/data basis | required financial eligibility withheld |

Market/capability gates are explicit, including provider restrictions on Iranian/international products.
Blocked dependency does not remove mandatory V1 scope or grant permission to substitute simulation.

## 15. Migration strategy — additive and separately approval-gated

This is compatibility strategy, not a new implementation roadmap or Sprint decomposition.

- Establish current contract/test/build and safe financial baseline first. Existing transaction atomicity/
  owner, budget currency, transfer concurrency and AI confirmation defects require bounded fixes before
  corresponding financial activation. Preserve healthy behavior and make legacy semantics explicit.
- Add nullable provenance/party/provider/operation links and ledger persistence only after schema/security
  review. Existing records default LEGACY_MANUAL; no auto-issued or shared accounts. Personal scope link
  backfill only reflects proven ownership; no permission expansion.
- Introduce versioned exact Money and adapters. Profile Intoverflow/Float precision/currency/duplicates/
  orphan relations in approved isolated copy. Bounded backfill/checkpoints/reports, no production writes
  without separate plan/approval. No unexplained balancing assets or invented bank-confirmed funds.
- Approve opening journal evidence/date/book/chart per finance/legal model. Historical transaction sums
  may not explain mutable balance; discrepancies require cases and reviewer, not synthetic counterpart.
- Shadow ledger/projection comparison with external side effects disabled. No unmanaged dual-write;
  use one transactional orchestration/outbox and unique effects. Compare/rebuild/reconcile before cutover.
- Per-operation versioned cutover routes writes to Ledger and maintains legacy read projections from
  same committed facts. Unsafe booked edits need reviewed API/UI contract, not silent response changes.
- Provider sandbox and callback/timeout/statement replay must reconcile before real initiation. Legacy
  COMPLETEDrows retain legacy provenance, not retroactive settlement labels.
- Rollout by approved market/product/context with observation. Rollback disables initiation but preserves
  posted journals, evidence and unresolved operations; keep status/reconciliation running. Never DBreset/
  journal deletion to roll back. Correct actual effects via authorized compensating operations.
- Consolidation/deprecation only after call-site/parity/runtime/user approval. Preserve routes/exports;
  already-retired410monetary paths remain truthful retirement. No deletion authorized by this document.

## 16. Verification strategy

**No tests run to write this document; no target capability PASS assigned.** Prior audited same-main evidence:
mobile75tests/typecheck/lint pass;13mocked API report tests pass, full API/build/typecheck and latest CI
unresolved; browser launch failed at both viewports. Those are not target architecture acceptance.

| Layer | Required verifiable acceptance evidence |
|---|---|
| Build/CI/contracts | frozen install/shared build/Prisma generation; API and explicit mobile test/export jobs with real artifact; supported Node/Expo/native matrix |
| Ledger properties | every book/currency balances, exact arithmetic/overflow/rounding, immutable history, unique effects, projection rebuild parity, holds/reversals/closed periods |
| DB concurrency | real isolated PostgreSQL simultaneous debit/capture/release/refund/approval/retry and crash points; no overdraft/double post; mocked DB not isolation proof |
| Ownership | two personal users, households and organizations; foreign related IDs, grants/role revocation, all read/write/export/context/tool/callback paths |
| Provider contracts | sandbox/test-only fixtures + genuine partner tests; invalid/duplicate/out-of-order callbacks, provider success then timeout, missing lookup, partial settlement/expired quote/secret revoke |
| Reconciliation | repeatable statements/cutoffs/unmatched/fees/FX/corrections; dual-control adjustments; no automatic plugs, complete evidence lineage |
| Existing regressions | Home/Money/Pay/Grow/Credit/AI/Profile/Notifications and legacy routes/IDs/DTOs; preserve valid behavior and explicit unsupported states |
| AI | cloud/local contract parity, privacy fallback denial, invalid tool args, execution allowlist/policy, RAG ACL/injection isolation/citations, confirmation owner/args/expiry/replay, quota races |
| Products | FXlegs/fees/rounding, portfolio precision/as-of/actions, loan schedules/APR/repayment, offer expiry/ranking disclosures and goal funding provenance |
| Security/privacy | auth/session/step-up/logout/revoke, redaction/secret rotation/rate limits, consent/export/delete/legal holds, restore and incident evidence |
| Billing/risk | webhook duplicate/refund/cancel/grace/usage accounting, no entitlement override of funds; risk rule/velocity/calibration/false positives and human controls |
| UI/native | real auth/ready/error/loading/empty/partial/offline/pending/unknown at390×844and430×932; iOS/Android/web, Persian/English RTL, fonts/keyboard/scroll/Back/deep links/6tabs/VoiceOver/contrast |
| Operations | measured load/query plans/queue lag/provider outage, backup restore/disaster drills and approved RPO/RTO/incident playbook |

Each capability needs its relevant backend/DB/provider/UI criteria plus explicit user manual acceptance.
Unit fixtures, mocks, discovered cases, HTTP200or build exit0without artifacts cannot certify operation.
Keep verification in this repo/existing jobs; no parallel product/QA architecture. Every later scope requires
separate approval, a bounded change set and honest regression evidence.

## 17. Architecture decision register

MANDATORY = user constraint. TARGET = design choice for review, not implementation authorization.

| ADR | Decision | State / consequence |
|---|---|---|
| A01 | preserve modular monolith/Expo/Prisma/shared packages | MANDATORY, extend not rebuild |
| A02 | exactly10Waves/26Sprints | MANDATORY, exact allocation BLOCKEDby missing baseline |
| A03 | Banking Domain + internal double-entry Ledger, not official bank Core Banking | MANDATORY, legal custody and provider books distinct |
| A04 | real issuance/deposits/clearing/settlement only licensed providers | MANDATORY, per-market release gates |
| A05 | internal/manual/issued/aggregated origin, owner and balance provenance separate | TARGET, additive links not relabeling |
| A06 | exact Money/immutable balanced journals/compensation | TARGET, physical numeric/unit/close decisions unresolved |
| A07 | atomic effects/outbox/inbox/reconciliation | TARGET, no exactly-once network guarantee |
| A08 | hybrid provider-independent cloud/local AI, no model training | MANDATORY, privacy/capability/quality/quota routing |
| A09 | AI no direct DB; storage and financial facts through authorized services | MANDATORY, contain current persistence access incrementally |
| A10 | sensitive execution explicit bound single-use approval + current policy | MANDATORY, prompt/paid tier never authorization |
| A11 | shared Party/membership/roles for personal/family/business | TARGET, no weakening existing personal userId controls |
| A12 | Iran/international product eligibility explicit and market-specific | MANDATORY, locale does not confer license |
| A13 | preserve valid APIs/data/routes/IDs | MANDATORY, version incompatible changes; unsafe reports410stay |
| A14 | shared Design System, incremental parity-based page improvement | TARGET, same6tabs, no broad redesign authorized |
| A15 | entitlements separate from legal/funds permission | TARGET, quota cannot block required access to money/security notices |
| A16 | minimized data/audit/retention and least privilege | TARGET, no User cascade erasing booked legal history |
| A17 | physical ledger schema/provider choice/queue/RAG index | BLOCKEDselection pending measured/partner/security review |
| A18 | mandatory V1scope does not prove schedule capacity | MANDATORY, no invented Sprint allocation |

## 18. Roadmap constraint and unresolved decisions

Recovery searched58reachable commits/all advertised branches/no tags/16merged PRs. Ten Waves recovered,
not original26Sprint scope/criteria list. Seven UX records2.1/3.0/3.1/4.0/4.1/4.2/4.3do not constitute
full baseline. Legacy3.0AI versus UX3.0Home collision unresolved; exact provenance in authoritative audit.

**Mapping this architecture to26Sprints: BLOCKED.** Owner must provide original approved26-row scope,
acceptance, ID-to-Wave mapping and supersession/namespace decision. No guessed IDs/titles/statuses or
precise remaining count. Domain dependencies here are logical architecture only, not parallel roadmap.
No assurance expanded scope fits fixed delivery capacity until owner-approved baseline is recovered.

| Unresolved decision/source | Required owner/evidence | Until resolved |
|---|---|---|
| Approved26definitions/scope crosswalk | product owner original manifest/approval + legacy IDdecision | exact mapping/count/capacity BLOCKED |
| Market/legal entity/custody/chart of accounts | counsel/compliance/licensed partner/finance | no real account/deposit/settlement activation |
| Providers/capabilities/licenses/data rights | partner/security/operations contracts and sandbox | affected required V1capability unavailable, not complete |
| Money units/bounds/FX/price precision | finance/API/domain owner + provider specs/data profiling | no numeric migration/implicit FX |
| Funds availability/holds/finality/cutoffs/close | finance/risk/legal/provider | no unsafe available or settled claim |
| Joint/family/minor and business/KYB/mandates | legal/product/security/provider | personal default private, no automatic shared authority |
| Business invoice/tax scope, comparison/advice | product/legal/market specialists | define required V1acceptance, not invent ERP |
| Model/embedding routing/residency/licenses/budgets | AI/security/product/legal | no unrestricted cloud export or silent fallback |
| Risk review/thresholds/step-up/SLAs | risk/security/operations evaluation | static threshold not certified fraud/AML system |
| Plan/billing/tax/cancel/grace | product/legal/billing provider | no client/model grant or fake paid success |
| Storage/index/queue/recovery objectives | engineering/operations measurements | no speculative infrastructure replacement |
| Runtime/visual and CI deficiencies | engineering + user acceptance | no capability/Sprint marked VERIFIED/DONE by design |

## 19. Stop/preservation statement

Created only `docs/ux/NOVA_V1_TARGET_ARCHITECTURE.md`. No existing file deleted, renamed or updated.
Master Execution Board and Execution State untouched by this task. No code/schema/API/migration/
dependency/config change; no production/database operation; no Sprint started. Existing workspace
preserved. No commit/push/merge. Detailed implementation/validation requires separate explicit approval.

**STOP — waiting for approval.**
