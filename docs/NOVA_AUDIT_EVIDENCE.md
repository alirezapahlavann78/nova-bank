# NOVA — شواهد ممیزی AgentCode؛ فقط پیش‌نویس

**تاریخ مبنای جلسه: 2026-12-14.** زمان‌های ثبت‌شده Git/Actions/ماشین ممکن است دیرتر باشند؛ این گزارش آن‌ها را دستکاری نمی‌کند و زمان اجرای ماشین را تاریخ تأیید مالک نمی‌داند.
**نتیجه: آمادگی انتشار مالی تأیید نشده؛ صفر VERIFIED.** هیچ اصلاح، Sprint یا ادامهٔ خودکار مجاز نیست.
بورد همراه: [NOVA_FEATURE_BOARD.md](NOVA_FEATURE_BOARD.md). شناسه‌های F/V/P از متن مالک هستند، نه شناسه‌های اسپرینت و نه F های ممیزی قدیمی.

## E00 — ورودی، اختیار و مرز اعتبار

`docs/NOVA_FEATURE_BOARD.md` و `docs/NOVA_AUDIT_EVIDENCE.md` در شروع وجود نداشتند. متن بورد داخل پیام مالک موجود است و به‌عنوان **پیش‌نویسِ منتسب به مالک** حفظ شده؛ فایل پیوست مستقل و `bank flow (1).pdf` در ورودی/مخزن بررسی‌شده موجود نیست. PDF از حافظه بازسازی نشده است. P01/P02/P03 ایدهٔ نقل‌شده‌اند، نه محتوای PDF تأییدشده یا تعهد اجرایی تازه. اولویت آموزشی پیشنهادی نیز مجوز تغییر ترتیب roadmap نیست.

دستورهای مخزن ابتدا جست‌وجو شدند: AGENTS.md در مسیر پروژه/والدها و فایل‌های tracked یافت نشد. README، workspace، package scripts، CI، Jest و runner محلی پیش از اجرای فرمان مرتبط خوانده شدند. README قدیمی هم فرمان root غیرموجود برای DB و هم راهنمای Node22 دارد؛ در این ممیزی راهنمای seed/migrate/start اجرا نشد. هیچ .env واقعی خوانده/کپی یا کلید/دادهٔ کاربر منتقل نشد.

## E01 — هویت Git و حفاظت

- مخزن صحیح: `alirezapahlavann78/nova-bank`؛ remote پاک‌سازی‌شده: `https://github.com/alirezapahlavann78/nova-bank.git`.
- برنچ جلسه: `arena/12ed3440-nova-bank`؛ HEAD واقعی این نوبت: `74f19af8adc6ec57f3cf86a564ad65349c3ac663`.
- upstream tracking محلی تعریف نشده بود؛ خروجی فرمان upstream خالی/ناموفق بود، نه main همگام‌شده.
- `git ls-remote origin refs/heads/main`: **fc69dfe44f0309875408300fac739093e4ed2c5e**؛ `origin/main` نیز همین است. مقایسه با مبنای مالک: **دلتا صفر**.
- این وضعیت با HEAD محلی نقل‌شده در نوبت قبلی فرق دارد؛ وضعیت واقعی دوباره مشاهده شد، نه بازنویسی/اصلاح. تغییرات Expo قبلی همچنان dirty هستند.
- clone مشترک اشیای Git، ولی با فایل‌ها/node_modules مستقل و HEAD detached در `tmp/agentcode-audit/checkout` ساخته شد. HEAD آن دقیقاً main تأییدشده است. هیچ checkout/reset/pull/stash روی برنچ کاری صورت نگرفت.
- fetch تاریخچه کامل و همهٔ head های advertised انجام شد؛ ۶ head، بدون tag، ۶۱ commit reachable. این تغییر فقط refs/اشیای Git است، نه کد یا فایل کاری. اسناد حذف‌شده با `git log --all --diff-filter=D -- '*.md'` جست‌وجو شد: موردی برنگشت.
- PR17 معماری و PR16 Expo، PR15 launcher و PR14 publication همگی MERGED از API GitHub؛ انتشار نه پذیرش UI/مالی است، نه مجوز Sprint بعدی. session برنچ همان برنچ تعیین‌شده باقی ماند.
- checkpoint SHA256 همهٔ فایل‌های tracked/untracked غیر ignored موجود، قبل از نوشتن اسناد گرفته شد؛ نتیجهٔ نهایی در انتهای سند. فایل‌های کاری dirty با main جایگزین نشده‌اند.

## E02 — منابع roadmap، تقدم و تناقض‌ها

در تمام ارجاع‌ها **M = fc69dfe44f0309875408300fac739093e4ed2c5e**. مسیر:خط به محتوای immutable M اشاره دارد، مگر SHA دیگر صریح آمده باشد. متن dirty Board/State مبنای ادعای مصوب نیست.

| منبع / محل | آنچه واقعاً اثبات می‌کند | آنچه اثبات نمی‌کند |
|---|---|---|
| M:`NOVA_UX_MIGRATION_PLAN.md:640–724` | Wave0 تا9 با موضوعات کلی | تعریف و AC هر ۲۶ Sprint |
| M:`docs/NOVA_MASTER_EXECUTION_BOARD.md:3–5,34–61` | خوداظهاری مرجع اجرای جاری، تعارض Stage1 و شش تب، وضعیت PARTIAL/blocked | تأیید مستقل مالک برای همهٔ تعاریف مفقود |
| `239cd971190de6017c6ffe3f1f80588b3215a824:docs/NOVA_MASTER_EXECUTION_BOARD.md:261–265`؛ commit مورخ 2026-12-14 | اولین assertion بازیابی‌شدهٔ 10Waves/26Sprints در Board | فهرست ۲۶تایی یا scope باقیمانده |
| M:`docs/ux/NOVA_EXECUTION_STATE.md:7–23` | 2.1 متوقف/معوق؛ 3.0/3.1/4.0/4.1 پذیرش pending؛4.2 fallback؛4.3partial | پذیرش مالی/native/تصویری |
| M:`docs/ux/NOVA_UX_IMPLEMENTATION_PLAN.md:109–700` | دامنه/گیت Wave ها، نه تخصیص Sprint | ظرفیت ثابت برای همهٔ دامنه‌های توسعه‌یافته |
| `ac12bef0fe7a47ca045ea9dce491070f5274bec8:docs/architecture/sprint-3.0-ai-architecture.md:1–20`؛ 2026-09-01 | 3.0 قدیمی = AI Platform | اینکه همان UX3.0Home یا Sprint جداگانه در۲۶تاست |
| PR3/4 و `3eddcc8`، 2026-12-16؛ M:Board §16 | UX3.0Home Foundation با دامنهٔ خودش | crosswalk رسمی با 3.0AI |
| PR5/6،7/8،9/10،11/12،13/14؛ Board §§17–21 | رکوردهای UX3.1و4.0تا4.3، انتشار و محدودیت‌ها | completion یا ادامهٔ خودکار |
| M:`docs/ux/NOVA_V1_TARGET_ARCHITECTURE.md:1–24,604–638` و PR17 | طراحی هدف/عدم پیاده‌سازی/نگاشت مسدود | roadmap جایگزین/مجوز اصلاح |

تقدم: Board صریحاً Stage1 قدیمی سه‌تب را کنار می‌گذارد؛ این تقدم، شماره‌گذاری قدیمی معماری را خودبه‌خود به UX تبدیل نمی‌کند. واژهٔ VERIFIED در audit های قرارداد قدیمی «source-confirmed» بوده؛ طبق دستور جاری پذیرش VERIFIED محسوب نمی‌شود. متن plan/page specs به برخی backend ها VERIFIED گفته ولی source و contract audits محدودیت‌های currency/mock را ثبت می‌کنند؛ شواهد اجرایی/سورس بر آن فرض قدیمی مقدم است. تاریخ سربرگ Board و HEAD تاریخی آن وضعیت Git فعلی نیست.

جست‌وجوی محتوا/تاریخ: همهٔ ۶۱ tree، ۵۹ blob یکتای Markdown بررسی ماشینی شدند؛ ۳۹ blob با الگوی26Sprint/3.0/10Wave hit داشتند. ۱۷ توضیح PR قابل دسترس بررسی شد؛ PR یک نقلِ scope/اجازه است، نه اصل پیام تصویبِ گمشده. هیچ فهرست مصوب کامل یا renumbering قطعی بازیابی نشد. آرشیو خصوصی مالک، PDF مفقود، branch حذف‌شدهٔ غیرقابل دسترس یا پیوست خارج مخزن قابل ادعا نیست.

**نتیجهٔ نگاشت: BLOCKED.** هفت رکورد UX2.1/3.0/3.1/4.0/4.1/4.2/4.3 شناخته شده، نه۱۹شناسهٔ دقیق باقی‌مانده. تعریف 2.2 و تفکیک0.2/0.3 قدیمی و ارتباط5.0قدیمی با UX هنوز روشن نیست. هیچ جدول ساختگی۲۶ردیفی، reorder، next Sprint یا اجرای جدید تولید نشده است. سایر پاس‌ها مستقل از این مانع انجام شدند.

## E03 — CI و تفاوت بازتولید

مرجع: M:`.github/workflows/ci.yml:1–63`، `package.json:7–38`، `pnpm-workspace.yaml:1–8` و package.json هر شش بستهٔ workspace.

Actions **51162022003** روی M، همان آخرین run قابل مشاهدهٔ main است: lint=success؛ typecheck/test/build=failure؛ install هر۴job=success. metadata/job/annotations با gh exit0؛ دریافت log کامل با gh exit1/EOF از میزبان log خارج فهرست دسترسی. URL امضاشده/توکن در گزارش بازنشر نشده است.

Annotation typecheck: `Cannot find module '@nova-bank/types'` و `@nova-bank/validation` و مدل‌های PrismaService؛ build/test فقط `Process completed with exit code 1` مشاهده شد. بنابراین علت کامل remote build/test قابل تأیید نیست. هشدار runtime اکشن‌ها از Node20 به24 مربوط به runtime خود action است؛ workflow برای shell setup-node20می‌خواهد. نسخهٔ patch دقیق runner از log کامل در دسترس نیست.

محیط disposable: Linux، Node **20.20.2** از بستهٔ باینری npm رجیستری و pnpm **9.12.0** مطابق pin. فرمان‌ها با env پاک (`env -i`؛ HOME/PATH/CI) بدون DATABASE_URL/AI key/توکن محیط اصلی اجرا شدند. Node اصلی sandbox22.22.3است، ولی این test ها با20اجرا شدند. چهار فرمان root مستقل و پشت‌سرهم اجرا شدند، نه زنجیره‌ای که با شکست اول بقیه را حذف کند.

نصب: `pnpm install --frozen-lockfile --ignore-scripts` exit0؛1322بسته، lockfile به‌روز/resolution skip، ابتدا reused0، در پایان downloaded1320/added1322. هیچ cache hit برای build ادعا نشده؛ runner task cache ندارد. **ignore-scripts تفاوت ایمنی صریح با CI است**: native bcrypt و postinstall تولید Prisma اجرا نشدند. سبز شدن تست با حذف check یا mock جدید دنبال نشد. در این شرایط بازتولید دقیق چرخهٔ CI ادعا نمی‌شود؛ فقط اجرای همان task ها با پیش‌نیاز متفاوت ثبت می‌شود.

پیش‌نیاز Prisma در install/client postinstall است؛ workflow مرحلهٔ explicit generate/shared-build قبل از typecheck/test ندارد. shared packages خروجی dist را entrypoint می‌دانند؛ typecheck آن‌ها تولید declaration نمی‌کند. build بعدی چهار shared package را می‌سازد، ولی API291diagnostic دارد. generation شبکهٔ engine و native install در این sandbox آماده نیست؛ هیچ TLS bypass، جایگزین client جعلی یا تغییر lock انجام نشد. نقص کدهای مالی از موانع setup جداست و با رفع setup خودبه‌خود حل نمی‌شود.

### شمارش و پوشش task ها

۷ workspace project شامل root؛ root recursion شش بسته را هدف می‌گیرد. چهار shared package: build/typecheck، فاقد lint/test. API هر۴script دارد. Mobile: lint/typecheck و test های نام‌دار، **فاقد script عمومی test و build**. پس `pnpm test` root فقط API را اجرا می‌کند؛ `pnpm build` شامل export/native موبایل نیست. `tools/local-runtime` بیرون workspace است. launcher هم script نام‌دار جدا دارد. skipped script ها معادل passed نیستند.

Jest config در `apps/api/jest.config.js:1–11`: regex spec.ts،۳۷suite؛۳۱در import/setup متوقف،۶passed،۳۹assertionpassed. source/report/model/Mocktests جای DB isolation/provider/UI نیستند. Node mobile tests:۷۵passed؛ Wave0۳۵routebaseline checks؛ launcher۳fixturepassed. این نتایج زیر با exit مستقل ثبت شده‌اند، نه اعداد تاریخی.

## E04 — UI، ناوبری و شواهد پنج‌لایه

نقشهٔ هر F/V/P و زیرپذیرش‌ها در بورد همراه است؛ appendices همین سند census مسیرها/مدل‌ها/کنترلرها/تست‌ها را می‌دهد. route/composition presence پذیرش UX نیست. ۳۵ baseline route در smoke با کل۸۹TSXroute فعلی برابر نیست؛ alias/layout/placeholder شمار ویژگی مستقل نیست.

Home و Money جدید از Nova shell، Typography، MoneyAmount و state model استفاده می‌کنند؛ Pay/Grow/Credit/AI قدیمی‌تر با GradientBackground/ScreenState و wrapper ها همزیست‌اند. Glass/GlassInput/compat/nova duplicate سطح API و styling دارند؛ حذف یا بازطراحی تجویز نمی‌شود. اسکرین واسط می‌تواند UI را به feature component بسپارد؛ نبودن state token در فایل route دلیل نبودن state نیست.

سورس theme/RTL/localized copy موجود، اما کنتراست اندازه‌گیری‌شده، spacing/alignment، density/typography واقعی، touch44/48، keyboard، large amounts و بزرگ‌نویسی فونت و screen-reader اجرا نشده‌اند. هیچ screenshot ثبت نشده؛ هیچ URL ساختگی عکس یا نتیجهٔ بصری مثبت وجود ندارد. web نیز native نیست.

## E05 — حساب، کارت و دایرکتوری بانک

ارجاع M: `apps/api/prisma/schema.prisma:167–225`؛ `apps/api/src/accounts/accounts.service.ts:10–65`؛ `cards/cards.service.ts`؛ `banks/banks.controller.ts`؛ `docs/ux/NOVA_ACCOUNTS_CARDS_CONTRACT_AUDIT.md:5–37`.
حساب دستی Account.balance Int است، نه ماندهٔ تأییدشده/قابل برداشت بانک. Bank directory و bankId نشانهٔ consent/sync نیستند. Card.last4متادیتاست و archive به‌معنی block بانک نیست؛ کارت دوم همان accountId نباید ماندهٔ جدید بسازد. Transaction فقط accountId دارد، نه cardId؛ نسبت دادن ده گردش به کارت خاص معتبر نیست مگر قرارداد انتساب جدا فراهم شود. server lookup های مالکیت اولیه موجودند؛ دو کاربر و اعتبارسنجی write واقعاً اجرا نشده‌اند.

## E06 — F07: مسیر تراکنش و اثر مانده

M:`apps/api/src/transactions/transactions.controller.ts:7–30` و `transactions.service.ts:12–121`؛ DTOcreate:1–26؛ update DTO. GET envelope شامل data/page/limit/total/totalPages و nestedaccount/category است؛ PATCH amount/description/date می‌پذیرد ولی UI فقط description را می‌فرستد. عدم نمایش write خطرناک در UI، backend را امن نمی‌کند.

| مسیر | مشاهدهٔ static دقیق | انتظار پذیرش / actual runtime |
|---|---|---|
| create | service:49–93؛ account با id+userId؛ category فقط id؛ insert سپس updatebalance جدا | اتمی و categorypolicy؛ API/DB/UI: NOT RUN |
| amount edit | service:96–113؛ فقط رکورد update می‌شود | reconciliation/correction طبق قرارداد؛ NOT RUN |
| date edit | همان مسیر؛ دورهٔ گزارش تغییر می‌کند | انتساب دوره/بودجه با سیاست روشن؛ NOT RUN |
| delete | service:116–121؛ harddelete بدون تغییر مانده | اثر مالی سازگار/مجوز؛ NOT RUN |
| failure/retry | notification پس از writeawait می‌شود؛ no transaction idempotency | نتیجهٔ نامعلوم نباید اثر دوم بدهد؛ NOT RUN |
| reads | userIdscope، nestedcategory بدون scope رابطه؛ تاریخ نزولی بدون tie-break | querybounds/foreignrelation و deterministic paging؛ NOT RUN |

این شواهد **اثبات exploit/نشت واقعی یا عدد DB مشاهده‌شده نیستند**. هیچ عملیات ساخت/ویرایش/حذف endpoint در این ممیزی اجرا نشده است.

## E07 — انتقال و دوره‌ای

M:`apps/api/src/transfers/transfers.service.ts:29–74`: دو حساب متعلق به user بررسی می‌شوند؛ checkbalance پیش از tx؛ currency برابر هر دو account با dto کنترل نمی‌شود؛ سپس transfer+دو update در tx. notificationservice با client اصلی صدا زده می‌شود نه txclient. rollback واقعی/همزمانی/خطای اعلان با DB آزموده نشده. انتقال داخلی income/expense نیست؛ transaction با typeTRANSFER هم مقصد و حرکت ماندهٔ transferservice را ندارد.
M:`recurring-transactions/recurring-transactions.service.ts:29–40`: definition ساخته می‌شود؛ category فقط id؛ currency به حساب bind نمی‌شود. executor تکرارشوندهٔ رویدادهای مالی از وجود nextRunAt اثبات نمی‌شود. endpoint های scheduledpayment دامنهٔ دیگری‌اند.

## E08 — F09، دسته و بودجه/تخصیص

M:`categories/categories.service.ts:9–19`: list فقط userId برابر؛ systemcategory با userId=null نمایش داده نمی‌شود؛ create شخصی isSystem:false. schema:`228–270` FK به category/account/user جداست، برابری owner در FK ترکیبی enforce نشده. privatecategory دیگری در createtransaction از منبع predicate کنترل نشده؛ سیاست مجاز بودن systemcategory هم باید جدا تعیین شود، نه با OR عمومی که دادهٔ شخصی را باز کند. leakruntime ادعا نشده.

M:`budgets/budgets.service.ts:138–162`: allocation واقعاً fundingWALLET می‌سازد و Transfer و دو balanceupdate ثبت می‌کند. این صرفاً virtualtag/قفل برنامه نیست و پول واقعی بانکی هم جابه‌جا نمی‌کند؛ دفتر داخلی mutable است. currencycheck دراین مسیر مثبت است ولی selectedbalance قبل tx خوانده شده و fundingAccount درون tx قفل/claim شرطی ندارد؛ رقابت ساخت fundingwallet/برداشت بررسی نشده.
`:165–226`: calculateSpent فاقد currency/accountcurrency؛ مجموع expense بعد از ثبت تراکنش گرفته می‌شود و checkBudgetAlerts دوباره amount اضافه می‌کند؛ **خطر محاسبهٔ دوباره برای هشدار همان تراکنش** از ترتیب source است، نه نتیجهٔ اجرا. category بودجه هم در حلقهٔ هشدار با category تراکنش محدود نشده. تغییر تاریخ/مبلغ/حذف می‌تواند مصرف گزارش‌شده را عوض کند ولی fundingwallet معنای دیگری دارد. بدون تأیید semantics قفل/تخصیص، migration تجویز نمی‌شود.

## E09 — گزارش، بازهٔ تهران و بانک

M:`reports/reports.service.ts:14–66`: strictquery، transaction.userId و account.userId+currency، sortdate+id، cap10001و reject بیش از10000؛ categorymetadata جدا با owner خوانده می‌شود. `reports/financial-report.ts:1–199` قرارداد from/to/currency/granularity، Jalali/Tehran/equal-durationcomparison، null/partial، transfernotincome/expense و server-scaledchart دارد. تست‌های purebuilder پاس؛ serviceintegration/DBblocked. ماهانه بودن comparison به معنای درصد رشد ماه‌به‌ماه خودکار نیست. drilldown تراکنش currencyfilter ندارد و باید allcurrencies صریح بماند.
Legacyfinancialmethod ها Gone410می‌دهند؛ safe-failure بهتر از total ارز مخلوط است اما migration ابزار AI کامل نیست. Categories/CashFlow صفحهٔ خودش fallback است؛ وجود Reports اصلاح‌شده پایان numericalCashFlow نیست. Banks فقط GET مرجع؛ consent/token/refresh/revoke/sync/provider مدل/قرارداد ندارد.

## E10 — DB و حدود مالی

M:`apps/api/prisma/schema.prisma:17–21,181–270,887–902`؛ تمام۷migration.sql خوانده/برای constraint/trigger جست‌وجو شد. Transaction.amount و Account.balance INTEGERsigned32بیتی؛ Investmentquantity/value هامبتنی بر Float. Currencyenum فقط IRT/USD/EUR، default غالب IRT؛ بعضی investmentsUSD. Transactioncurrency از account خوانده می‌شود. انتقال/پرداخت currency جدا دارند و خود FK نمی‌تواند سازگاری ارز را تضمین کند.

در SQL های tracked trigger یا CHECK حسابداری/owner تطبیقی یا posting دوطرفه یافت نشد. FK ها وجودِ هر کلید را enforce می‌کنند نه مالک یکسان همهٔ ردیف‌ها. این audit ساختار DB واقعی deployed/trigger خارج migrations را نخوانده؛ «هیچ trigger در هیچ DB نیست» ادعا نمی‌شود. IdempotencyKey.key در schema:889سراسری unique است، در service با key+userId جست‌وجو می‌شود؛ scopeapplication و DB کاملاً یکی نیست. uniqueness تنها اتمی بودن اثر مالی را ثابت نمی‌کند. Cascade بسیاری از user/finance/auditrelation ها نیازمند retentionreview است، نه دستور حذف/مهاجرت.

## E11 — واحد، ارقام و حمل عدد

M:`apps/mobile/utils/accountsCards.ts:4–10,35–50`: latinDigits فارسی/عربی و سقف2147483647برای initialbalance؛ number در JSON. جداکنندهٔ هزارگان/اعشار در این input که /^\\d+$/می‌خواهد پذیرفته نمی‌شود؛ این را به همهٔ فرم‌ها تعمیم نمی‌دهیم. `utils/format.ts:1–22` و `homeFinance.ts:129–160` نمایش locale/unit؛ `transactions.ts:124–184` Jalali/Tehranparse؛ `utils/financialReports.ts:1–103` currency/partialvalidation. عدد safeJS بزرگ‌تر از DBInt ممکن است باشد؛ schema هم boundsbusiness ورودی نیست. noIRRenum؛ هیچ تبدیل عمومی IRR/IRT پذیرفته یا اجرا نشده. پوشش amountinwords وورودی همهٔ فرم‌های legacy تأیید نشده. فرض ضریب/گردکردن پنهان جای قرارداد نیست.

## E12 — تست، discovery و مرز ادعا

Node75موبایل شامل Home27،Accounts/Cards12،Transactions15،Categories/CashFlow15،Reports6است. assertions ترکیبی puremodel/source/transportmock هستند؛ render/DB/provider نیستند. Wave0۳۵baselinechecks؛ launcher۳test فقط mkdtempfixture با cleanup خود test، هیچ env اصلی ساخته نشد. API۳۷suitediscovered؛ root و serial هرکدام همان۶pass/۳۱importblocked و۳۹passedassertion؛ این دو۳۹باهم۷۸تست مستقل محسوب نمی‌شوند. هیچ suiteblocked را pass یا financialassertionfail معرفی نمی‌کنیم.

## E13 — هدف، سرمایه و وام

M:`goals/goals.service.ts` و Goalmodel؛ پیشرفت عدد ثبت‌شده است، نه fundedcustody. investmentprovider موجود `investments/market-data/mock-market-data.provider.ts` با portfolio/holdings/watchlist؛ mockprice قبولی بازارنیست. Credit/Lendingservices و Loan*models وجود دارند؛ داخلیتخمین/score با officialbureau/approvedloan یکی نیست. سرمایه‌گذاری/اعتبار/وام APItests بهعلت Prismablocked، نه تأیید عدد/repayment. مسیرهای Grow/Credit بسیاری aliaslegacy هستند؛ flow جدید/کامل از route وجوداثبات نمی‌شود.

## E14 — چت آموزشی جدا از ابزار شخصی

M:`ai/gateway/ai-gateway.service.ts:19–56` و `adapters/mock-provider.adapter.ts:15–59`: کلیدنبودن/disabled به Mock می‌رود؛ سؤال عمومی نیز getAccounts می‌فرستد؛ usage100/50/150ثابت و greeting ساختگی test است. بنابراین چت آموزشی مستقلِ بدون ابزار مالی و curriculum/challenge پذیرفته‌شده وجود ندارد. این mock درپاسِtest بهعنوانمدلواقعی معرفی نشده. fixture هایایمنِ `test/ai-gateway.service.spec.ts`پاسشدند؛ نهپاسخآموزشیواقعییاشخصی.
`http-provider.adapter.ts:72–123` retry/fetch با endpoint مجازاز config؛ errorbody ممکناستدرمتن exception/log بماند. هیچ paidAIcall یاکلیدواقعی استفاده نشد. local/self-hostedrouting، permissionpreservingfallback، costs/quota پایدار/RAG وجودکاملندارند.

## E15 — ابزار، تاریخچه و fail-closed

M:`ai/tools/tool-manager.service.ts:740–821`: getTransactionSummary/getReports به legacyReportsService متصلند؛410بهجایعددساختگی، ولیتوضیحگزارشجدیدتأییدنشده. historyread در memory.getConversationHistory/DetailuserIdscope دارد؛ `conversation-memory.service.ts:64–104` saveToolCallexecutionId خالی، updateToolConfirmation صرفاًid، getPendingToolCall پارامتر conversation را predicate نمی‌کند. `agent-orchestrator.service.ts:120–164` update پیشاز pendinglookup؛ Statecase اختلافدارد. ایناثباتنقصساختاریست؛ نشت/اجرایموفق foreigncall آزمایش نشده. orchestrator/memoryPrisma مستقیمدارند؛ prompt«هرگز DB»جای boundary اجراییکافینیست. ابزارهاعمدتاًdomainservice می‌خوانند، اینمزیتحفظشود.

## E16 — حساسیت مالی و اعلان

M:`payments/payments.service.ts:59–153,158–204`: create بدون providerCOMPLETED و executionSUCCESS می‌نویسد؛ cancelstatecheck قبل tx و refund بدون conditionalclaim؛ sourcecurrency وف undsconcurrency نیازمند test. `common/idempotency.service.ts:11–94` reserve/mark مستقل client از tx مالی؛ notification خارج txclient ممکناستقبل rollback ثبتماندیا failure پاسخبداز write بدهد. چند effect در tx بودنبهتنهاییدوباره‌برگشتهمزمانراایمننمی‌کند. sensitiveAItools در registry/tools موجودند؛ این audit آن‌هاراغیرفعالنکردهوبهصرفدستورِ«غیرفعالبماند»وضعیت disabled راتأییدنمی‌کند؛ هیچکداماجرانشد.

## E17 — غایب‌ها و تأمین‌کنندگان

جست‌وجو/manifest سورس/مدل/contract پایه: comparisonnormalizedoffers،household/businessmembership/tenant/maker-checker،subscription/entitlement/usagequota،specialistagents چندگانه،RAGACL،reconciliation/settlementevidence،doubleentrybooks/holds و FXquotes پذیرفتهشدهیافتنشدند. userId شخصیجای tenantpermission نیست. Bank دایرکتوریجای aggregation،WALLETenum جای custody،LoanProduct جای comparison نیست. domain های mandatoryV1درمعماریباقیمی‌مانند؛ نبودکد/provider بهعنوانحذفدامنهقلمدادنمی‌شود. هیچکاربانکیصدور/تسویهیابدونمجوزانجامنشد.

## E18 — پاس UI و سناریوهای عملی: NOT RUN

Docker،psql،browser نصب‌شدهٔمورد runner وسشن synthetic ایمنآمادهوجودندارد؛ API به DB محلی disposable متصلونصب native/generate کاملنیست. runner به‌صورتپیش‌فرض msedge و storageState واقعیمی‌خواهد؛ tooling خارج workspace است. لذانهبه session اصلیاتصالشد،نه token تزریق،نه guardbypass و screenshots جعلی. prerequisite برای retest: DB ایزولهٔمصرفیکهمالکصریحاًتأییدکند،client/native آماده،API فقطهمان DB،مرورگروکاربر A/B مصنوعیبا UIlogin.

| سناریو / IDs | انتظار | API actual | DB actual | UI actual |
|---|---|---|---|---|
| موجودی۱٬۰۰۰٬۰۰۰+۵۰۰٬۰۰۰−۱۲۰٬۰۰۰؛F07/F10 |۱٬۳۸۰٬۰۰۰تومانبااثرواحد | NOT RUN | NOT RUN | NOT RUN |
| retry همان write/notificationfailure؛F07/V05 |بدوناثرمالیدومو unknown شفاف | NOT RUN | NOT RUN | NOT RUN |
| خطایمیان insert و balance؛F07 |rollback هردو | NOT RUN | NOT RUN | NOT RUN |
| اصلاحمبلغ/حذف؛F07 |مانده/گزارشطبققرارداداصلاحشده | NOT RUN | NOT RUN | NOT RUN |
| simultaneousdebit/refund؛F07/V05 |هیچ overspend/refund دوباره | NOT RUN | NOT RUN | NOT RUN |
| A/B و private/systemcategory؛F07/F09/V15 |ممنوعیت foreignrelation؛policy سیستمصریح | NOT RUN | NOT RUN | NOT RUN |
| حساب IRT با۲کارت،USD و empty؛F04/F05/F10/F11 |بدون doublecount/FX/null→zero | NOT RUN | NOT RUN | NOT RUN |
| انتقالهم‌ارز/گزارشماهتهران؛F07/F10 |خنثیدر income/expense؛period/currency یکسان | NOT RUN | NOT RUN | NOT RUN |
| educationalchatfixture؛F15 |بدونعددشخصیساختگی | فقط Mocktest E12/E14 | NOT RUN | NOT RUN |
| AI گزارش/کاربر B؛F16/F19 |همانمبلغ/دورهیا unavailable ایمن | NOT RUN | NOT RUN | NOT RUN |
| Home/accounts/cards/transactions/categories/reports/budgets/goals/AI |390×844و430×932؛RTL/nav/keyboard/largeamount/loading/error/empty/contrast/touch | NOT RUN | NOT RUN | NOT RUN |

وجودآزمون pure برایمرزتاریخ/transport بهنامسناریوی end-to-end ثبتنشده. هیچ seed/migration بر DB مشترکیا prod اجرانشد.

## E19 — شدت، اثر و حداقل مسیر اصلاح پیشنهادی؛ نه مجوز اجرا

| اولویت | IDs / شواهد | اثر بالقوه؛ نه رخداد اثبات‌شده | کمینهٔ تصمیم/اصلاح و پذیرش مورد نیاز |
|---|---|---|---|
| P0 | F07/E06/E07 | مانده/تراکنشناسازگار،retry/رقابتمخرب | قرارداداصلاح/حذف+commit اتمی،test واقعی rollback/duplicate/concurrency |
| P0 | F07/F09/E06/E08/E10 | relation دسته foreign و dataexposure احتمالی | predicate مالکیت+policy سیستممشخص؛A/Btest ممنوعیتبدوناثربیگانه |
| P0 | V03/V05/E16 | falsepaymentfinality/duplicatecredit | عدمادعای settlement بدونمدرک،conditionaltransition/uniqueeffect؛sandboxreplay |
| P0 | F11/F12/E08/E10/E11 | عدد/ارزمخلوطومصرف/هشدارنادرست | currency-scopedaggregate/units/validatedbounds؛IRT/USD و post-insertalerttest |
| P0 | F19/V15/E15 | approvalbinding/state و scope ناقص | ownership پیشاز update،claim یکبارمصرف،fulltoolpolicy؛foreign/stale/replaytest |
| P1 | V15/E03/E12 | baseline قبولینیست | CIsetup/generate/sharedentry تصمیمبرحسبشواهد؛چهار task مستقلبا log کامل |
| P1 | F12/F13/E08/E13 | تخصیص/باکس/ماندهمعنایمتفاوت | تصمیممالکدرباره virtualallocationvsinternalmovement؛بدوندوباره‌شماری |
| P1 | F15/F16/E14/E15 | educationalintent به financialtool،report410 | route آموزشیجدا/labelmock/failclosed و contract گزارش؛fixture بدونپولساختگی |
| P1 | F20/E04/E18 |کیفیتبصری/دسترس‌پذیریاثباتنشده | پذیرشواقعی۹screenfamily در۲viewport؛web≠native |

برای هیچ مورد migration بدون profiling/معنا/DBevidence تجویزنشده؛ برنامهٔاقلّی بالا فقطپیشنهادبازبینیست. safeunavailable هاحفظ،کد/اسکیما/طراحیو API تغییرنکرده‌اند.

**یک تصمیم اولویت‌دار مالک:** اصل manifest مصوب۲۶Sprint با AC،ID→Wave و crosswalk شماره‌گذاریقدیم/UX راارائه/تصویبکند؛اینپیش‌نویسجایگزینآننیست. تاوقتیاینمنبعنباشدنگاشت BLOCKED می‌ماند. جداازآن،DB مصرفی/مرورگرپیش‌نیازآزمونمالیست،نهدرخواستشروع Sprint.

## E20 — مرز تکمیل و مجهولات

صفر VERIFIED، صفر عملیات مالی/paidAI، صفر screenshot. پوشش ماشینی کلیهٔ فایل‌های enumerate شده به معنای review معناییخط‌به‌خطیاپذیرشتمام state هانیست. مجهولات: اصل PDF،منبع approved26،patch واقعی Node در remotejob،لاگکامل build/test،DBdeployment خارج migration،concurrency/isolation عملی،تجربه UI/native،provider/legal قراردادهاو owneracceptance. historicalsuccess در Board جایقبولیفعلیرا نمی‌گیرد.

تنها deliverable ها دو سند draft اند؛ هیچ Sprint،fix،commit،push،PR،stash،reset،pull یاویرایش Board/State انجامنشد. اشیای Gitfetch شدهو install/build/testartifact فقطدر sandbox ایزوله‌اند. **STOP؛ منتظر بازبینی مالک.**

## پیوست A — command log قابل بازبینی

همهٔ task های پروژه در checkout مصرفی M، Node20.20.2/pnpm9.12.0؛ cwd نسبی است. log خام در tmpignored نگه‌داری شده، excerpt زیر پاک‌سازی‌شده است.

| Evidence | فرمان / cwd | exit | actual / گام اول اقدام‌پذیر |
|---|---|---|---|
| T01 | `pnpm lint` / `.` | 0 | API414warning و Mobile33warning؛0error. shared ها lint ندارند. (6.3s) |
| T02 | `pnpm typecheck` / `.` | 2 | چهار shared و mobile پاس؛API TS2339 accounts.service.ts:11 account missing؛ missing shared declarations هم در diagnostic ها. (14.11s) |
| T03 | `pnpm test` / `.` | 1 | API31suiteimportfailed/6passed؛39assertionpass؛Mobile عمومی test ندارد. (6.34s) |
| T04 | `pnpm build` / `.` | 1 | چهار sharedbuild پاس؛APInestbuild291error؛اول accounts.service.ts:11 account missing. Mobilebuild ندارد. (11.41s) |
| T05 | `node --test tests/*.test.mjs` / `apps/mobile` | 0 | 75pass/0fail؛pure/source/mockedtransport،نه render. (4.35s) |
| T06 | `node tests/wave0-smoke.mjs` / `apps/mobile` | 0 | 35baseline IA/sourcechecks پاس. (0.07s) |
| T07 | `node --test tools/dev/local.test.mjs` / `.` | 0 | 3pass؛tempfixture با cleanup،نه DB عملی. (0.11s) |
| T08 | `pnpm --filter @nova-bank/api exec jest --runInBand` / `.` | 1 | همان37suite/6pass/31importblock/39assertionpass؛تکرارتستنهپوششجدید. (4.07s) |

T09: `pnpm install --frozen-lockfile --ignore-scripts`،exit0؛1322 packages جزئیات E03؛عدم postinstall تفاوت explicit با CI.
T10: `git -C <isolated> diff --exit-code`،exit0؛کد/lock/configtracked مصرفیهمتغییرنکرده‌اند.
T11: `gh run view 51162022003 --log-failed`،exit1،EOF دریافت log؛metadata/annotationsexit0.
T12: `git diff --check`،exit0درپایان؛چوناسنادجدید untracked اند،diffno-index جداارائهشده.

خلاصهٔ پاک‌سازی‌شدهٔ خطاها:
```text
API typecheck: src/accounts/accounts.service.ts(11,24): TS2339 Property 'account' does not exist on type 'PrismaService'.
API Jest: Cannot find module '.prisma/client/default' from @prisma/client/default.js
Test Suites: 31 failed, 6 passed, 37 total; Tests: 39 passed, 39 total
API build: Found 291 error(s).
Remote typecheck annotation: Cannot find module '@nova-bank/types' / '@nova-bank/validation'.
Remote build/test: exit code 1 observed; complete log inaccessible.
```

### نتیجهٔ هر package/task

| بسته | lint | typecheck | test | build |
|---|---|---|---|---|
| config/localization/types/validation (۴بسته) | فاقد script | هر۴پاس | فاقد script | هر۴پاس |
| api | exit0؛414warning | exit2 | exit1؛6pass/31blocked | exit1؛291diagnostic |
| mobile | exit0؛33warning | پاس | root فاقد script؛T05 جدا75pass | فاقد script؛export/native NOT RUN |
| root | recursionexit0 | recursionexit2 | recursionexit1 | recursionexit1 |
| tools/local-runtime | بیرون workspace | بیرون workspace | NOT RUN؛browser/DB/session نیست | تعریفنشده |

## پیوست B — census و mapping تمام route ها

تمام file:line هادر SHA M هستند. نقش/layout/alias بهجای feature قبولیشمارشنمی‌شود. UI همه UNVERIFIED است.
Column ID زنجیرهٔ source/API/DB بالادر Board رابه route پیوندمی‌دهد؛«بدون نگاشت» صریحاًثبت می‌شود.

| route file:line در apps/mobile/app | نقش/مقصد | IDs | actual UI |
|---|---|---|---|
| `(auth)/login/index.tsx:1` | composition؛ featureimport را دنبال کنید | V15 | UNVERIFIED؛ NOT RUN |
| `(auth)/register/index.tsx:1` | composition؛ featureimport را دنبال کنید | V15 | UNVERIFIED؛ NOT RUN |
| `(tabs)/_layout.tsx:1` | layout | F20,V15 | UNVERIFIED؛ NOT RUN |
| `(tabs)/ai.tsx:1` | composition؛ featureimport را دنبال کنید | F15–F19,V13 | UNVERIFIED؛ NOT RUN |
| `(tabs)/credit.tsx:1` | alias → ./lending | F14,V07 | UNVERIFIED؛ NOT RUN |
| `(tabs)/dashboard.tsx:1` | composition؛ featureimport را دنبال کنید | F01,F02 | UNVERIFIED؛ NOT RUN |
| `(tabs)/grow.tsx:1` | composition؛ featureimport را دنبال کنید | F12,F13,V06 | UNVERIFIED؛ NOT RUN |
| `(tabs)/home.tsx:1` | composition؛ featureimport را دنبال کنید | F01,F02 | UNVERIFIED؛ NOT RUN |
| `(tabs)/lending.tsx:1` | composition؛ featureimport را دنبال کنید | F14,V07 | UNVERIFIED؛ NOT RUN |
| `(tabs)/money.tsx:1` | composition؛ featureimport را دنبال کنید | F03–F11,V01 | UNVERIFIED؛ NOT RUN |
| `(tabs)/pay.tsx:1` | composition؛ featureimport را دنبال کنید | V03–V05 | UNVERIFIED؛ NOT RUN |
| `_layout.tsx:1` | layout | F20,V15 | UNVERIFIED؛ NOT RUN |
| `analytics/index.tsx:1` | composition؛ featureimport را دنبال کنید | F10/V06 (تابع مقصد) | UNVERIFIED؛ NOT RUN |
| `budgets/[id]/edit.tsx:1` | composition؛ featureimport را دنبال کنید | F12 | UNVERIFIED؛ NOT RUN |
| `budgets/[id].tsx:1` | composition؛ featureimport را دنبال کنید | F12 | UNVERIFIED؛ NOT RUN |
| `budgets/index.tsx:1` | composition؛ featureimport را دنبال کنید | F12 | UNVERIFIED؛ NOT RUN |
| `budgets/new.tsx:1` | composition؛ featureimport را دنبال کنید | F12 | UNVERIFIED؛ NOT RUN |
| `credit/application.tsx:1` | alias → ../lending/application/new | V07 | UNVERIFIED؛ NOT RUN |
| `credit/applications.tsx:1` | alias → ../lending/applications | V07 | UNVERIFIED؛ NOT RUN |
| `credit/eligibility.tsx:1` | alias → ../lending/eligibility | V07 | UNVERIFIED؛ NOT RUN |
| `credit/financial-health.tsx:1` | placeholder | V07 | UNVERIFIED؛ NOT RUN |
| `credit/loans/[loanId]/index.tsx:1` | alias → ../../../lending/loan/[loanId] | V07 | UNVERIFIED؛ NOT RUN |
| `credit/loans/[loanId]/installments.tsx:1` | placeholder | V07 | UNVERIFIED؛ NOT RUN |
| `credit/loans/[loanId]/pay.tsx:1` | alias → ../../../lending/loan/[loanId]/pay | V07 | UNVERIFIED؛ NOT RUN |
| `credit/loans/index.tsx:1` | alias → ../../lending/my-loans | V07 | UNVERIFIED؛ NOT RUN |
| `credit/products.tsx:1` | alias → ../lending/products | V07 | UNVERIFIED؛ NOT RUN |
| `credit/score-history.tsx:1` | placeholder | V07 | UNVERIFIED؛ NOT RUN |
| `credit/score.tsx:1` | placeholder | V07 | UNVERIFIED؛ NOT RUN |
| `goals/[id]/edit.tsx:1` | composition؛ featureimport را دنبال کنید | F13 | UNVERIFIED؛ NOT RUN |
| `goals/[id].tsx:1` | composition؛ featureimport را دنبال کنید | F13 | UNVERIFIED؛ NOT RUN |
| `goals/index.tsx:1` | composition؛ featureimport را دنبال کنید | F13 | UNVERIFIED؛ NOT RUN |
| `goals/new.tsx:1` | composition؛ featureimport را دنبال کنید | F13 | UNVERIFIED؛ NOT RUN |
| `grow/assets/[id].tsx:1` | alias → ../../investments/asset/[id] | V06 | UNVERIFIED؛ NOT RUN |
| `grow/budgets/[id]/edit.tsx:1` | alias → ../../../budgets/[id]/edit | F12 | UNVERIFIED؛ NOT RUN |
| `grow/budgets/[id].tsx:1` | alias → ../../budgets/[id] | F12 | UNVERIFIED؛ NOT RUN |
| `grow/budgets/index.tsx:1` | alias → ../../budgets | F12 | UNVERIFIED؛ NOT RUN |
| `grow/budgets/new.tsx:1` | alias → ../../budgets/new | F12 | UNVERIFIED؛ NOT RUN |
| `grow/goals/[goalId]/edit.tsx:1` | alias → ../../../goals/[id]/edit | F13 | UNVERIFIED؛ NOT RUN |
| `grow/goals/[goalId].tsx:1` | alias → ../../goals/[id] | F13 | UNVERIFIED؛ NOT RUN |
| `grow/goals/index.tsx:1` | alias → ../../goals | F13 | UNVERIFIED؛ NOT RUN |
| `grow/goals/new.tsx:1` | alias → ../../goals/new | F13 | UNVERIFIED؛ NOT RUN |
| `grow/investments/accounts/index.tsx:1` | alias → ../../../investments/accounts | F03 | UNVERIFIED؛ NOT RUN |
| `grow/investments/holdings/index.tsx:1` | alias → ../../../investments/holdings | V06 | UNVERIFIED؛ NOT RUN |
| `grow/investments/transactions/index.tsx:1` | alias → ../../../investments/transactions | F06,F07 | UNVERIFIED؛ NOT RUN |
| `grow/investments/watchlists/index.tsx:1` | alias → ../../../investments/watchlists | V06 | UNVERIFIED؛ NOT RUN |
| `grow/portfolio.tsx:1` | alias → ../investments | V06 | UNVERIFIED؛ NOT RUN |
| `grow/wealth-analytics.tsx:1` | alias → ../investments/analytics | F10/V06 (تابع مقصد) | UNVERIFIED؛ NOT RUN |
| `index.tsx:1` | composition؛ featureimport را دنبال کنید | F20,V15 | UNVERIFIED؛ NOT RUN |
| `investments/accounts/index.tsx:1` | composition؛ featureimport را دنبال کنید | F03 | UNVERIFIED؛ NOT RUN |
| `investments/analytics/index.tsx:1` | composition؛ featureimport را دنبال کنید | F10/V06 (تابع مقصد) | UNVERIFIED؛ NOT RUN |
| `investments/asset/[id].tsx:1` | composition؛ featureimport را دنبال کنید | V06 | UNVERIFIED؛ NOT RUN |
| `investments/holdings/index.tsx:1` | composition؛ featureimport را دنبال کنید | V06 | UNVERIFIED؛ NOT RUN |
| `investments/index.tsx:1` | composition؛ featureimport را دنبال کنید | V06 | UNVERIFIED؛ NOT RUN |
| `investments/transactions/index.tsx:1` | composition؛ featureimport را دنبال کنید | F06,F07 | UNVERIFIED؛ NOT RUN |
| `investments/watchlists/index.tsx:1` | composition؛ featureimport را دنبال کنید | V06 | UNVERIFIED؛ NOT RUN |
| `lending/application/new.tsx:1` | composition؛ featureimport را دنبال کنید | F14,V07 | UNVERIFIED؛ NOT RUN |
| `lending/applications.tsx:1` | composition؛ featureimport را دنبال کنید | F14,V07 | UNVERIFIED؛ NOT RUN |
| `lending/eligibility.tsx:1` | composition؛ featureimport را دنبال کنید | F14,V07 | UNVERIFIED؛ NOT RUN |
| `lending/loan/[loanId]/index.tsx:1` | composition؛ featureimport را دنبال کنید | F14,V07 | UNVERIFIED؛ NOT RUN |
| `lending/loan/[loanId]/pay.tsx:1` | composition؛ featureimport را دنبال کنید | F14,V07 | UNVERIFIED؛ NOT RUN |
| `lending/my-loans.tsx:1` | composition؛ featureimport را دنبال کنید | F14,V07 | UNVERIFIED؛ NOT RUN |
| `lending/products.tsx:1` | composition؛ featureimport را دنبال کنید | F14,V07 | UNVERIFIED؛ NOT RUN |
| `money/accounts/[id].tsx:1` | composition؛ featureimport را دنبال کنید | F03 | UNVERIFIED؛ NOT RUN |
| `money/accounts/new.tsx:1` | composition؛ featureimport را دنبال کنید | F03 | UNVERIFIED؛ NOT RUN |
| `money/accounts.tsx:1` | composition؛ featureimport را دنبال کنید | F03 | UNVERIFIED؛ NOT RUN |
| `money/cards/[id].tsx:1` | composition؛ featureimport را دنبال کنید | F04,F05 | UNVERIFIED؛ NOT RUN |
| `money/cards/new.tsx:1` | composition؛ featureimport را دنبال کنید | F04,F05 | UNVERIFIED؛ NOT RUN |
| `money/cards.tsx:1` | composition؛ featureimport را دنبال کنید | F04,F05 | UNVERIFIED؛ NOT RUN |
| `money/cash-flow.tsx:1` | composition؛ featureimport را دنبال کنید | F09 | UNVERIFIED؛ NOT RUN |
| `money/categories.tsx:1` | composition؛ featureimport را دنبال کنید | F09 | UNVERIFIED؛ NOT RUN |
| `money/connected-banks.tsx:1` | composition؛ featureimport را دنبال کنید | V01,V02 | UNVERIFIED؛ NOT RUN |
| `money/reports.tsx:1` | composition؛ featureimport را دنبال کنید | F10 | UNVERIFIED؛ NOT RUN |
| `money/transactions/[id].tsx:1` | composition؛ featureimport را دنبال کنید | F06,F07 | UNVERIFIED؛ NOT RUN |
| `money/transactions.tsx:1` | composition؛ featureimport را دنبال کنید | F06,F07 | UNVERIFIED؛ NOT RUN |
| `notifications/[id].tsx:1` | composition؛ featureimport را دنبال کنید | V11 | UNVERIFIED؛ NOT RUN |
| `notifications/index.tsx:1` | composition؛ featureimport را دنبال کنید | V11 | UNVERIFIED؛ NOT RUN |
| `notifications/preferences.tsx:1` | composition؛ featureimport را دنبال کنید | V11 | UNVERIFIED؛ NOT RUN |
| `pay/beneficiaries.tsx:1` | placeholder | V04 | UNVERIFIED؛ NOT RUN |
| `pay/history/[paymentId].tsx:1` | alias → ../../payments/[id] | V03–V05 | UNVERIFIED؛ NOT RUN |
| `pay/history/index.tsx:1` | alias → ../../payments | V03–V05 | UNVERIFIED؛ NOT RUN |
| `pay/scheduled.tsx:1` | placeholder | V04 | UNVERIFIED؛ NOT RUN |
| `pay/send.tsx:1` | alias → ../payments/new | V03–V05 | UNVERIFIED؛ NOT RUN |
| `pay/templates.tsx:1` | placeholder | V04 | UNVERIFIED؛ NOT RUN |
| `pay/transfer.tsx:1` | placeholder | F07,V03 | UNVERIFIED؛ NOT RUN |
| `payments/[id].tsx:1` | composition؛ featureimport را دنبال کنید | V03,V05 | UNVERIFIED؛ NOT RUN |
| `payments/index.tsx:1` | composition؛ featureimport را دنبال کنید | V03,V05 | UNVERIFIED؛ NOT RUN |
| `payments/new.tsx:1` | composition؛ featureimport را دنبال کنید | V03,V05 | UNVERIFIED؛ NOT RUN |
| `profile/index.tsx:1` | composition؛ featureimport را دنبال کنید | F01,V15 | UNVERIFIED؛ NOT RUN |
| `search.tsx:1` | placeholder | F20 | UNVERIFIED؛ NOT RUN |

## پیوست C — کنترلر، guard و قرارداد

تمام controller هادر M. DTO/schema داشتنبه‌معنای enforcement نیست؛ main.tsglobalpipe نمی‌بندد. response های F07/F09/F10در E06–E09و Board صریح‌اند.

| Controller:file:line | base / method:line | guard | IDs |
|---|---|---|---|
| `apps/api/src/accounts/accounts.controller.ts:1` | 'accounts'؛ 12:@Get(); 13:@Get(':id'); 14:@Post(); 15:@Patch(':id'); 16:@Delete(':id') | JwtAuthGuard | F03 |
| `apps/api/src/ai/ai.controller.ts:1` | 'ai'؛ 14:@Post('chat'); 30:@Post('confirm'); 42:@Get('conversations'); 47:@Get('conversations/:id'); 52:@Get('agents'); 57:@Get('health') | JwtAuthGuard | F15–F19,V13 |
| `apps/api/src/auth/auth.controller.ts:1` | 'auth'؛ 23:@Post('register'); 28:@Post('login'); 34:@Post('refresh'); 40:@Post('logout') | JwtAuthGuard | V15 |
| `apps/api/src/banks/banks.controller.ts:1` | 'banks'؛ 10:@Get(); 11:@Get(':id') | JwtAuthGuard | V01,V02 |
| `apps/api/src/beneficiaries/beneficiaries.controller.ts:1` | 'beneficiaries'؛ 12:@Get(); 16:@Get(':id'); 20:@Post(); 24:@Delete(':id'); 28:@Patch(':id') | JwtAuthGuard | V04 |
| `apps/api/src/budgets/budgets.controller.ts:1` | 'budgets'؛ 13:@Get(); 17:@Get(':id'); 21:@Post(); 25:@Post(':id/allocations'); 29:@Patch(':id'); 33:@Delete(':id') | JwtAuthGuard | F12 |
| `apps/api/src/cards/cards.controller.ts:1` | 'cards'؛ 12:@Get(); 13:@Get(':id'); 14:@Post(); 15:@Patch(':id'); 16:@Delete(':id') | JwtAuthGuard | F04,F05 |
| `apps/api/src/categories/categories.controller.ts:1` | 'categories'؛ 11:@Get(); 15:@Post() | JwtAuthGuard | F09 |
| `apps/api/src/credit/credit.controller.ts:1` | 'credit'؛ 20:@Get('profile'); 25:@Get('score'); 30:@Get('score-history'); 36:@Get('eligibility'); 49:@Get('financial-health'); 84:@Get('audit') | JwtAuthGuard | V07 |
| `apps/api/src/goals/goals.controller.ts:1` | 'goals'؛ 13:@Get(); 17:@Get(':id'); 21:@Post(); 25:@Patch(':id'); 29:@Delete(':id'); 33:@Post(':id/progress') | JwtAuthGuard | F13 |
| `apps/api/src/health/health.controller.ts:1` | 'health'؛ 8:@Get() | بدون این marker؛ بررسی context | V15 / بستر؛ UI مستقل نگاشت نشده |
| `apps/api/src/idempotency-keys/idempotency-keys.controller.ts:1` | 'idempotency-keys'؛ 10:@Get(':key') | JwtAuthGuard | F07,V05 |
| `apps/api/src/investments/assets.controller.ts:1` | 'investments/assets'؛ 10:@Get(); 14:@Get(':id') | JwtAuthGuard | V06 |
| `apps/api/src/investments/holdings.controller.ts:1` | 'investments/holdings'؛ 10:@Get(); 14:@Get(':id') | JwtAuthGuard | V06 |
| `apps/api/src/investments/investment-accounts.controller.ts:1` | 'investments/accounts'؛ 12:@Get(); 16:@Get(':id'); 20:@Post(); 24:@Patch(':id'); 28:@Delete(':id') | JwtAuthGuard | V06 |
| `apps/api/src/investments/investment-transactions.controller.ts:1` | 'investments/transactions'؛ 10:@Get(); 14:@Get(':id'); 18:@Post() | JwtAuthGuard | V06 |
| `apps/api/src/investments/portfolio.controller.ts:1` | 'investments/portfolio'؛ 10:@Get(); 14:@Get('overview'); 18:@Get('holdings'); 22:@Get('performance'); 26:@Get('allocation') | JwtAuthGuard | V06 |
| `apps/api/src/investments/watchlists.controller.ts:1` | 'investments/watchlists'؛ 10:@Get(); 14:@Get(':id'); 18:@Post(); 22:@Patch(':id'); 26:@Delete(':id'); 30:@Post(':id/assets'); 34:@Delete(':id/assets/:assetId') | JwtAuthGuard | V06 |
| `apps/api/src/lending/loan-applications.controller.ts:1` | 'loan-applications'؛ 12:@Get(); 17:@Get(':id'); 22:@Post(); 27:@Patch(':id'); 32:@Post(':id/submit'); 38:@Post(':id/review'); 45:@Post(':id/cancel') | JwtAuthGuard | F14,V07 |
| `apps/api/src/lending/loan-installments.controller.ts:1` | 'loan-installments'؛ 10:@Get(); 15:@Get(':id') | JwtAuthGuard | F14,V07 |
| `apps/api/src/lending/loan-payments.controller.ts:1` | 'loan-payments'؛ 10:@Get(); 19:@Get(':id') | JwtAuthGuard | F14,V07 |
| `apps/api/src/lending/loan-products.controller.ts:1` | 'loan-products'؛ 11:@Get(); 16:@Get(':id'); 21:@Post(); 26:@Patch(':id'); 31:@Delete(':id'); 36:@Get(':id/estimate') | JwtAuthGuard | F14,V07 |
| `apps/api/src/lending/loans.controller.ts:1` | 'loans'؛ 11:@Get(); 16:@Get(':id'); 21:@Post(':id/activate'); 27:@Get(':id/installments'); 32:@Post(':id/pay'); 43:@Get(':id/default') | JwtAuthGuard | F14,V07 |
| `apps/api/src/notification-preferences/notification-preferences.controller.ts:1` | 'notifications/preferences'؛ 10:@Get(); 14:@Patch() | JwtAuthGuard | V11 |
| `apps/api/src/notifications/notifications.controller.ts:1` | 'notifications'؛ 10:@Get(); 14:@Get(':id'); 18:@Patch(':id/read'); 22:@Patch('read-all'); 26:@Delete(':id') | JwtAuthGuard | V11 |
| `apps/api/src/payment-executions/payment-executions.controller.ts:1` | 'payment-executions'؛ 10:@Get('payment/:paymentId'); 14:@Get('scheduled/:scheduledPaymentId') | JwtAuthGuard | V05 |
| `apps/api/src/payment-templates/payment-templates.controller.ts:1` | 'payment-templates'؛ 12:@Get(); 16:@Get(':id'); 20:@Post(); 24:@Delete(':id'); 28:@Patch(':id') | JwtAuthGuard | V04 |
| `apps/api/src/payments/payments.controller.ts:1` | 'payments'؛ 12:@Get(); 16:@Get(':id'); 20:@Get(':id/audit'); 24:@Post(); 29:@Post(':id/cancel') | JwtAuthGuard | V15 / بستر؛ UI مستقل نگاشت نشده |
| `apps/api/src/recurring-transactions/recurring-transactions.controller.ts:1` | 'recurring-transactions'؛ 12:@Get(); 16:@Get(':id'); 20:@Post(); 24:@Patch(':id'); 28:@Delete(':id') | JwtAuthGuard | F08,F07 |
| `apps/api/src/reports/reports.controller.ts:1` | 'reports'؛ 10:@Get('financial'); 15:@Get('summary'); 20:@Get('income-expense'); 25:@Get('by-category'); 30:@Get('overview'); 35:@Get('trends'); 40:@Get('category-breakdown'); 45:@Get('budget-performance'); 50:@Get('goal-progress') | JwtAuthGuard | F10,F16 |
| `apps/api/src/scheduled-payments/scheduled-payments.controller.ts:1` | 'scheduled-payments'؛ 12:@Get(); 16:@Get(':id'); 20:@Post(); 24:@Patch(':id/pause'); 28:@Patch(':id/resume'); 32:@Delete(':id'); 36:@Patch(':id') | JwtAuthGuard | V04 |
| `apps/api/src/transactions/transactions.controller.ts:1` | 'transactions'؛ 12:@Get(); 16:@Get(':id'); 20:@Post(); 24:@Patch(':id'); 28:@Delete(':id') | JwtAuthGuard | F06,F07 |
| `apps/api/src/transfers/transfers.controller.ts:1` | 'transfers'؛ 11:@Get(); 15:@Get(':id'); 19:@Post() | JwtAuthGuard | F07 |
| `apps/api/src/users/users.controller.ts:1` | 'users'؛ 11:@Get('me'); 16:@Patch('me') | JwtAuthGuard | F01,V15 |

## پیوست D — مدل‌ها/قیود/مهاجرت

همه در M:`apps/api/prisma/schema.prisma`؛ no runtimeDBreview. ownershipmarker و index فقطساختارند.

| Model:line | Owner/parent | قیود unique/index (تعداد declaration) | IDs |
|---|---|---|---|
| `User:82` | مرجع/رابطه غیرمستقیم | 2unique؛2index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `Session:132` | userId | 1unique؛2index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `Device:149` | userId | 2unique؛1index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `Bank:167` | مرجع/رابطه غیرمستقیم | 1unique؛1index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `Account:181` | userId | 0unique؛3index | F03 |
| `Card:209` | userId, accountId | 0unique؛3index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `Category:228` | userId | 0unique؛3index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `Transaction:250` | userId, accountId | 0unique؛5index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `Transfer:273` | userId | 0unique؛4index | F07 |
| `RecurringTransaction:296` | userId, accountId | 0unique؛4index | F08,F07 |
| `Budget:323` | userId | 1unique؛4index | F12 |
| `BudgetAllocation:354` | userId | 1unique؛2index | F12 |
| `Goal:373` | userId | 0unique؛2index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `Notification:439` | userId | 0unique؛4index | V11 |
| `NotificationPreference:459` | userId | 1unique؛0index | V11 |
| `AIConversation:511` | userId | 0unique؛4index | F15,F19 |
| `AIMessage:532` | conversationId | 0unique؛2index | F15,F19 |
| `AIAgentExecution:548` | conversationId | 0unique؛3index | F15,F19 |
| `AIToolExecution:569` | executionId | 0unique؛3index | F15,F19 |
| `InvestmentAccount:623` | userId | 0unique؛3index | F03 |
| `Asset:646` | مرجع/رابطه غیرمستقیم | 3unique؛3index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `Holding:668` | userId, accountId | 2unique؛4index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `InvestmentTransaction:694` | userId, accountId | 0unique؛4index | V06 |
| `Watchlist:721` | userId | 2unique؛2index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `WatchlistItem:738` | userId, accountId | 2unique؛3index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `Beneficiary:758` | userId | 2unique؛2index | V04 |
| `PaymentTemplate:778` | userId | 0unique؛2index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `Payment:801` | userId | 1unique؛5index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `ScheduledPayment:833` | userId | 0unique؛3index | V04 |
| `PaymentExecution:864` | userId | 0unique؛4index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `IdempotencyKey:887` | userId | 1unique؛3index | F07,V05 |
| `PaymentAudit:904` | userId | 0unique؛2index | V15 / بستر؛ UI مستقل نگاشت نشده |
| `CreditProfile:977` | userId | 1unique؛3index | V07 |
| `CreditScoreHistory:999` | userId | 0unique؛3index | V07 |
| `LoanProduct:1017` | userId | 0unique؛3index | F14,V07 |
| `LoanApplication:1043` | userId | 0unique؛4index | F14,V07 |
| `Loan:1074` | userId | 1unique؛4index | F14,V07 |
| `LoanInstallment:1102` | userId | 0unique؛5index | F14,V07 |
| `LoanPayment:1129` | userId | 0unique؛5index | F14,V07 |
| `CreditAudit:1154` | userId | 0unique؛4index | V07 |

تمام migration های tracked،هیچ‌کداماجرانشدند:
- M:`apps/api/prisma/migrations/0.2.4_add_budgets_goals/migration.sql:1–392`؛ DDL خواندهشد؛ trigger حسابداری/ownerCHECK پیدانشد.
- M:`apps/api/prisma/migrations/0.2.5_add_notifications/migration.sql:1–55`؛ DDL خواندهشد؛ trigger حسابداری/ownerCHECK پیدانشد.
- M:`apps/api/prisma/migrations/0.3.0_add_ai_platform/migration.sql:1–125`؛ DDL خواندهشد؛ trigger حسابداری/ownerCHECK پیدانشد.
- M:`apps/api/prisma/migrations/0.4.0_add_investment_platform/migration.sql:1–227`؛ DDL خواندهشد؛ trigger حسابداری/ownerCHECK پیدانشد.
- M:`apps/api/prisma/migrations/0.5.0_add_payments_platform/migration.sql:1–256`؛ DDL خواندهشد؛ trigger حسابداری/ownerCHECK پیدانشد.
- M:`apps/api/prisma/migrations/0.6.0_add_credit_lending_platform/migration.sql:1–321`؛ DDL خواندهشد؛ trigger حسابداری/ownerCHECK پیدانشد.
- M:`apps/api/prisma/migrations/0.7.0_add_budget_allocations/migration.sql:1–26`؛ DDL خواندهشد؛ trigger حسابداری/ownerCHECK پیدانشد.

## پیوست E — components/services/DTO/tests/AI manifests

فهرستتمامفایل‌های tracked درگروه‌هایزیر؛خط۱هر file در M نقطهٔوروداست،نهاثبات review معناییتمامخطوط.

### UI components (53)

- M:`apps/mobile/components/AppTypography.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/categoriesCashFlow/CashFlowScreen.tsx:1` → F09؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/categoriesCashFlow/CategoriesScreen.tsx:1` → F09؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/categoriesCashFlow/CategoryRows.tsx:1` → F09؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/categoriesCashFlow/MoneyInsightsUI.tsx:1` → F09؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/home/HomeAccountsSection.tsx:1` → F01,F02؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/home/HomeCreditPreview.tsx:1` → F01,F02؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/home/HomeFinanceSection.tsx:1` → F01,F02؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/home/HomeFinancialOverview.tsx:1` → F01,F02؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/home/HomeGoalsSection.tsx:1` → F01,F02؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/home/HomeProfileStatus.tsx:1` → F01,F02؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/home/HomeRecentTransactions.tsx:1` → F01,F02؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/home/HomeShortcuts.tsx:1` → F01,F02؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/home/HomeUnavailableSections.tsx:1` → F01,F02؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/home/HomeWelcome.tsx:1` → F01,F02؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/index.ts:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/money/MoneyModuleUI.tsx:1` → F03,F04,F05؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/money/MoneyRecordCreate.tsx:1` → F03,F04,F05؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/money/MoneyRecordDetail.tsx:1` → F03,F04,F05؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/money/MoneyRecordForm.tsx:1` → F03,F04,F05؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/money/MoneyRecordsList.tsx:1` → F03,F04,F05؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/reports/BankConnectionsScreen.tsx:1` → F10,V01,V02؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/reports/ReportsScreen.tsx:1` → F10,V01,V02؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/transactions/TransactionDetail.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/transactions/TransactionList.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/features/transactions/TransactionUI.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/navigation/DomainShell.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/navigation/GlobalHeader.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/BackButton.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/Glass.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/Glass.types.ts:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/GlassCard.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/GlassInput.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/PrimaryButton.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/SecondaryButton.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/SectionHeader.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/StatCard.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/TabBar.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/index.ts:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/Button.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/Form.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/Icon.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/Input.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/Money.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/Page.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/Progress.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/SectionHeader.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/State.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/Status.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/Surface.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/Typography.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/compat.tsx:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/components/ui/nova/index.ts:1` → F20 / اجزای مشترک؛ source؛ runtime UNVERIFIED.

### Mobile services (18)

- M:`apps/mobile/services/accounts.ts:1` → F03؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/accountsCards.ts:1` → F03؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/ai.ts:1` → بدون نگاشت مستقل؛ نیاز به تصمیم scope؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/api.ts:1` → بدون نگاشت مستقل؛ نیاز به تصمیم scope؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/auth.ts:1` → بدون نگاشت مستقل؛ نیاز به تصمیم scope؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/budgets.ts:1` → F12؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/categoriesCashFlow.ts:1` → F09؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/financialReports.ts:1` → بدون نگاشت مستقل؛ نیاز به تصمیم scope؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/goals.ts:1` → F13؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/homeDashboard.ts:1` → بدون نگاشت مستقل؛ نیاز به تصمیم scope؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/index.ts:1` → بدون نگاشت مستقل؛ نیاز به تصمیم scope؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/investments.ts:1` → V06؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/lending.ts:1` → F14,V07؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/notifications.ts:1` → V11؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/payments.ts:1` → V03,V05؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/reports.ts:1` → F10؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/storage.ts:1` → بدون نگاشت مستقل؛ نیاز به تصمیم scope؛ source؛ runtime UNVERIFIED.
- M:`apps/mobile/services/transactions.ts:1` → F06,F07؛ source؛ runtime UNVERIFIED.

### API services (55)

- M:`apps/api/src/accounts/accounts.service.ts:1` → F03؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/ai.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/gateway/ai-gateway.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/logging/audit-logger.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/memory/conversation-memory.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/orchestrator/agent-orchestrator.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/registry/agent-registry.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/tools/tool-manager.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/auth/auth.service.ts:1` → V15؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/auth/services/password.service.ts:1` → V15؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/auth/services/session.service.ts:1` → V15؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/auth/services/token.service.ts:1` → V15؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/banks/banks.service.ts:1` → V01,V02؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/beneficiaries/beneficiaries.service.ts:1` → V04؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/budgets/budgets.service.ts:1` → F12؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/cards/cards.service.ts:1` → F04,F05؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/categories/categories.service.ts:1` → F09؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/common/config.service.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/common/idempotency.service.ts:1` → F07,V05؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/common/risk-engine.service.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/credit/credit-audit.service.ts:1` → V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/credit/credit-eligibility.service.ts:1` → V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/credit/credit-engine.service.ts:1` → V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/credit/credit-profile.service.ts:1` → V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/credit/credit-score.service.ts:1` → V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/goals/goals.service.ts:1` → F13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/health/health.service.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/idempotency-keys/idempotency-keys.service.ts:1` → F07,V05؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/investments/assets.service.ts:1` → V06؛ runtime UNVERIFIED.
- M:`apps/api/src/investments/holdings.service.ts:1` → V06؛ runtime UNVERIFIED.
- M:`apps/api/src/investments/investment-accounts.service.ts:1` → V06؛ runtime UNVERIFIED.
- M:`apps/api/src/investments/investment-transactions.service.ts:1` → V06؛ runtime UNVERIFIED.
- M:`apps/api/src/investments/portfolio.service.ts:1` → V06؛ runtime UNVERIFIED.
- M:`apps/api/src/investments/watchlists.service.ts:1` → V06؛ runtime UNVERIFIED.
- M:`apps/api/src/lending/loan-applications.service.ts:1` → F14,V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/lending/loan-calculator.service.ts:1` → F14,V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/lending/loan-installments.service.ts:1` → F14,V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/lending/loan-payments.service.ts:1` → F14,V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/lending/loan-products.service.ts:1` → F14,V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/lending/loans.service.ts:1` → F14,V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/lending/overdue-processor.service.ts:1` → F14,V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/notification-preferences/notification-preferences.service.ts:1` → V11؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/notifications/notifications.service.ts:1` → V11؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/payment-executions/payment-executions.service.ts:1` → V05؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/payment-templates/payment-templates.service.ts:1` → V04؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/payments/payments-audit.service.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/payments/payments.service.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/prisma/prisma.service.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/recurring-transactions/recurring-transactions.service.ts:1` → F08,F07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/reports/reports.service.ts:1` → F10,F16؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/scheduled-payments/scheduled-payment-runner.service.ts:1` → V04؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/scheduled-payments/scheduled-payments.service.ts:1` → V04؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/transactions/transactions.service.ts:1` → F06,F07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/transfers/transfers.service.ts:1` → F07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/users/users.service.ts:1` → F01,V15؛ source؛ runtime UNVERIFIED.

### API guards (1)

- M:`apps/api/src/auth/guards/jwt-auth.guard.ts:1` → V15؛ source؛ runtime UNVERIFIED.

### DTO (35)

- M:`apps/api/src/accounts/dto/create-account.dto.ts:1` → F03؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/accounts/dto/update-account.dto.ts:1` → F03؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/dto/chat-request.dto.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/auth/dto/login.dto.ts:1` → V15؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/auth/dto/refresh.dto.ts:1` → V15؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/auth/dto/register.dto.ts:1` → V15؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/beneficiaries/dto/create-beneficiary.dto.ts:1` → V04؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/beneficiaries/dto/update-beneficiary.dto.ts:1` → V04؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/budgets/dto/create-budget-allocation.dto.ts:1` → F12؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/budgets/dto/create-budget.dto.ts:1` → F12؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/budgets/dto/update-budget.dto.ts:1` → F12؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/cards/dto/create-card.dto.ts:1` → F04,F05؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/cards/dto/update-card.dto.ts:1` → F04,F05؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/categories/dto/create-category.dto.ts:1` → F09؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/goals/dto/create-goal.dto.ts:1` → F13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/goals/dto/goal-progress.dto.ts:1` → F13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/goals/dto/update-goal.dto.ts:1` → F13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/investments/dto/asset.dto.ts:1` → V06؛ runtime UNVERIFIED.
- M:`apps/api/src/investments/dto/holding.dto.ts:1` → V06؛ runtime UNVERIFIED.
- M:`apps/api/src/investments/dto/investment-account.dto.ts:1` → V06؛ runtime UNVERIFIED.
- M:`apps/api/src/investments/dto/transaction.dto.ts:1` → V06؛ runtime UNVERIFIED.
- M:`apps/api/src/investments/dto/watchlist.dto.ts:1` → V06؛ runtime UNVERIFIED.
- M:`apps/api/src/lending/dto/create-loan-application.dto.ts:1` → F14,V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/lending/dto/create-loan-product.dto.ts:1` → F14,V07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/payment-templates/dto/create-payment-template.dto.ts:1` → V04؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/payment-templates/dto/update-payment-template.dto.ts:1` → V04؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/payments/dto/create-payment.dto.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/recurring-transactions/dto/create-recurring-transaction.dto.ts:1` → F08,F07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/recurring-transactions/dto/update-recurring-transaction.dto.ts:1` → F08,F07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/scheduled-payments/dto/create-scheduled-payment.dto.ts:1` → V04؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/scheduled-payments/dto/update-scheduled-payment.dto.ts:1` → V04؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/transactions/dto/create-transaction.dto.ts:1` → F06,F07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/transactions/dto/update-transaction.dto.ts:1` → F06,F07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/transfers/dto/create-transfer.dto.ts:1` → F07؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/users/dto/update-profile.dto.ts:1` → F01,V15؛ source؛ runtime UNVERIFIED.

### API tests (37)

- M:`apps/api/test/agent-orchestrator.service.spec.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ BLOCKED import/setup.
- M:`apps/api/test/agent-registry.service.spec.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ PASS assertions.
- M:`apps/api/test/ai-gateway.service.spec.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ PASS assertions.
- M:`apps/api/test/ai-security.spec.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ BLOCKED import/setup.
- M:`apps/api/test/ai.controller.spec.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ BLOCKED import/setup.
- M:`apps/api/test/auth.controller.spec.ts:1` → V15؛ BLOCKED import/setup.
- M:`apps/api/test/auth.service.spec.ts:1` → V15؛ BLOCKED import/setup.
- M:`apps/api/test/beneficiaries.service.spec.ts:1` → V04؛ BLOCKED import/setup.
- M:`apps/api/test/budgets.controller.spec.ts:1` → F12؛ BLOCKED import/setup.
- M:`apps/api/test/budgets.service.spec.ts:1` → F12؛ BLOCKED import/setup.
- M:`apps/api/test/credit-eligibility.service.spec.ts:1` → V07؛ BLOCKED import/setup.
- M:`apps/api/test/credit-engine.service.spec.ts:1` → V07؛ BLOCKED import/setup.
- M:`apps/api/test/credit-profile.service.spec.ts:1` → V07؛ BLOCKED import/setup.
- M:`apps/api/test/financial-report-service.spec.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ PASS assertions.
- M:`apps/api/test/financial-report.spec.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ PASS assertions.
- M:`apps/api/test/goals.controller.spec.ts:1` → F13؛ BLOCKED import/setup.
- M:`apps/api/test/goals.service.spec.ts:1` → F13؛ BLOCKED import/setup.
- M:`apps/api/test/health.spec.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ BLOCKED import/setup.
- M:`apps/api/test/holdings.service.spec.ts:1` → V06؛ BLOCKED import/setup.
- M:`apps/api/test/idempotency.service.spec.ts:1` → F07,V05؛ BLOCKED import/setup.
- M:`apps/api/test/investment-accounts.service.spec.ts:1` → V06؛ BLOCKED import/setup.
- M:`apps/api/test/investment-security.spec.ts:1` → V06؛ BLOCKED import/setup.
- M:`apps/api/test/investment-transactions.service.spec.ts:1` → V06؛ BLOCKED import/setup.
- M:`apps/api/test/loan-calculator.service.spec.ts:1` → F14,V07؛ PASS assertions.
- M:`apps/api/test/notification-preferences.controller.spec.ts:1` → V11؛ BLOCKED import/setup.
- M:`apps/api/test/notifications.controller.spec.ts:1` → V11؛ BLOCKED import/setup.
- M:`apps/api/test/notifications.service.spec.ts:1` → V11؛ BLOCKED import/setup.
- M:`apps/api/test/payments.service.spec.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ BLOCKED import/setup.
- M:`apps/api/test/portfolio.service.spec.ts:1` → V06؛ BLOCKED import/setup.
- M:`apps/api/test/reports.controller.spec.ts:1` → F10,F16؛ BLOCKED import/setup.
- M:`apps/api/test/reports.service.spec.ts:1` → F10,F16؛ BLOCKED import/setup.
- M:`apps/api/test/risk-engine.service.spec.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ PASS assertions.
- M:`apps/api/test/scheduled-payments.service.spec.ts:1` → V04؛ BLOCKED import/setup.
- M:`apps/api/test/tool-manager.service.spec.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ BLOCKED import/setup.
- M:`apps/api/test/users.service.spec.ts:1` → F01,V15؛ BLOCKED import/setup.
- M:`apps/api/test/watchlists.service.spec.ts:1` → V06؛ BLOCKED import/setup.
- M:`apps/api/test/wave0-contracts.spec.ts:1` → V15 / بستر؛ UI مستقل نگاشت نشده؛ BLOCKED import/setup.

### Mobile tests (7)

- M:`apps/mobile/tests/accounts-cards.test.mjs:1` → F03؛ T05/T06.
- M:`apps/mobile/tests/categories-cash-flow.test.mjs:1` → F09؛ T05/T06.
- M:`apps/mobile/tests/financial-reports.test.mjs:1` → F10؛ T05/T06.
- M:`apps/mobile/tests/home-finance.test.mjs:1` → بدون نگاشت مستقل؛ نیاز به تصمیم scope؛ T05/T06.
- M:`apps/mobile/tests/home-foundation.test.mjs:1` → بدون نگاشت مستقل؛ نیاز به تصمیم scope؛ T05/T06.
- M:`apps/mobile/tests/transactions.test.mjs:1` → F06,F07؛ T05/T06.
- M:`apps/mobile/tests/wave0-smoke.mjs:1` → بدون نگاشت مستقل؛ نیاز به تصمیم scope؛ T06.

### Browser specs (7)

- M:`tools/local-runtime/specs/accounts-cards.spec.cjs:1` → F03؛ NOT RUN.
- M:`tools/local-runtime/specs/categories-cash-flow.spec.cjs:1` → F09؛ NOT RUN.
- M:`tools/local-runtime/specs/home-command-center.spec.cjs:1` → بدون نگاشت مستقل؛ نیاز به تصمیم scope؛ NOT RUN.
- M:`tools/local-runtime/specs/home-foundation.spec.cjs:1` → بدون نگاشت مستقل؛ نیاز به تصمیم scope؛ NOT RUN.
- M:`tools/local-runtime/specs/navigation.spec.cjs:1` → بدون نگاشت مستقل؛ نیاز به تصمیم scope؛ NOT RUN.
- M:`tools/local-runtime/specs/reports-banks.spec.cjs:1` → F10؛ NOT RUN.
- M:`tools/local-runtime/specs/transactions.spec.cjs:1` → F06,F07؛ NOT RUN.

### AI tools/adapters/registry (24)

- M:`apps/api/src/ai/ai.controller.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/ai.module.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/ai.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/dto/chat-request.dto.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/gateway/adapters/http-provider.adapter.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/gateway/adapters/mock-provider.adapter.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/gateway/ai-gateway.module.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/gateway/ai-gateway.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/gateway/index.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/gateway/interfaces/provider-adapter.interface.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/logging/audit-log.module.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/logging/audit-logger.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/memory/conversation-memory.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/memory/memory.module.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/orchestrator/agent-orchestrator.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/orchestrator/index.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/orchestrator/orchestrator.module.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/registry/agent-registry.module.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/registry/agent-registry.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/registry/agents/financial-assistant.agent.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/registry/index.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/tools/interfaces/tool-execution-context.interface.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/tools/tool-manager.module.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.
- M:`apps/api/src/ai/tools/tool-manager.service.ts:1` → F15–F19,V13؛ source؛ runtime UNVERIFIED.

## پیوست F — مخرج پوشش/حذف‌شده‌ها

- ۳۸ parentID متنمالک، 116جزءپذیرشثبتشد؛ صفر VERIFIED وهمهتیک‌هاباز.
- 89routeTSX: 26alias باالگوی defaultreexport، 2layout؛بقیه composition/placeholder،نه89feature.
- 34controller؛146handlerdecorator؛40Prismamodel؛۷migration. این census نه APIintegration قبولیشده.
- UI components: 53فایل.
- Mobile services: 18فایل.
- API services: 55فایل.
- API guards: 1فایل.
- DTO: 35فایل.
- API tests: 37فایل.
- Mobile tests: 7فایل.
- Browser specs: 7فایل.
- AI tools/adapters/registry: 24فایل.
- خارجازپذیرشاجرایی:تمام UIrender/native،API واقعی/DB-A/B/financialconcurrency/provider/paidAI،اصل PDF و۲۶AC مفقود. no branch/tag/privateapproval ناموجود حدس‌زده‌نشد.

### اسناد مبنا و حدود خواندن

تماممحتوایفایل‌هایزیرهمراه mainmigrationplan برای census/historyread شد؛ارجاع‌هایادعایمعنایی E02–E19متمرکزند.فهرستخواندنماشینیادعای review انسانیتمامجزئیاتنیست.
- M:`docs/NOVA_MASTER_EXECUTION_BOARD.md:1–974`؛ SHA256 `13432b95b9691927`.
- M:`docs/architecture/sprint-0.1-blueprint.md:1–38`؛ SHA256 `7c83c6c5c843c86d`.
- M:`docs/architecture/sprint-1.0-authentication.md:1–96`؛ SHA256 `9cddb0a8e018a96a`.
- M:`docs/architecture/sprint-2.3-transfers-recurring-reports.md:1–145`؛ SHA256 `a0d342e5e084c7e1`.
- M:`docs/architecture/sprint-2.4-budgets-goals-analytics.md:1–137`؛ SHA256 `170e27701c03661c`.
- M:`docs/architecture/sprint-2.5-notifications-alerts.md:1–105`؛ SHA256 `67a7339bac1ad17f`.
- M:`docs/architecture/sprint-3.0-ai-architecture.md:1–374`؛ SHA256 `0b2b0572672d3225`.
- M:`docs/ux/NOVA_ACCOUNTS_CARDS_CONTRACT_AUDIT.md:1–37`؛ SHA256 `95ad0d2a877d121b`.
- M:`docs/ux/NOVA_CATEGORIES_CASH_FLOW_CONTRACT_AUDIT.md:1–30`؛ SHA256 `18197e89ee2330c2`.
- M:`docs/ux/NOVA_DESIGN_SYSTEM_SPEC.md:1–356`؛ SHA256 `7e6f352ca06088d3`.
- M:`docs/ux/NOVA_EXECUTION_STATE.md:1–160`؛ SHA256 `518252201ee55748`.
- M:`docs/ux/NOVA_HOME_FINANCIAL_CONTRACT_AUDIT.md:1–32`؛ SHA256 `08e0ef92180eabb3`.
- M:`docs/ux/NOVA_PAGE_BY_PAGE_SPEC.md:1–863`؛ SHA256 `a8aa82d387e18c1e`.
- M:`docs/ux/NOVA_REPORTS_BANK_CONNECTIONS_CONTRACT_AUDIT.md:1–26`؛ SHA256 `6b6f1edf8ec0c252`.
- M:`docs/ux/NOVA_TRANSACTIONS_CONTRACT_AUDIT.md:1–30`؛ SHA256 `c4c03e6df9eb56b2`.
- M:`docs/ux/NOVA_UX_IMPLEMENTATION_PLAN.md:1–887`؛ SHA256 `2d3559673a5d6ef4`.
- M:`docs/ux/NOVA_V1_TARGET_ARCHITECTURE.md:1–638`؛ SHA256 `eb3d505968e6df5d`.

## پیوست G — snapshot نهایی Git و حفظ کار موجود

`git diff --stat` زیر **تغییرات قبلی** ورک‌اسپیس است، نه کار این ممیزی. فایل‌های تازه untracked در این فرمان دیده نمی‌شوند؛ برای آن‌ها `git diff --no-index --stat /dev/null <file>` استفاده شد (exit1 یعنی diff موجود، نه شکست بررسی).

```text
 apps/mobile/app/(auth)/login/index.tsx    |    4 +-
 apps/mobile/app/(auth)/register/index.tsx |    8 +-
 apps/mobile/app/(tabs)/_layout.tsx        |   12 +-
 apps/mobile/components/ui/Glass.tsx       |    2 +-
 apps/mobile/components/ui/GlassInput.tsx  |    2 +-
 apps/mobile/components/ui/nova/Input.tsx  |    2 +-
 apps/mobile/package.json                  |    2 +-
 docs/NOVA_MASTER_EXECUTION_BOARD.md       |   18 +
 docs/ux/NOVA_DESIGN_SYSTEM_SPEC.md        |    5 +
 docs/ux/NOVA_EXECUTION_STATE.md           |   11 +
 docs/ux/NOVA_UX_IMPLEMENTATION_PLAN.md    |   10 +
 pnpm-lock.yaml                            | 2913 ++++++++++++++---------------
 12 files changed, 1459 insertions(+), 1530 deletions(-)
```

`git status --short --untracked-files=all`:

```text
 M apps/mobile/app/(auth)/login/index.tsx
 M apps/mobile/app/(auth)/register/index.tsx
 M apps/mobile/app/(tabs)/_layout.tsx
 M apps/mobile/components/ui/Glass.tsx
 M apps/mobile/components/ui/GlassInput.tsx
 M apps/mobile/components/ui/nova/Input.tsx
 M apps/mobile/package.json
 M docs/NOVA_MASTER_EXECUTION_BOARD.md
 M docs/ux/NOVA_DESIGN_SYSTEM_SPEC.md
 M docs/ux/NOVA_EXECUTION_STATE.md
 M docs/ux/NOVA_UX_IMPLEMENTATION_PLAN.md
 M pnpm-lock.yaml
?? docs/NOVA_AUDIT_EVIDENCE.md
?? docs/NOVA_FEATURE_BOARD.md
?? docs/ux/NOVA_AUTHORITATIVE_26_SPRINT_ROADMAP_AUDIT.md
?? docs/ux/NOVA_FEATURE_INVENTORY.md
?? docs/ux/NOVA_FEATURE_VALIDATION_REPORT.md
?? docs/ux/NOVA_FULL_PROJECT_AUDIT.md
?? docs/ux/NOVA_UI_UX_RECOVERY_AUDIT.md
?? docs/ux/NOVA_V1_ARCHITECTURE_EXPANSION_AUDIT.md
?? docs/ux/NOVA_V1_COMPLETE_IMPLEMENTATION_AUDIT.md
?? docs/ux/NOVA_V1_TARGET_ARCHITECTURE.md
?? tools/dev/EXPO_58_UPGRADE.md
```

checkpoint SHA256: هیچ فایل موجود قبل از این task تغییر نکرد (changed=[]). `git diff --check` exit0.
`git -C tmp/agentcode-audit/checkout diff --exit-code` exit0؛ فایل tracked مصرفی هم دست‌نخورده.
بازپرس‌وجوی remote main در پایان همچنان fc69dfe44f0309875408300fac739093e4ed2c5e؛ delta با مبنای مالک صفر.
فقط دو سند جدید deliverable هستند؛ logها/باینری Node20/node_modules/build/test artifacts داخل tmp ignored و خارج patch تحویلی‌اند.

**پایان ممیزی. بدون اصلاح یا Sprint prompt؛ منتظر تصمیم مالک.**
