# NOVA | بورد قابلیت‌ها و پذیرش — پیش‌نویس برای بازبینی

این فایل تازه است؛ بورد مستقل پیوست نبود، متن داخل پیام مالک مبنای حفظ محتوا و شناسه‌هاست.
PDF `bank flow (1).pdf` موجود نیست و بازسازی نشده. مرجع معماری main@fc69dfe و مرجع ترتیب اجرا همچنان
Master Execution Board است؛ این فهرست نه تعریف Sprint، نه مجوز اجرا، نه جایگزین roadmap است.

## روش نگهداری

شناسه‌های اصلی ثابت F01–F20،V01–V15،P01–P03 محفوظ‌اند. این namespace با F01 و F07 گزارش قدیمی متفاوت است؛
هیچ شناسه‌ای جابه‌جا نشده. پسوندهای .A/.B فقط جزء پذیرش قابلیت‌اند، نه Sprint.
همهٔ تیک‌ها بازند؛ تنها پس از پذیرش همهٔ اجزای لازم، شواهد اجرا و تأیید مالک VERIFIED مجاز است.
وضعیت‌های مجاز: VERIFIED/PARTIAL/UI_ONLY/BACKEND_ONLY/MOCKED/BLOCKED/NOT_IMPLEMENTED/UNVERIFIED.
NOT RUN در سند شواهد یعنی فرمان/سناریو اجرا نشده، نه وضعیت قابلیت تازه.
برای هر تغییر ثبت شود: تاریخ، SHA، Sprint مصوب یا BLOCKED، UI و request/response، مدل/مالکیت، دادهٔ تست،
فرمان/exit/pass/fail/skip، actual، تصویر پاک‌سازی‌شده اگر موجود، PR، تأیید مالک و blocker. تیک با رگرسیون باز شود.
تاریخ مبنای جلسه2026-12-14؛ تاریخ‌های Git/Actions جدا حفظ شده‌اند. هیچ تیک قبلی در فایل وجود نداشت.

## بورد اجرای نقل‌شده از پیش‌نویس مالک — نه پذیرش تازه

- Wave0: موفقیت تاریخی smoke؛ این نوبت source smoke اجرا شد، نه پذیرش تمام Wave.
- Wave1: PARTIAL طراحی؛ Wave2/2.1 پذیرش متوقف/معوق.
- Wave3: UX3.0 خانه و3.1 دادهٔ مالی PARTIAL؛ شمارهٔ قدیمی3.0AI جدا و crosswalk ناموجود.
- Wave4:4.0حساب/کارت،4.1تراکنش،4.2دسته/جریان نقدی،4.3گزارش/بانک PARTIAL طبق اسناد؛ آخرین رکورد4.3.
- Wave5Pay/6Grow/7Credit/8AI/9کیفیت: پذیرش UNVERIFIED، وجود legacy source به معنای شروع/قبولی Wave نیست.
- دقیقاً۱۰موج/۲۶Sprint؛ اصل فهرست مصوب۲۶تایی هنوز BLOCKED؛ ادامه/ترتیب/اسپرینت بعدی حدس زده نمی‌شود.
- Actions51162022003 همان آخرین main: lintموفق؛ build/test/typecheckناموفق؛ logکامل unavailable.

## محتوای ردیف‌های اصلی مالک، بدون تبدیل به تعهد یا مدرک

«وضعیت ورودی» نقلِ draft است و با نتیجهٔ ممیزی زیر اشتباه نشود. تمام۳۸شرح اصلی حفظ شده‌اند.
اولویت پیشنهادی مدیریت شخصی/آموزش مجوز کاهش دامنهٔ mandatoryV1 یا جابه‌جایی Waveها نیست.

| ID | وضعیت ورودی | شرح نقل‌شده از پیش‌نویس |
|---|---|---|
| F01 | PARTIAL | خانه شخصی، خوشامد، پروفایل، میانبر، نمای چندحساب و کارت، مانده با منبع و زمان، فعالیت اخیر. |
| F02 | UNVERIFIED | خلاصه درآمد و هزینه، پرداخت پیش رو، بودجه، هدف، سرمایه، وام، سلامت مالی، هشدار و پیشنهاد زمینه‌ای خانه. |
| F03 | PARTIAL | ثبت دستی چند حساب، جزئیات، نام‌گذاری، گروه‌بندی بانک و حساب، ویرایش و بایگانی؛ اطلاعات نوع سپرده و سود فقط از منبع مشخص. |
| F04 | PARTIAL | چند کارت موجود، پیوند حساب، نام و بانک، ماسک، کارت پیش‌فرض، ویرایش و بایگانی؛ بدون ذخیره رمز یا CVV2. |
| F05 | UNVERIFIED | اسلاید کارت، جست‌وجوی نام/بانک/شناسه مجاز، ده گردش کارت منتخب فقط با انتساب معتبر؛ کارت دوم یک حساب مانده دوم ایجاد نکند. |
| F06 | PARTIAL | تراکنش صفحه‌بندی، جزئیات، جست‌وجو، فیلتر حساب/دسته/نوع/تاریخ، ویرایش توضیح. |
| F07 | BLOCKED | ثبت دستی واریز/برداشت، اصلاح مبلغ/تاریخ، حذف و انتقال داخلی؛ اتمی بودن، جلوگیری از تکرار، همزمانی، بازگشت کامل خطا و تطبیق مانده پیش‌شرط است. |
| F08 | UNVERIFIED | تراکنش دوره‌ای، تقویم، یادآوری، تشخیص هزینه ثابت، تفکیک برنامه از رویداد ثبت‌شده. |
| F09 | PARTIAL | دسته درآمد/هزینه، دسته شخصی، تعداد، گردش یک‌ماهه هر دسته، نمودار و روند، خلاصه متنی و جریان نقدی. |
| F10 | PARTIAL | گزارش هفتگی/ماهانه/دلخواه، روزانه/ماهانه، مقایسه دوره قبل، تفکیک ارز، مرز تهران و تقویم شمسی، حالت ناقص و بدون داده. |
| F11 | UNVERIFIED | قرارداد ریال و تومان، ارقام فارسی/عربی/لاتین، جداکننده هزارگان، مبلغ به حروف، اعشار، سقف عدد، برچسب واحد در ورودی/مرور/خروجی، عدم گردکردن پنهان. |
| F12 | UNVERIFIED | بودجه دسته/حساب/دوره، تخصیص، توضیح، مصرف و باقیمانده، میانگین مانده با پوشش داده، ریسک و هشدار عبور، قفل برنامه با دلیل و تاریخ؛ قفل پول واقعی نیست. شرط سقف براساس میانگین در PDF نیازمند تصمیم است. |
| F13 | UNVERIFIED | اهداف و باکس‌های مجازی، نام پیشنهادی، مبلغ، تاریخ، تخصیص/آزادسازی، پیشرفت درصدی و زمانی، فیلتر، برآورد احتمال دستیابی با پرسش‌ها؛ بدون دوباره‌شماری. |
| F14 | UNVERIFIED | بدهی و اقساط دستی، سررسید، یادآوری، ثبت بازپرداخت و پیشنهاد اولویت تسویه. |
| F15 | PARTIAL | چت فارسی آموزشی، تاریخچه و حافظه محدود به کاربر، توضیح مفاهیم با مثال، تمرین و چالش عادت مالی؛ در نبود سرویس پاسخ ساختگی ممنوع. |
| F16 | BLOCKED | پرسش از گزارش واقعی، تحلیل درآمد/هزینه و بیشترین دسته و حساب فعال؛ ابزارهای گزارش قدیمی AI به مسیرهای بازنشسته وابسته‌اند. |
| F17 | UNVERIFIED | توصیه بودجه و پس‌انداز، شناسایی هزینه قابل کاهش، عادت‌ها، سلامت، برنامه شخصی، پیش‌بینی جریان و سناریو با ذکر فرض و عدم قطعیت. |
| F18 | UNVERIFIED | پیشنهاد دسته با بازبینی، شناسایی تکرار و ناهنجاری، توضیح گزارش و بینش در صفحات مرتبط. |
| F19 | PARTIAL | Gateway، سرویس ابری یا محلی، انتخاب مدل، جایگزینی مجاز، حریم خصوصی، هزینه و سهمیه، ابزارهای فقط‌خواندنی از سرویس دامنه، مجوز/تأیید/ممیزی. ابزار حساس غیرفعال بماند. |
| F20 | PARTIAL | طراحی واحد، شش مقصد موجود، جست‌وجو/اعلان/پروفایل، بازگشت و ریدایرکت، حالت فعال، دسترسی وابسته به ورود، تم، RTL و LTR، مقیاس فونت، کنتراست، لمس، حاشیه امن و حالت‌های خطا/بارگذاری/خالی. |
| V01 | PARTIAL | فهرست مرجع بانک‌ها؛ تمایز دستی، متصل، تأییدشده، داخلی و تخمینی. |
| V02 | BLOCKED | اتصال بانک، رضایت، نگهداری امن توکن، همگام‌سازی، تازگی، لغو و حذف اتصال؛ نیازمند ارائه‌دهنده مجاز. |
| V03 | UNVERIFIED | مرکز پرداخت، کارت‌به‌کارت و انتقال بانکی؛ مبدأ، مقصد، اعتبارسنجی، مبلغ، کارمزد، مرور، تأیید، نتیجه قطعی و رسید مرجع. |
| V04 | UNVERIFIED | مخاطب و ذی‌نفع، مقصد اخیر و پیشنهادی، جست‌وجو، اسکن، قالب، زمان‌بندی تکی/دوره‌ای، قبض و شارژ فقط در حد قرارداد مجاز. |
| V05 | UNVERIFIED | تاریخچه و پیگیری، وضعیت نامعلوم، خطا، جلوگیری از تکرار، لغو/برگشت در صورت پشتیبانی و ممیزی. |
| V06 | UNVERIFIED | حساب و سبد سرمایه، دارایی و طبقه، دارایی تحت مالکیت، گردش دستی، دیده‌بان، تخصیص، بازده تاریخی، سود/زیان، ریسک، قیمت و زمان منبع. |
| V07 | UNVERIFIED | پروفایل و سابقه اعتبار، سلامت، کاتالوگ و درخواست وام، شرایط احراز، قرارداد موجود، اقساط، سود، کارمزد و پرداخت؛ بدون امتیاز رسمی ساختگی. |
| V08 | UNVERIFIED | مقایسه محصول، نرخ، هزینه، دوره، شرایط، محدودیت احراز، ارائه‌دهنده، تازگی و روش رتبه‌بندی. |
| V09 | UNVERIFIED | خانواده، دعوت، نقش، بودجه و هدف مشترک، خلاصه، حریم خصوصی و تأییدها. |
| V10 | UNVERIFIED | کسب‌وکار کوچک، نقش‌ها، پروفایل، گردش، درآمد/هزینه، بودجه، نقدینگی، دریافتنی و پرداختنی، گزارش و تحلیل. |
| V11 | UNVERIFIED | الگوی غیرعادی و مشکوک، پرداخت تکراری، شاخص ریسک، اعلان امنیت و فعالیت، ترجیحات و حدود کاربر؛ نه حکم تقلب. |
| V12 | UNVERIFIED | طرح رایگان و پولی، چرخه اشتراک، دسترسی متمرکز، سهمیه و ثبت مصرف AI، گزارش و تحلیل پیشرفته. |
| V13 | UNVERIFIED | عامل‌های تخصصی مالی، هزینه، بودجه، پس‌انداز، پیش‌بینی، سرمایه، وام، مقایسه، ریسک و گزارش در Registry موجود. |
| V14 | UNVERIFIED | آداپتورهای مجاز بانک، پرداخت، داده مالی و بازار، اعتبار، وام و اعلان؛ رضایت، خطا، ممیزی و منشأ داده. |
| V15 | UNVERIFIED | نشست، تمدید توکن، ذخیره امن، اعتبارسنجی، جداسازی دو کاربر، دسترس‌پذیری، تست رگرسیون و آمادگی انتشار. |
| P01 | UNVERIFIED | افزایش درآمد و کاریابی، اسکن و بایگانی رسید، کیف پول و درگاه، ارتباط صوتی، تحلیل خبر و سناریوی ارز. |
| P02 | UNVERIFIED | فاکتور و قالب و لوگو، پروژه و مشتری، حقوق، مالیات و بیمه، داشبورد مدیریتی، مقایسه رقبا و پیشنهاد خرید مواد اولیه. |
| P03 | BLOCKED | انتقال خودکار وابسته به قفل بودجه یا باکس، فقط در صورت مجوز و قرارداد واقعی و تأیید جداگانه. |

Pها فقط ایدهٔ PDF نقل‌شده در پیام‌اند؛ اصالت/کامل بودن PDF یا خارج/داخل بودن نهایی دامنه تأیید نشده.

## نتیجهٔ فعلی و زنجیرهٔ پنج‌لایه

تمام ردیف‌ها: SHA=M=fc69dfe44f0309875408300fac739093e4ed2c5e؛ Sprint allocation=BLOCKED؛
مالکیت runtime/UI واقعی=UNVERIFIED؛ owner acceptance=دریافت نشده؛ screenshot=ندارد. جزئیات در Eها.
PARTIAL یعنی لایهٔ meaningful موجود، نه پذیرش. BACKEND_ONLY می‌تواند shell/placeholder داشته باشد.
تست‌های T01–T09 و محدودیت آن‌ها در سند شواهد؛ هیچ دستهٔ تستی به همهٔ قابلیت‌ها تعمیم داده نشده است.

| ID | نتیجهٔ ممیزی | UI → درخواست | پاسخ/داده/مالکیت | تست/شواهد و گپ |
|---|---|---|---|---|
| F01 | PARTIAL | `/home; /profile; /money/accounts; /money/cards` → `GET /users/me; /accounts; /cards; /transactions` | User/Account/Card/Transaction؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E04,E05,E12؛ T05/T06 و unit/source؛ نه rendered/DB |
| F02 | PARTIAL | `/home` → `GET /goals; /loans; account/transaction previews` | Goal/Loan/Account؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E04,E12,E17؛ T05/T06 و unit/source؛ نه rendered/DB |
| F03 | PARTIAL | `/money/accounts; /money/accounts/new; /money/accounts/[id]` → `GET/POST /accounts; GET/PATCH/DELETE /accounts/:id` | Account/Bank; userId؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E04,E05؛ T05/T06 و unit/source؛ نه rendered/DB |
| F04 | PARTIAL | `/money/cards; /money/cards/new; /money/cards/[id]` → `GET/POST /cards; GET/PATCH/DELETE /cards/:id` | Card -> Account; userId؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E04,E05؛ T05/T06 و unit/source؛ نه rendered/DB |
| F05 | UNVERIFIED | `/money/cards; card detail` → `GET /cards; /transactions?accountId (نه cardId)` | Card.accountId; Transaction.accountId؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E05,E06؛ T05/T06 و unit/source؛ نه rendered/DB |
| F06 | PARTIAL | `/money/transactions; /money/transactions/[id]` → `GET /transactions?accountId&categoryId&type&fromDate&toDate&page&limit; PATCH /transactions/:id` | Transaction/Account/Category؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E06,E12؛ T05/T06 و unit/source؛ نه rendered/DB |
| F07 | BLOCKED | `فرم مالی تراکنش ندارد؛ /pay/transfer placeholder` → `POST/PATCH/DELETE /transactions; POST /transfers` | Transaction/Transfer/Account; userId؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E06,E07,E08,E10,E12؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| F08 | BACKEND_ONLY | `مسیر اختصاصی تراکنش دوره‌ای ندارد` → `CRUD /recurring-transactions` | RecurringTransaction -> Account/Category؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E07,E10؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| F09 | PARTIAL | `/money/categories; /money/cash-flow; /money/transactions` → `GET/POST /categories; GET /transactions; GET /reports/financial` | Category nullable userId/isSystem; Transaction؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E06,E08,E09,E12؛ T05/T06 و unit/source؛ نه rendered/DB |
| F10 | PARTIAL | `/money/reports; /analytics` → `GET /reports/financial?from&to&currency&granularity -> versioned financial report` | Transaction -> owned Account; owned Category؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E09,E12؛ T05/T06 و unit/source؛ نه rendered/DB |
| F11 | PARTIAL | `Money inputs/formatters` → `number/Int; IRT/USD/EUR; IRR unsupported` | Account.balance Int; investment Float؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E10,E11؛ T05/T06 و unit/source؛ نه rendered/DB |
| F12 | PARTIAL | `/grow/budgets -> /budgets/*` → `CRUD /budgets; POST /budgets/:id/allocations` | Budget/BudgetAllocation/Account/Transfer/Transaction؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E08,E10؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| F13 | PARTIAL | `/grow/goals -> /goals/*` → `CRUD /goals; POST /goals/:id/progress` | Goal؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E04,E13؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| F14 | PARTIAL | `/lending/my-loans; /lending/loan/*` → `/loans and repayment services` | Loan/LoanInstallment/LoanPayment؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E13؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| F15 | MOCKED | `/(tabs)/ai` → `POST /ai/chat; GET /ai/conversations/:id` | AIConversation/AIMessage; scoped history queries؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E14,E15,E12؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| F16 | BLOCKED | `/(tabs)/ai` → `getReports/getTransactionSummary -> retired ReportsService methods` | Transaction/Account via domain services؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E09,E15؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| F17 | UNVERIFIED | `AI/Home context` → `no proven personalized planning/forecast contract` | no dedicated evidence/model pipeline؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E14,E15,E17؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| F18 | NOT_IMPLEMENTED | `no complete contextual insight workflow` → `no governed suggestion/review API` | no suggestion/review/anomaly case model؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E17؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| F19 | PARTIAL | `AI screen/service/store` → `/ai/chat,/ai/confirm,/ai/health; Gateway/Registry/ToolManager` | AI execution/message tables؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E14,E15,E16؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| F20 | PARTIAL | `all route census` → `auth gate and feature services` | User/session; per-domain data؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E04,E12,E18؛ T05/T06 و unit/source؛ نه rendered/DB |
| V01 | PARTIAL | `/money/connected-banks` → `GET /banks; GET /banks/:id` | Bank (global reference)؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E05,E09؛ T05/T06 و unit/source؛ نه rendered/DB |
| V02 | BLOCKED | `unavailable connection state` → `no consent/sync/revoke API` | no connection/consent/token lifecycle model؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E09,E17؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| V03 | MOCKED | `/pay; /pay/send -> /payments/new` → `POST /payments writes local COMPLETED` | Payment/PaymentExecution/Account؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E16؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| V04 | BACKEND_ONLY | `/pay/beneficiaries,/templates,/scheduled placeholders` → `CRUD /beneficiaries,/payment-templates,/scheduled-payments` | Beneficiary/PaymentTemplate/ScheduledPayment؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E16,E17؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| V05 | PARTIAL | `/pay/history -> /payments/*` → `GET /payments; POST /payments/:id/cancel; audit` | PaymentAudit/IdempotencyKey/PaymentExecution؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E16؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| V06 | MOCKED | `/grow/investments/* -> /investments/*` → `/investments/accounts,/portfolio,/holdings,/watchlists` | InvestmentAccount/Asset/Holding/InvestmentTransaction/Watchlist؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E13,E17؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| V07 | PARTIAL | `/credit; /lending/*` → `/credit/*,/loan-products,/loan-applications,/loans` | CreditProfile/History/Loan/Product/Application/Installment/Payment؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E13؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| V08 | NOT_IMPLEMENTED | `no comparison flow` → `no normalized comparison/ranking API` | no comparison snapshot/rank model؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E17؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| V09 | NOT_IMPLEMENTED | `no household workflow` → `no membership/resource grant API` | no household/membership/approval model؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E10,E17؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| V10 | NOT_IMPLEMENTED | `no business context` → `no tenant/KYB/maker-checker API` | no organization/membership/mandate model؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E10,E17؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| V11 | PARTIAL | `/notifications/*; no anomaly review UI` → `risk utility; notifications/preferences` | Notification/Preference; partial payment risk metadata؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E16,E17؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| V12 | NOT_IMPLEMENTED | `no subscription UI` → `no plan/entitlement/quota/billing service` | no subscription/grant/usage-reservation model؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E17؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| V13 | NOT_IMPLEMENTED | `one assistant` → `registry only financial-assistant` | agentId metadata not agent suite؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E14,E17؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| V14 | BLOCKED | `no operational ecosystem flow` → `financial provider contracts not established` | no consent/provider reconciliation model؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E09,E13,E16,E17؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| V15 | PARTIAL | `auth/root gate/storage` → `/auth/register,/login,/refresh,/logout; JwtAuthGuard` | User/Session/Device; userId relations؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E03,E10,E12,E19؛ T03/T08؛ domain assertionهای بسیاری import-blocked |
| P01 | UNVERIFIED | `PDF missing` → `no approved mapping` | unknown؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E00؛ PDF/AC تأیید نشده |
| P02 | UNVERIFIED | `PDF missing` → `no approved mapping` | unknown؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E00؛ PDF/AC تأیید نشده |
| P03 | BLOCKED | `no authorized workflow` → `not executed or enabled by audit` | no safe mandate evidence؛ قرارداد باید در E بررسی شود، پذیرش مالک ندارد | E00,E08؛ PDF/AC تأیید نشده |

### اجزای پذیرش مستقل — هیچ‌کدام تیک نخورده

برای هر زیرردیف شواهد والد همان زنجیرهٔ UI/API/owner/data/test را مشخص می‌کند؛ اگر API/model ندارد،
نبودش در والد صریح است. وضعیت هر جزء جداست؛ پدر از قبولی یک جزء VERIFIED نمی‌شود.

| زیرشناسه | جزء مستقل | وضعیت | شواهد |
|---|---|---|---|
| F01.A | هویت و میانبر | PARTIAL | E04,E05,E12؛ runtime/مالک pending |
| F01.B | نمای حساب و فعالیت اخیر | PARTIAL | E04,E05,E12؛ runtime/مالک pending |
| F01.C | تجمیع مانده با منبع/زمان | UNVERIFIED | E04,E05,E12؛ runtime/مالک pending |
| F02.A | پیش‌نمایش هدف/وام | PARTIAL | E04,E12,E17؛ runtime/مالک pending |
| F02.B | خلاصه درآمد/هزینه خانه | NOT_IMPLEMENTED | E04,E12,E17؛ runtime/مالک pending |
| F02.C | پرداخت پیش رو/سلامت/پیشنهاد خانه | UNVERIFIED | E04,E12,E17؛ runtime/مالک pending |
| F03.A | فهرست/جزئیات | PARTIAL | E04,E05؛ runtime/مالک pending |
| F03.B | ساخت/نام/بایگانی | PARTIAL | E04,E05؛ runtime/مالک pending |
| F03.C | گروه‌بندی/نوع سپرده/سود مستند | UNVERIFIED | E04,E05؛ runtime/مالک pending |
| F04.A | متادیتا/ماسک/پیوند | PARTIAL | E04,E05؛ runtime/مالک pending |
| F04.B | ویرایش/بایگانی | PARTIAL | E04,E05؛ runtime/مالک pending |
| F04.C | کارت پیش‌فرض | NOT_IMPLEMENTED | E04,E05؛ runtime/مالک pending |
| F05.A | اسلاید/جست‌وجو | UNVERIFIED | E05,E06؛ runtime/مالک pending |
| F05.B | ده گردش منتسب به کارت | NOT_IMPLEMENTED | E05,E06؛ runtime/مالک pending |
| F05.C | عدم دوباره‌شماری دو کارت | UNVERIFIED | E05,E06؛ runtime/مالک pending |
| F06.A | فهرست/جزئیات/فیلترهای موجود | PARTIAL | E06,E12؛ runtime/مالک pending |
| F06.B | جست‌وجو متن | NOT_IMPLEMENTED | E06,E12؛ runtime/مالک pending |
| F06.C | ویرایش توضیح | PARTIAL | E06,E12؛ runtime/مالک pending |
| F07.A | ثبت و اثر مانده | BLOCKED | E06,E07,E08,E10,E12؛ runtime/مالک pending |
| F07.B | اصلاح مبلغ/تاریخ | BLOCKED | E06,E07,E08,E10,E12؛ runtime/مالک pending |
| F07.C | حذف/تطبیق | BLOCKED | E06,E07,E08,E10,E12؛ runtime/مالک pending |
| F07.D | انتقال هم‌ارز/همزمانی | BLOCKED | E06,E07,E08,E10,E12؛ runtime/مالک pending |
| F07.E | تکرار/خطای اعلان/rollback | BLOCKED | E06,E07,E08,E10,E12؛ runtime/مالک pending |
| F08.A | تعریف دوره‌ای | BACKEND_ONLY | E07,E10؛ runtime/مالک pending |
| F08.B | اجرا/تقویم/یادآوری | UNVERIFIED | E07,E10؛ runtime/مالک pending |
| F08.C | تشخیص هزینه ثابت | NOT_IMPLEMENTED | E07,E10؛ runtime/مالک pending |
| F09.A | فهرست/نوع/دریل‌داون | PARTIAL | E06,E08,E09,E12؛ runtime/مالک pending |
| F09.B | ساخت دسته شخصی | BACKEND_ONLY | E06,E08,E09,E12؛ runtime/مالک pending |
| F09.C | دسته سیستمی/حریم دسته | UNVERIFIED | E06,E08,E09,E12؛ runtime/مالک pending |
| F09.D | شمارش هر دسته/نمودار ماهانه | UNVERIFIED | E06,E08,E09,E12؛ runtime/مالک pending |
| F09.E | جریان نقدی عددی در صفحه خودش | BLOCKED | E06,E08,E09,E12؛ runtime/مالک pending |
| F10.A | بازه/ارز/تهران/مقایسه | PARTIAL | E09,E12؛ runtime/مالک pending |
| F10.B | حالت خالی/ناقص | PARTIAL | E09,E12؛ runtime/مالک pending |
| F10.C | جمع واقعی DB و UI دو کاربر | BLOCKED | E09,E12؛ runtime/مالک pending |
| F11.A | نرمال‌سازی ارقام حساب/تاریخ | PARTIAL | E10,E11؛ runtime/مالک pending |
| F11.B | تفکیک واحد/سقف سراسری | UNVERIFIED | E10,E11؛ runtime/مالک pending |
| F11.C | پشتیبانی IRR/تبدیل | NOT_IMPLEMENTED | E10,E11؛ runtime/مالک pending |
| F11.D | مبلغ به حروف/اعشار سراسری | UNVERIFIED | E10,E11؛ runtime/مالک pending |
| F12.A | CRUD/دوره/دسته | PARTIAL | E08,E10؛ runtime/مالک pending |
| F12.B | تخصیص به funding wallet با تغییر مانده | PARTIAL | E08,E10؛ runtime/مالک pending |
| F12.C | مصرف چندارزی/هشدار | BLOCKED | E08,E10؛ runtime/مالک pending |
| F12.D | میانگین/قفل برنامه/سقف PDF | UNVERIFIED | E08,E10؛ runtime/مالک pending |
| F13.A | هدف/ثبت پیشرفت | PARTIAL | E04,E13؛ runtime/مالک pending |
| F13.B | تخصیص/آزادسازی واقعیِ باکس مجازی | UNVERIFIED | E04,E13؛ runtime/مالک pending |
| F13.C | پیشنهاد نام/احتمال دستیابی | NOT_IMPLEMENTED | E04,E13؛ runtime/مالک pending |
| F14.A | رکورد وام/قسط | PARTIAL | E13؛ runtime/مالک pending |
| F14.B | بدهی دستی مستقل/یادآوری | UNVERIFIED | E13؛ runtime/مالک pending |
| F14.C | اولویت تسویه | NOT_IMPLEMENTED | E13؛ runtime/مالک pending |
| F15.A | چت آموزشی مستقل بدون ابزار مالی | NOT_IMPLEMENTED | E14,E15,E12؛ runtime/مالک pending |
| F15.B | fallback keyword | MOCKED | E14,E15,E12؛ runtime/مالک pending |
| F15.C | تاریخچه کاربر | PARTIAL | E14,E15,E12؛ runtime/مالک pending |
| F15.D | تمرین/چالش | NOT_IMPLEMENTED | E14,E15,E12؛ runtime/مالک pending |
| F16.A | ابزار گزارش قدیمی | BLOCKED | E09,E15؛ runtime/مالک pending |
| F16.B | خواندن حساب از سرویس | PARTIAL | E09,E15؛ runtime/مالک pending |
| F16.C | توضیح مبلغ/دوره یکسان با گزارش جدید | UNVERIFIED | E09,E15؛ runtime/مالک pending |
| F17.A | توصیه شخصی با فرض و شواهد | UNVERIFIED | E14,E15,E17؛ runtime/مالک pending |
| F17.B | پیش‌بینی/سناریو | NOT_IMPLEMENTED | E14,E15,E17؛ runtime/مالک pending |
| F17.C | برنامه و عادت مالی | NOT_IMPLEMENTED | E14,E15,E17؛ runtime/مالک pending |
| F18.A | پیشنهاد دسته/بازبینی | NOT_IMPLEMENTED | E17؛ runtime/مالک pending |
| F18.B | تکرار/ناهنجاری | NOT_IMPLEMENTED | E17؛ runtime/مالک pending |
| F18.C | توضیح زمینه‌ای گزارش | UNVERIFIED | E17؛ runtime/مالک pending |
| F19.A | رابط HTTP/Mock | PARTIAL | E14,E15,E16؛ runtime/مالک pending |
| F19.B | اجرای سرویس واقعی | UNVERIFIED | E14,E15,E16؛ runtime/مالک pending |
| F19.C | مسیریابی ترکیبی/هزینه/سهمیه | NOT_IMPLEMENTED | E14,E15,E16؛ runtime/مالک pending |
| F19.D | تأیید/مجوز/حافظه امن | BLOCKED | E14,E15,E16؛ runtime/مالک pending |
| F19.E | ابزار حساس غیرفعال اثبات‌شده | UNVERIFIED | E14,E15,E16؛ runtime/مالک pending |
| F20.A | شش تب/ریدایرکت در سورس | PARTIAL | E04,E12,E18؛ runtime/مالک pending |
| F20.B | جست‌وجو سراسری | UI_ONLY | E04,E12,E18؛ runtime/مالک pending |
| F20.C | اعلان/پروفایل | PARTIAL | E04,E12,E18؛ runtime/مالک pending |
| F20.D | بصری/RTL/فونت/کنتراست/لمس | UNVERIFIED | E04,E12,E18؛ runtime/مالک pending |
| V01.A | دایرکتوری | PARTIAL | E05,E09؛ runtime/مالک pending |
| V01.B | تفکیک کامل منشأ حساب/مانده | NOT_IMPLEMENTED | E05,E09؛ runtime/مالک pending |
| V02.A | رضایت/اتصال | BLOCKED | E09,E17؛ runtime/مالک pending |
| V02.B | توکن/همگام‌سازی/تازگی | BLOCKED | E09,E17؛ runtime/مالک pending |
| V02.C | لغو/حذف | BLOCKED | E09,E17؛ runtime/مالک pending |
| V03.A | فرم/تاریخچه | PARTIAL | E16؛ runtime/مالک pending |
| V03.B | موفقیت شبیه‌سازی‌شده | MOCKED | E16؛ runtime/مالک pending |
| V03.C | تأیید ارائه‌دهنده/رسید بانکی | NOT_IMPLEMENTED | E16؛ runtime/مالک pending |
| V04.A | ذی‌نفع/قالب/برنامه | BACKEND_ONLY | E16,E17؛ runtime/مالک pending |
| V04.B | مقصد اخیر/اسکن | UNVERIFIED | E16,E17؛ runtime/مالک pending |
| V04.C | قبض/شارژ متصل به سرویس | BLOCKED | E16,E17؛ runtime/مالک pending |
| V05.A | رکورد تاریخچه/ممیزی | PARTIAL | E16؛ runtime/مالک pending |
| V05.B | تکرار/لغو همزمان/برگشت | BLOCKED | E16؛ runtime/مالک pending |
| V05.C | وضعیت نامعلوم ارائه‌دهنده | NOT_IMPLEMENTED | E16؛ runtime/مالک pending |
| V06.A | رکوردها | PARTIAL | E13,E17؛ runtime/مالک pending |
| V06.B | ارزش‌گذاری مبتنی بر mock | MOCKED | E13,E17؛ runtime/مالک pending |
| V06.C | حضانتی/بازار واقعی/بازده مستند | BLOCKED | E13,E17؛ runtime/مالک pending |
| V07.A | امتیاز داخلی/رکورد وام | PARTIAL | E13؛ runtime/مالک pending |
| V07.B | شرایط/بازپرداخت واقعی | UNVERIFIED | E13؛ runtime/مالک pending |
| V07.C | امتیاز رسمی/وام‌دهنده مجاز | BLOCKED | E13؛ runtime/مالک pending |
| V08.A | عادی‌سازی پیشنهاد/هزینه | NOT_IMPLEMENTED | E17؛ runtime/مالک pending |
| V08.B | رتبه‌بندی/افشا/تازگی | NOT_IMPLEMENTED | E17؛ runtime/مالک pending |
| V09.A | دعوت/نقش/حریم | NOT_IMPLEMENTED | E10,E17؛ runtime/مالک pending |
| V09.B | بودجه/هدف مشترک/تأیید | NOT_IMPLEMENTED | E10,E17؛ runtime/مالک pending |
| V10.A | پروفایل/نقش/مستأجر | NOT_IMPLEMENTED | E10,E17؛ runtime/مالک pending |
| V10.B | مالی کسب‌وکار/دریافتنی/پرداختنی | NOT_IMPLEMENTED | E10,E17؛ runtime/مالک pending |
| V11.A | اعلان/ترجیحات | PARTIAL | E16,E17؛ runtime/مالک pending |
| V11.B | آستانه ریسک | BACKEND_ONLY | E16,E17؛ runtime/مالک pending |
| V11.C | تشخیص ناهنجاری/پرونده/تکرار | NOT_IMPLEMENTED | E16,E17؛ runtime/مالک pending |
| V12.A | اشتراک/صورتحساب | NOT_IMPLEMENTED | E17؛ runtime/مالک pending |
| V12.B | دسترسی/سهمیه/ثبت مصرف پایدار | NOT_IMPLEMENTED | E17؛ runtime/مالک pending |
| V13.A | بستر Registry | PARTIAL | E14,E17؛ runtime/مالک pending |
| V13.B | عامل‌های تخصصی و ارزیابی مستقل | NOT_IMPLEMENTED | E14,E17؛ runtime/مالک pending |
| V14.A | بانک/پرداخت/بازار/اعتبار مجاز | BLOCKED | E09,E13,E16,E17؛ runtime/مالک pending |
| V14.B | منشأ/رضایت/بازیابی خرابی | NOT_IMPLEMENTED | E09,E13,E16,E17؛ runtime/مالک pending |
| V14.C | اعلان داخلی | PARTIAL | E09,E13,E16,E17؛ runtime/مالک pending |
| V15.A | احراز/نشست/ذخیره | PARTIAL | E03,E10,E12,E19؛ runtime/مالک pending |
| V15.B | جداسازی واقعی دو کاربر | UNVERIFIED | E03,E10,E12,E19؛ runtime/مالک pending |
| V15.C | اعتبارسنجی سراسری | PARTIAL | E03,E10,E12,E19؛ runtime/مالک pending |
| V15.D | رگرسیون/دسترس‌پذیری/انتشار | BLOCKED | E03,E10,E12,E19؛ runtime/مالک pending |
| P01.A | اصل PDF/تطبیق ایده‌ها | UNVERIFIED | E00؛ runtime/مالک pending |
| P01.B | تعهد اجرایی | UNVERIFIED | E00؛ runtime/مالک pending |
| P02.A | اصل PDF/دامنه کسب‌وکار | UNVERIFIED | E00؛ runtime/مالک pending |
| P02.B | تعهد اجرایی | UNVERIFIED | E00؛ runtime/مالک pending |
| P03.A | مجوز/قرارداد | BLOCKED | E00,E08؛ runtime/مالک pending |
| P03.B | انتقال خودکار | BLOCKED | E00,E08؛ runtime/مالک pending |

## پذیرش اولیهٔ پیشنهادی مالک؛ اجرا نشده روی API/DB/UI

دو کاربر آزمایشی مستقل A/B، حساب تومانی با دو کارت، حساب دلاری و حساب بدون داده.
ماندهٔ ثبت‌شده۱٬۰۰۰٬۰۰۰؛ واریز۵۰۰٬۰۰۰ و برداشت۱۲۰٬۰۰۰ → انتظار۱٬۳۸۰٬۰۰۰تومان.
همان درخواست دوباره اثر نکند؛ خطای بین ثبت/مانده هردو را برگرداند؛ انتقال هم‌ارز income/expenseنباشد.
ویرایش/حذف/همزمانی/بازپرداخت و خطای اعلان و categoryشخصی/سیستمی هم جدا آزموده شوند.
گزارش ازGET /reports/financial با پارامتر واقعی سرویس و مرز ماه تهران؛ B دادهٔ Aرا نبیند.
دستیار همان مبلغ/دوره را توضیح دهد یا unavailable؛ هیچ پرداخت واقعی انجام نشود.
برای هر مسیر دوviewport390×844و430×932، empty/error/success/back و request/response پاک‌سازی‌شده.
Actualتمام سناریوهای متصل: **NOT RUN**؛ علت و تفکیک API/DB/UI درE18. هیچ sessionیاعکسساختگی نداریم.

## تصمیم و توقف

اصل PDF، approval۲۶Sprint/crosswalk و پذیرش واقعی در دست نیست. یک تصمیم اولویت‌دار: مالک manifestمصوب
۲۶SprintباACوID→Waveو supersession3.0قدیم/UXرا ارائه/تصویب کند. تا آن زمان نگاشت BLOCKED.
هیچ اصلاح/تغییر طراحی/بانکداری/صدور/تسویه/اشتراک/AIcallیاSprintشروع نشده. **STOP؛ منتظر بازبینی.**
