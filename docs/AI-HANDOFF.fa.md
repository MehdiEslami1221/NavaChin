<div dir="rtl">

# نواچین | تحویل به دستیار بعدی

**از آخرین `main` شروع کن.** برای بازتولید ایراد گزارش‌شده در فایل منتشرشده، از تگ همان فایل در یک مسیر جدا استفاده کن. هر دو مرحلهٔ جست‌وجو و یادگیری V5 در نسخهٔ اصلی وجود دارند. شروع دوباره از شاخهٔ پیش‌نمایش، بخشی از کد منتشرشده را کنار می‌گذارد.

[مخزن اصلی](https://github.com/MehdiEslami1221/NavaChin) · [دستورهای مخزن](../AGENTS.md) · [راهنمای نگهداری](MAINTENANCE.fa.md) · [جست‌وجو و ارتباط V5](ANDROID-V5-641.fa.md) · [موسیقی گوشی](OFFLINE-605.fa.md)

**در ساخت ۶۶۴** منوها و مشخصات آهنگ در `#choicePane` قرار می‌گیرند. برای اطلاعات فایل از `details`، `updateTrackFacts`، `Nava.resultTags` و `renderTags` استفاده کن. پاسخ دیررس باید متعلق به همان درخواست باشد. فهرست نتایج، ردیف‌های دانلود و نشان آهنگ در صف پخش مستقل به‌روز می‌شوند. [آزمون حفظ ردیف‌ها و فرمان پخش](../scripts/sheets664_test.py) مسیرهای مهم را با پل ساختگی پوشش می‌دهد.

**نسخهٔ ۶.۰.۱۱ تغییرهای پلیر، انتخاب تم، پیش‌نمایش ویجت و فهرست‌های اخیر را دارد.** [جزئیات رابط](UI-PREVIEW-643.fa.md) و [آزمون رابط](../scripts/ui_polish_test.py) را ببین.

**نسخهٔ ۶.۰.۱۲ کارت وضعیت و رادار جست‌وجوی زنده را دارد.** [حرکت پنل، تعریف شمارنده‌ها و مسیر رویدادها](SEARCH-RADAR.fa.md) را برای ادامهٔ کار بخوان.

**از ۶.۰.۱۰ جست‌وجوی فارسی و فینگلیش معادل‌های انگلیسی حوزهٔ موسیقی را هم امتحان می‌کند.** [راهنمای فنی](FINGLISH.fa.md) و [آزمون درخواست‌های واقعی برنامه با پاسخ ساختگی](../scripts/music_intent_test.js) را برای بررسی جداسازی خواننده و عنوان، سبک‌ها و محدودیت‌های تلفظ ببین.

در ساخت ۶۵۹ فقط اجرای تازه از آیکن در `onCreate` انیمیشن اختصاصی دارد. هنگام بازیابی وضعیت، بازگشت از برنامه‌های اخیر، قفل و تغییر برنامه نباید دوباره `attachLaunch` را فراخوانی کرد. در `onStop` لایهٔ ناتمام آزاد می‌شود. تا وقتی فعالیت زنده است همان WebView و مسیر فعلی کاربر حفظ می‌شود. بازیابی کامل رابط پس از بسته شدن فرایند توسط سیستم تضمین نشده است.

`HeatState.conserve` و `refreshPower6` را هماهنگ نگه دار. بیت صفر گرما، دو بیت بعدی ذخیرهٔ باتری و حافظهٔ کم و بیت‌های بالاتر شمارهٔ دوره‌اند. تأیید خنک شدن ۲۰ ثانیه طول می‌کشد. انتخاب `limits6/heatLimit` روی گوشی ذخیره می‌شود. با خاموش شدن آن هیچ مسیر برنامه نباید فقط به خاطر گرما وارد حالت کم‌مصرف شود. تنظیم کاهش حرکت مستقل است. [آزمون رابط و حالت گرما](../scripts/graphite_test.py) را ببین.

**صفحهٔ شروع در ۶.۰.۲۶** از [موج ابتدایی اندروید](../app/src/main/res/drawable/launch_wave.xml) به [ترسیم بومی](../app/src/main/java/ir/mehdieslami/navachin/LaunchArt.java) و سپس به `#brandTap .mark603` در خانه می‌رسد. [زمان‌بندی](../app/src/main/java/ir/mehdieslami/navachin/LaunchMotion.java) و [آزمون سربرگ](../scripts/launch_test.py) را ببین. در هر اجرای تازه از آیکن، زمان‌بندی با اولین فریم آغاز می‌شود. `LaunchArt.onDraw` پس از فریم پایانی به `showHome` خبر می‌دهد. برای انتقال لوگو، آماده‌شدن خانه با `markHomeDrawn` و پایان بررسی اولیهٔ به‌روزرسانی هم لازم‌اند. جای لوگو را از `launchBrand` بگیر.

**تب‌های دانلود در ۶.۰.۲۲** نشانگر گرد متحرک دارند. مسیر `switchDownloadFilter` و [آزمون حرکت و صف خالی](../scripts/downloads_test.py) را ببین. تنظیمات کاهش حرکت و انتخاب مجدد همان تب را در نظر بگیر.

**دانلودها در ۶.۰.۲۱** یک صفحهٔ واحد، موج پیشرفت، جزئیات سرعت و حالت هم‌زمانی هوشمند دارند. [مسیر کد، قرارداد داده و آزمون‌ها](DOWNLOADS.fa.md) را بخوان.

**کادرهای متن آهنگ در ۶.۰.۲۰** در [style.css](../app/src/main/assets/style.css) حاشیهٔ فعال را داخل ورودی رسم می‌کنند تا لبه‌های آن در بخش پیمایش بریده نشود. بررسی این رفتار در [آزمون رابط](../scripts/lyrics_notice_test.py) است. منطق جست‌وجو و داده‌های ذخیره‌شده تغییر نکردند.

**سربرگ و حباب متن در ۶.۰.۱۹** در [راهنمای متن](LYRICS.fa.md) و [بررسی چیدمان](../scripts/lyrics_notice_test.py) توضیح داده شده‌اند. نتیجهٔ آماده فقط برای قطعهٔ در حال پخش نگهداری می‌شود.

**متن آهنگ در ۶.۰.۱۸** از جست‌وجوی مرحله‌ای، انتخاب دستی نسخه و لینک مستقیم LRCLIB پشتیبانی می‌کند. [راهنمای متن](LYRICS.fa.md) مسیر رضایت محلی، جست‌وجو، رتبه‌بندی و سازگاری با داده‌های قدیمی را شرح می‌دهد.

## ۱. نقطهٔ شروع تأییدشده

آخرین بررسی این سند در ۲۹ دسامبر ۲۰۲۶ انجام شد. اگر تگ یا کد جدیدتری می‌بینی، ابتدا اختلاف را بخوان. شناسهٔ کامیت مستندات می‌تواند از تگ انتشار جلوتر باشد.

| مرجع | وضعیت ثبت‌شده |
| --- | --- |
| نسخهٔ رسمی GitHub | [۶.۰.۳۱ با کد ساخت ۶۶۴](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.31-build664) و [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.31-build664) |
| مبنای ادغام | [ساخت ۶۶۳](https://github.com/MehdiEslami1221/NavaChin/commit/0638517c087f386e270577507363ff5a83545c0b)، درخت app در ساخت ۶۶۴ برابر `4938fa484257fd85e2dcd963f32ca24f261a0887` است. |
| خروجی و شواهد | [یادداشت نسخه](releases/v6.0.31-build664.md) · [هش‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.31-build664/SHA256SUMS) · [ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52604670066) · [گردش‌کار انتشار](https://github.com/MehdiEslami1221/NavaChin/actions) |
| شناسه و ساخت | `ir.mehdieslami.navachin`، [Gradle](../app/build.gradle)، حداقل اندروید ۱۰، `minSdk 29`، `targetSdk 34`، `compileSdk 35` و [گواهی اصلی](../signing/README.md) |
| کافه‌بازار | [متن و تصاویر تحویل](bazaar/README.md) برای ۶.۰.۱۲ آماده‌اند. انتشار در پیشخان و نسخهٔ فعال آن در این تحویل تأیید نشده‌اند. |
| مرجع سرور | [experimental/navachin-cloud-sync در 3a5d36d](https://github.com/MehdiEslami1221/NavaChin/tree/3a5d36d67ac9993d16f7ae6f410ecc7418342636/cloudflare) برای مطالعهٔ کد و قرارداد. آن را در شاخهٔ اندروید ادغام نکن. |

### پیش از هر ویرایش

از ریشهٔ مخزن، بدون دست زدن به تغییرات محلی دیگران، این مقایسه را انجام بده. اگر دسترسی به ریموت نداری، اعداد آخرین بررسی را به عنوان وضعیت زنده گزارش نکن.

</div>

```bash
git status --short --branch
git log -5 --oneline --decorate
git diff --stat
git diff --cached --stat
git fetch origin --tags
git tag --list 'v*' --sort=-version:refname | head
git diff --stat v6.0.31-build664 origin/main
git log --oneline v6.0.31-build664..origin/main
git ls-remote origin refs/heads/main refs/heads/experimental/navachin-cloud-sync
cat app/build.gradle
sha256sum -c SHA256SUMS
```

<div dir="rtl">

بررسی هش فقط سلامت APK و ZIP ریشه را نسبت به فایل هش می‌سنجد. برای اثبات ارتباط با انتشار، تگ، فایل هش همان تگ، شناسه و گواهی را هم بررسی کن. برای مطالعهٔ سرور، پس از واکشی شاخهٔ مربوط از `git show origin/experimental/navachin-cloud-sync:cloudflare/v5.mjs` استفاده کن. شاخهٔ کاری اندروید را به شاخهٔ سرور تغییر نده.

## ۲. کدام نسخه را ادامه بدهم؟

| خروجی | مرجع و کاربرد |
| --- | --- |
| اصلی قبلی | [۶.۰.۳۰، ساخت ۶۶۳](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.30-build663)، [تفاوت دو تگ](https://github.com/MehdiEslami1221/NavaChin/compare/v6.0.30-build663...v6.0.31-build664) |
| پیش‌نمایش نخست و دوم | شاخهٔ [experimental/android-v5-local-search](https://github.com/MehdiEslami1221/NavaChin/tree/experimental/android-v5-local-search) تا `1952936` شامل [اتصال نخست](ANDROID-V5.fa.md) و [آزمون منابع در ساخت دوم](ANDROID-V5-FIELD.fa.md) است. نسخهٔ دانش ۶ و ۳۵ میزبان در گزارش دوم، مشاهدهٔ همان آزمون‌اند. |
| پیش‌نمایش فاز دوم | [گزارش P2](ANDROID-V5-PHASE2.fa.md) دربارهٔ فایل debug با نام NavaChin · V5 P2 است. `experimental/android-v5-page-health` نام شاخهٔ محلی بود. [کد d33bf59](https://github.com/MehdiEslami1221/NavaChin/commit/d33bf59aa716199859236eb535de9a9bddc7b85a) و [سند 71217aa](https://github.com/MehdiEslami1221/NavaChin/commit/71217aa2b7b26b660bbb70c0bdd161651ade4684) در GitHub همان محتوای کامیت‌های محلی `d498b87` و `f014af1` را دارند. |
| پیش‌نمایش فینگلیش | `feature/finglish-search` شاخهٔ محلی بود. APK آزمایشی ۶.۰.۸ با پسوند `.finglish` و برچسب NavaChin · Finglish دادهٔ مستقل دارد. نصب نسخهٔ رسمی آن را جایگزین نمی‌کند. |
| پیش‌نمایش Search | [شاخهٔ جست‌وجو](https://github.com/MehdiEslami1221/NavaChin/tree/feature/offline-music-intent) با برچسب NavaChin · Search و پسوند `.searchpreview` برای آزمایش مستقل ساخته شد. بستهٔ رسمی داده‌های آن را وارد نمی‌کند. |
| پیش‌نمایش رابط | [NavaChin · UI](UI-PREVIEW-643.fa.md) با پسوند `.uipreview` نصب مجزایی است. |
| نسخهٔ جاری | [۶.۰.۳۱، ساخت ۶۶۴](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.31-build664) با [پایداری ردیف‌ها، پنل مشترک و ادامهٔ پخش](releases/v6.0.31-build664.md) |

با `git diff v6.0.31-build664..origin/main -- app NavaChin.apk NavaChin.zip SHA256SUMS` برابری بسته و کد را بررسی کن. برای توسعهٔ جدید از شاخهٔ اصلی به‌روز شاخه بگیر. اگر تغییرات کاربر از قبل روی شاخه‌ای در حال توسعه است همان کار را حفظ کن. برای خطای نسخهٔ منتشرشده، نسخهٔ برنامه، شمارهٔ دانش، مدل گوشی، Android و مسیر بازتولید را جدا ثبت کن. از کاربر تاریخچهٔ شنیدن، فایل کلید یا متن خصوصی جست‌وجو نخواه.

برای جزئیات قدیمی‌تر، [سابقهٔ ۶.۰.۷ و پیش‌نمایش‌های رابط ۸ و ۹](https://github.com/MehdiEslami1221/NavaChin/blob/b777562dfe5973fbe6d42be5a1b09a9f8ad708ff/docs/AI-HANDOFF.fa.md) و بخش‌های تاریخی راهنمای نگهداری را ببین.

## ۳. نقشهٔ برنامه

برنامه یک ماژول اندرویدی با Java و WebView محلی دارد. در [AndroidManifest.xml](../app/src/main/AndroidManifest.xml) ورودی‌ها، سرویس‌ها، مجوزها و ویجت‌ها و در [MainActivity.java](../app/src/main/java/ir/mehdieslami/navachin/MainActivity.java) راه‌اندازی، پل `Nava` و فهرست مجاز دارایی‌ها را ببین.

در [index.html](../app/src/main/assets/index.html) ترتیب بارگذاری از `discovery.js` به `finglish-data.js`، `finglish.js`، `pulse.js`، `nova.js`، `finder.js`، `reader.js`، `knowledge.js`، `themes.js` و `backup.js` می‌رسد. `app.js` از قبل دریافت می‌شود، اما اجرای آن را `backup.js` پس از تلاش برای آماده‌سازی ذخیره‌سازی آغاز می‌کند. آن را دوباره با تگ اسکریپت وارد نکن. دارایی جدید باید از مسیر محدود WebView در دسترس باشد.

| تغییر درخواستی | نقطهٔ ورود و مسیر بازگشت |
| --- | --- |
| جست‌وجوی متن، صدا و دسته‌ها | [app.js](../app/src/main/assets/app.js) در `begin`، [reader.js](../app/src/main/assets/reader.js) در `readPlan`، [knowledge.js](../app/src/main/assets/knowledge.js) در `analyze/order` و [discovery.js](../app/src/main/assets/discovery.js) در `discover/stages13/scan13`. نتیجه در `visible` و یادگیری در `finish` است. |
| کارت و رادار | `begin` یک `SearchActivity` در `discovery.js` می‌سازد. `updateLive` و `liveRadar` در `app.js` نمایش را به‌روز می‌کنند. `dismiss` تنها پنل را می‌بندد. `stopSearch` جست‌وجو را متوقف می‌کند. [جزئیات](SEARCH-RADAR.fa.md) |
| جست‌وجوی فارسی و لاتین | [راهنمای فنی](FINGLISH.fa.md) و [آزمون‌ها](../scripts/music_intent_test.js). از `spokenMusic` و `musicStyle` به `musicPlan` و `focusSearch` برای سبک و خواننده برو. برای عنوان، خروجی [Finglish.expand](../app/src/main/assets/finglish.js) از `plan13` به `Knowledge5.searchUrl` می‌رسد. عبور از `phrases13` جداکننده‌ها را از بین می‌برد. شباهت تقریبی امتیاز ۶۰ دارد و به حد ۹۴ برای شروع پخش صوتی نمی‌رسد. |
| سایت یا آهنگ پیدا نمی‌شود | انتخاب دامنه، مهلت بررسی مجدد، `rpc`، `Nava.request`، `answer`، `pageTracks`، `candidate`، بررسی فایل و حذف تکرار را به‌ترتیب ببین. `inspect` بررسی فایل در discovery.js با `Knowledge5.inspect` برای بررسی سند فرق دارد. [نقشهٔ کامل](ANDROID-V5-641.fa.md) |
| تنظیمات و همگام‌سازی | `settings` و `Knowledge5.settings/update`، سپس `Nava.knowledge`، `KnowledgeSync`، `KnowledgePack` و `KnowledgeStore`. پاسخ از `knowledgeMessage` با پیام‌های `nc5:state` یا `nc5:transfer` به درخواست دارای شناسهٔ متناظر برمی‌گردد. نسخهٔ دانش را از شمارهٔ برنامه استنتاج نکن. |
| پخش و زمان‌بندی | `playKeys`، `Nava.music`، [Player.java](../app/src/main/java/ir/mehdieslami/navachin/Player.java)، `PlayOrder`، `pollPlayer`، `mount` و `paintClock`. در تغییر کاور، زمان یا صف، حالت عادی، ماشین، مینی‌پلیر، اعلان و `Widgets.timeline` را هم در نظر بگیر. |
| صدا، جلوه‌ها و متن | [Meter.java](../app/src/main/java/ir/mehdieslami/navachin/Meter.java)، `audioFrame` و [pulse.js](../app/src/main/assets/pulse.js) برای واکنش بصری. تنظیمات اکولایزر در مسیر صوتی Player است. `TimedText` و `reader.js` متن فایل و جست‌وجوی متن را مدیریت می‌کنند. |
| فایل‌های گوشی | `startPhone`، `Nava.scanPhone`، [PhoneIndex.java](../app/src/main/java/ir/mehdieslami/navachin/PhoneIndex.java)، `phonePage` و `filterPhone`. انتخاب و پخش از `phonePlay`، `savePhone` و `phoneSaved` عبور می‌کند. برای تغییر نام، زنگ یا حذف، نتیجهٔ اندروید را در `deviceResult` ببین. |
| دانلود | [راهنمای دانلود](DOWNLOADS.fa.md)، `submit`، `Transfers.refill`، `DownloadPolicy`، `TransferUsage`، `TransferMeter` و ثبت در MediaStore. مسیر `AudioExport` مستقل است. |
| ظاهر و ویجت | [themes.js](../app/src/main/assets/themes.js)، `themes.css`، `style.css` و `Artwork` برای ظاهر. `Widgets`، `Exit`، `CarLibrary` و [res/xml](../app/src/main/res/xml) برای ورودی‌ها و کنترل‌های بیرون برنامه. از `L`، `num`، `translateNumbers` و اجزای فعلی استفاده کن. |
| پشتیبان و انتقال | [backup.js](../app/src/main/assets/backup.js) در `SettingsArchive` و `Store5`، سپس `Nava.backup`، `Knowledge5.transfer` و `reconcilePhone`. بخش انتهای backup.js موتور بسته‌بندی‌شدهٔ SQLite است. هنگام اصلاح منطق انتقال از قالب‌بندی کل فایل پرهیز کن. |

## ۴. چه چیزی کجا ذخیره می‌شود؟

| محل | داده و ملاحظهٔ ارتقا |
| --- | --- |
| WebView با مبدأ `https://navachin.invalid/` | تغییر مبدأ یا خاموش‌کردن DOM Storage می‌تواند دادهٔ قبلی را از دید برنامه پنهان کند. صفحهٔ دریافتی سایت را در WebView دارای پل اجرا نکن. دادهٔ بیرونی را هنگام نمایش ایمن کن. |
| `Store5` در IndexedDB | در `NavaChinMusic5` نسخهٔ ۱، مخزن `files` شامل دو تصویر SQLite به نام‌های `profile` و `music` است. اولی فهرست‌ها، عضویت، نشان‌ها، منبع و امتیازها و دومی جدول `songs` و نمایه‌های جست‌وجو را نگه می‌دارد. |
| `localStorage` | تنظیمات سبک مانند `options`، `nova6.options`، `en`، `voiceLang` و ترجیحات ظاهری. در مهاجرت اولیه، کلیدهای مدیریت‌شده به Store5 منتقل و بعد از خواندن و مقایسهٔ بایت‌ها از محل قبلی حذف می‌شوند. اگر بازکردن پایگاه شکست خورد، نبودن کلید قدیمی به‌تنهایی دلیل حذف اطلاعات نیست. |
| `search-public-v5.db` در Java | بستهٔ پایه، زنجیرهٔ امضاشده، نسخه و وضعیت و دو صف مستقل گزارش. `sourceLearning5` در پروفایل رابط مجزاست. همگام‌سازی بستهٔ عمومی نباید تجربهٔ کاربر را جایگزین کند. |
| `deviceMusic.db` در فضای بدون پشتیبان | حافظهٔ نمایهٔ MediaStore با کلیدهای `volume` و `id`. نام نمایشی برای شناسایی یکتای فایل کافی نیست. نبود دسترسی به فایل مجوز پاک‌کردن ورودی کاربر نیست. |
| آغاز برنامه | ترجیحات خصوصی `launch` شامل `quiet` و `english` است. کلید قدیمی `introShown` در ارتقا دست‌نخورده می‌ماند و تأثیری بر زمان‌بندی ندارد. خروج کامل و بازکردن دوباره از آیکن، حتی در همان فرایند، انیمیشن کامل دارد. بازگشت از پس‌زمینه و ورود مستقیم مکث اضافه ندارند. |
| تنظیمات بومی | `limits6` برای حریم خصوصی، رضایت‌ها و ادامهٔ فایل‌های بلند. `long2` برای موقعیت و مدت بر حسب میلی‌ثانیه. `continue600` پیشنهاد بازگشت است. `nova6.cues` نشان دستی است. نشانگر مهاجرت `lite604` را پیش از هر تغییر در راه‌اندازی بررسی کن. |

### مسیرهای ذخیره در Store5

در `backup.js`، ساختار جدول‌ها را در `profileSchema` و `librarySchema` و تبدیل داده را در `read` و `update` پیدا کن. هر دو تصویر در این ساخت `user_version=1` دارند. در صورت تغییر، هر دو مسیر خواندن و نوشتن، انتقال اولیه و بازکردن مجدد پایگاه را بررسی کن.

| کلید یا داده | محل و قرارداد |
| --- | --- |
| `sourceLearning5` | ردیف‌های متنی JSON در `collection` به ترتیب `position`. نگاشت در حافظه با شناسهٔ پایدار منبع است. |
| `sourceStats5`، `sourceQuality4` و `sourceGenres5` | `totals` برای آمار قدیمی و `providers` برای امتیازها. `scope=-1` عمومی و مقدار نامنفی نمایهٔ سبک قدیمی است. این نمایه را با نام‌های هشت سبک V5 جایگزین نکن. |
| `sourcePlan8` | `sites` به تفکیک `custom`، `off` و `removed`. ترتیب هر گروه حفظ می‌شود. `sources` لینک‌های ذخیره‌شدهٔ کاربر است. |
| `playlists`، `nova6.cues`، `fav` | `lists` و `members` برای فهرست و ترتیب اعضا، `cues.ms` برای موقعیت و `collection` برای علاقه‌مندی‌ها. برای تغییر کلید آهنگ، وابستگی‌های هر سه را هم مهاجرت بده. |
| `tracks` | در تصویر `music`، جدول `songs` دارای `id`، `artist`، `title`، `stamp` و `record` است. ستون آخر دادهٔ کامل ردیف را نگه می‌دارد. جدول جدا از فایل‌های صوتی روی گوشی است. |

### بازیابی انتخابی

- قالب جاری `NavaChin/2` است. `decode` همچنان بخش‌های پشتیبانی‌شدهٔ `NavaChin/1` را می‌خواند. در ساخت ۶۴۳ فهرست `labels` در `SettingsArchive` شامل ۱۹ گروه است. در زمان بازیابی فقط گروه‌های موجود در فایل نمایش داده می‌شوند. فایل JSON رمزگذاری نشده و سقف خواندن و نوشتن آن در Java برابر ۱۲ مگابایت دودویی است. فایل صوتی و مجوز دسترسی منتقل نمی‌شوند.
- `knowledge` شامل نسخهٔ قابل انتقال یادگیری و زنجیرهٔ عمومی است. تابع داخلی `portable` در `knowledge.js` فقط فیلدهای مجاز از حداکثر ۲۰۰ منبع را منتقل می‌کند. در `Knowledge5.restore` اطلاعات هر شناسه با رکورد موجود ترکیب می‌شود. مهلت موقت بررسی، وضعیت سلامت روز و الگوی قرنطینه از گوشی قبلی وارد نمی‌شوند. `plan` سایت‌های شخصی و اولویت‌های قبلی را حمل می‌کند. `sites` لینک‌های ذخیره‌شده را دارد. `privacy` می‌تواند ترجیح حالت خصوصی و گزینه‌های مرتبط را منتقل کند. رضایت ارسال گزارش، پیشنهاد شخصی، کلید دوره‌ای، صف‌ها و نمونه‌های موقت جزو فایل نیستند.
- در خروجی پیش‌فرض، `playlists`، `favorites`، `marks`، `library`، `offline`، `history` و `privacy` انتخاب نشده‌اند. عکس شخصی هم نیازمند انتخاب است. اگر کاربر انتظار پلی‌لیست دارد، ابتدا انتخاب آن بخش را بررسی کن. در بازیابی، بخش‌های موجود در فایل از ابتدا انتخاب شده‌اند.
- `entries` ورودی‌ها را بررسی می‌کند. `validate` پیش از ثبت، زنجیرهٔ عمومی را از ابتدا اعتبارسنجی می‌کند. `Store5.restore` روی کپی کار می‌کند. ثبت بومی دانش با `restore` مرحلهٔ بعد است. امکان موفقیت تنظیمات و شکست ذخیرهٔ بستهٔ عمومی وجود دارد. اگر زنجیره قدیمی‌تر از کف معتبر باشد، دانش فعلی حفظ می‌شود.
- تطبیق فایل مقصد با نام نرمال‌شده، اندازه و مدت انجام می‌شود. `reconcilePhone` تطبیق مبهم را در `offlineRestore` نگه می‌دارد. داده‌های قدیمی `smart2` را حفظ کن. وجود این کلید نشانهٔ وجود ویرایشگر پلی‌لیست هوشمند در رابط امروز نیست.

## ۵. رفتارهای حساس خارج از جست‌وجو

| حوزه | قاعدهٔ حفظ رفتار |
| --- | --- |
| پلیر و بازگشت | `keepPlayerRoute`، `back` و `bindGrip` را با مسیر پوشه، پلیر، صف و بازگشت بررسی کن. برگشت از صف باید پلیر را نشان دهد. بستن پلیر باید همان پوشه و موقعیت فهرست را برگرداند. |
| کاور و کنترل‌ها | نگه‌داشتن سه‌ثانیه‌ای کاور، `noCover603` و جای دکمه‌ها در حالت عادی و ماشین را حفظ کن. تم‌های محرم و رمضان و پس‌زمینه‌ها مستقل از کاورهای حذف‌شده‌اند. |
| فهرست و صف | `windowRows` فقط بخش قابل مشاهده را می‌سازد. روی وجود همهٔ ردیف‌ها در DOM حساب نکن. کلید آهنگ، ترتیب صف، انتخاب چندتایی، موقعیت اسکرول و `markRow16` را نگه دار. |
| گزینه‌های پیش‌فرض | در نصب تازه تم تیرهٔ گرافیت (`carbon`) فعال است. `mini15` و `showSources` و نمایش پیام صوتی و ضبط‌ها خاموش‌اند. تنظیم صریح کاربر را در ارتقا بازنویسی نکن. کاهش جلوه‌ها در گرما مجزای محدودیت حافظه، باتری و کاهش حرکت است. |
| رابط و زبان | فونت مجاز برنامه، ارقام فارسی و انگلیسی، جهت، تم روشن و تیره، عنوان بلند، کنترل لمسی و آیکن‌ها را با اجزای موجود هماهنگ کن. |

## ۶. ساخت و آزمون بدون گوشی

ساخت رسمی ۶۶۴ با JDK 17، Gradle 8.9، Android Gradle Plugin 8.7.3 و Android SDK 35 انجام شد. دستورات زیر برای ریشهٔ کلون سالم با فایل‌های تأییدشدهٔ همان انتشار است. در صورت داشتن مجوز فونت و نبود نسخهٔ محلی، آن را فقط در محیط ساخت از APK تأییدشده استخراج کن. فونت مستقل را به Git اضافه نکن.

</div>

```bash
set -euo pipefail
sha256sum -c SHA256SUMS
font=app/src/main/assets/IRANSansX-Regular.ttf
if [ ! -s "$font" ]; then
  unzip -p NavaChin.apk assets/IRANSansX-Regular.ttf > "$font"
fi
echo "b5c30b514fd30a7386bc831a782816a994aa19781de3aaf9b8bcb15f5dd3e144  $font" | sha256sum -c -
gradle :app:assembleDebug
```

<div dir="rtl">

| دستور ساخت | خروجی |
| --- | --- |
| `gradle :app:assembleDebug` | پسوند `.v5preview` |
| `gradle :app:assembleDebug -Pv5Field` | پسوند `.v5field` |
| `gradle :app:assembleDebug -Pv5Phase2` | پسوند `.v5phase2` |
| `gradle :app:assembleDebug -PfinglishPreview` | پسوند `.finglish` |
| `gradle :app:assembleDebug -PmusicIntentPreview` | پسوند `.searchpreview` |
| `gradle :app:assembleDebug -PuiPolishPreview` | پسوند `.uipreview` |
| `gradle :app:assembleRelease` | `app/build/outputs/apk/release/app-release-unsigned.apk` پیش از امضای رسمی |

همهٔ تنظیمات debug کد همان شاخهٔ جاری را می‌سازند. انتخاب پسوند قدیمی کد تاریخی را بازیابی نمی‌کند. مسیر خروجی debug مشترک است. برای نگهداری چند خروجی، هر کدام را پیش از ساخت بعدی در محل خصوصی مجزا کپی کن. یکسان بودن شناسه برای ارتقا کافی نیست و امضا هم باید سازگار باشد.

برای آزمون میزبان به Node، Python، `cryptography`، Playwright و Chromium نیاز است. آزمون Java از `org.json:json:20250517`، `com.google.code.gson:gson:2.10.1` و `org.xerial:sqlite-jdbc:3.49.1.0` استفاده کرده است. متغیرهای JAR زیر مسیر کامل فایل‌های محلی هستند. اگر از مرورگر نصب‌شده استفاده می‌کنی `CHROME` را به مسیر اجرایی آن تنظیم کن.

</div>

```bash
set -euo pipefail
assets_dir="$(mktemp -d)"
unzip -q NavaChin.apk 'assets/*' -d "$assets_dir"
export NAVA_ASSETS="$assets_dir/assets"
for suite in search_radar offline_transfer lock8 storage5 storage5_boot freshness song_retrieval genre_search v5_freshness music_intent
do
  node "scripts/${suite}_test.js" "$NAVA_ASSETS/"
done
launch_classes="$(mktemp -d)"
javac -d "$launch_classes" app/src/main/java/ir/mehdieslami/navachin/{HeatState,LaunchMotion}.java scripts/LaunchMotionTest.java
java -ea -cp "$launch_classes" ir.mehdieslami.navachin.LaunchMotionTest
for suite in launch heat_folders graphite lyrics_notice player_return search_radar navigation player_theme ui_polish themes normal_player motion8 queue_widgets search search_priority bilingual voice_music finglish v5_search v5_signals
do
  python "scripts/${suite}_test.py"
done
python scripts/v5_native_test.py "$JSON_JAR" "$GSON_JAR" "$SQLITE_JAR"
```

<div dir="rtl">

برای اجرای مجموعه‌ها، فایل‌های رابط بستهٔ مورد آزمون و پوشهٔ رابط مخزن باید یکسان باشند. بعضی اسکریپت‌ها مستقیم از سورس می‌خوانند. در نامزد ساخت، فایل‌های رابط استخراج‌شده از APK با سورس مقایسه شده‌اند. برای سنجش تغییرات منتشرنشده، در فرمان استخراج مسیر فایل همین ساخت را جایگزین کن. آزمون JVM کد جاوا را با کلید آزمایشی، SQLite و شبکهٔ ساختگی می‌سنجد. از اطلاعات خصوصی واقعی برای fixture استفاده نکن.

### چه چیزی تأیید شده است؟

| محدوده | شواهد | باقی‌مانده |
| --- | --- | --- |
| فایل رسمی ۶۶۴ | ساخت Debug و Release، امضای سازگار با ۶۶۳، هم‌ترازی، محتویات ZIP و دارایی‌های برنامه، حفظ ۳۹ ردیف قبلی از ۴۲ نتیجه، جزئیات و فرمان‌های پخش | آزمون رابط در Chromium با داده و پل شبیه‌سازی‌شده انجام شد. نصب و سنجش عملکرد روی گوشی انجام نشد. |
| فایل رسمی ۶۵۹ | ساخت Debug و Release، تطبیق گواهی با ۶۵۸، تراز، فونت و همهٔ دارایی‌ها، ZIP، تصمیم شروع و زمان‌بندی، گرما، تم، حباب متن، فیلترها و بازگشت از پلیر | آزمون‌ها روی JVM و مرورگر با پل ساختگی اجرا شدند. نصب، ارتقا، قفل و گرمای واقعی گوشی بررسی نشدند. |
| فایل رسمی ۶۵۶ | ساخت تمیز Debug و Release، امضای v3، مقایسهٔ مجوزها و گواهی با ۶۵۵، کنترل فونت، دارایی‌ها، تراز و ZIP، آزمون زمان‌بندی و انتقال لوگو در چهار اندازه و هر دو زبان | نمایش واقعی شروع اندروید، نصب و ارتقا روی دستگاه بررسی نشدند. |
| فایل رسمی ۶۵۵ | ساخت Debug و Release، امضای v3، تأیید فونت و مجوزها، [آزمون تب‌ها](DOWNLOADS.fa.md) و بررسی محتوای APK و ZIP | نصب، ارتقا و مشاهدهٔ حرکت روی گوشی انجام نشدند. |
| فایل رسمی ۶۵۴ | ساخت Debug و Release، امضای v3، تأیید فونت و مجوزها، [آزمون صف و رابط](DOWNLOADS.fa.md)، کنترل APK و ZIP | نصب، ارتقا و سرعت واقعی روی گوشی بررسی نشدند. |
| فایل رسمی ۶۵۳ | [ساخت Debug و Release و بررسی چهار کادر در کروم](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52437192174)، بررسی آفلاین جست‌وجو، تطبیق گواهی، دارایی‌ها، هش و ZIP | نصب و ارتقا روی دستگاه و دریافت زنده بررسی نشدند. |
| فایل رسمی ۶۵۲ | [ساخت Debug و Release و بررسی چیدمان](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52376453089)، تطبیق گواهی و دارایی‌ها، هش و ZIP | نصب و ارتقا روی گوشی و دریافت زنده بررسی نشدند. |
| فایل رسمی ۶۵۱ | [ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52372698398)، [بررسی آفلاین متن](../scripts/lyrics_lookup_test.js)، گواهی اصلی، امضای v3، مقایسهٔ دارایی‌ها، هش و ZIP | نصب، ارتقای ۶۵۰ به ۶۵۱ و دریافت آنلاین روی گوشی بررسی نشده‌اند. |
| فایل رسمی ۶۴۵ | ساخت تمیز، اثر انگشت گواهی در قیاس با ۶۴۴، امضای v3، شناسه، نسخه، مجوزها، تراز، فونت و یکسان بودن APK با تنها عضو ZIP بررسی شدند. [۲۶ مجموعه‌آزمون پیش‌نمایش](SEARCH-RADAR.fa.md) پیش از درخواست انتشار اجرا شدند. | به درخواست مالک آزمون‌های برنامه تکرار نشدند. ارتقا روی دستگاه و ارسال به بازار انجام نشد. |
| فایل رسمی ۶۴۴ | [ساخت تمیز و آزمون‌های بدون دستگاه](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52266895308)، شناسه و مجوزها، نسخه، گواهی اصلی در مقایسه با ۶۴۳، تراز، فونت، تطابق دارایی‌ها، امضای v3 و یکسان بودن APK با تنها عضو ZIP بررسی شدند. | ارسال به کافه‌بازار انجام نشد. |
| رابط | [آزمون رابط](../scripts/ui_polish_test.py) به فارسی و انگلیسی در سه اندازه، فهرست‌ها، تغییر تم، پیش‌نمایش و دو حالت پلیر را بررسی کرد. [آزمون صف و ویجت](../scripts/queue_widgets_test.py) مسیر نبود تصویر را هم پوشش داد. | نمایش واقعی در لانچر گوشی بررسی نشده است. |
| فینگلیش | [آزمون مرورگر](../scripts/finglish_test.py) ۲۶ عبارت از جمله ۶ واژهٔ خارج از واژه‌نامه، حالت اقتصادی و خصوصی، ورودی صوتی، توقف و نتیجهٔ آفلاین را بررسی کرد. | این سناریوها با دادهٔ ساختگی اجرا شدند. دقت تلفظ نام‌های کمیاب و پوشش سایت‌های زنده از این تعداد به دست نمی‌آید. |
| جست‌وجو | [آزمون مرورگر](../scripts/v5_search_test.py) روی دارایی‌های APK با پل ساختگی، ۱۴ سناریوی تحلیل و ۱۰ جست‌وجو و ۱۰ فرمان پخش محلی با صفر درخواست sync را پوشش داد. | این نتیجه دربارهٔ فراخوانی همگام‌سازی از مسیر کاربر است. کار زمان‌بندی‌شدهٔ مستقل ممکن است در همان زمان اجرا شود. |
| گزارش و قطعی | [آزمون صفحه‌ها](../scripts/v5_signals_test.py)، [آزمون صف](../scripts/v5/SignalTest.java) و [آزمون همگام‌سازی](../scripts/v5/SyncTest.java) گذشتند. به‌ترتیب ۳ درخواست، ۳ دسترسی، ۲ استخراج، ۲ تلاش پخش و ۱ پخش موفق در دادهٔ ساختگی ثبت شد. | استقرار دو مسیر تازه، رفتار واقعی پلیر و زمان‌بند و شرایط شبکهٔ گوشی با این آزمون‌ها اثبات نمی‌شود. |
| دستگاه | تست نصب و استفادهٔ اندروید طبق ترجیح مالک با خود اوست. آزمون قدیمی ساخت Field در گزارش همان نسخه ثبت شده است. | ارتقا از ۶۴۴ بدون حذف داده، پخش و اعلان و بلوتوث، حفظ ویجت‌ها، بازیابی روی گوشی دوم و رابط دستگاه واقعی در ساخت ۶۴۵ تأیید نشده‌اند. |

### پایان هر نوبت

تفاوت فایل‌ها و نتیجهٔ `git diff --check` و `git diff --cached --check` را بررسی کن. اگر فقط متن عوض شد، پیوندها، نمایش فارسی، درستی نام توابع و تطابق نسخه و هش‌ها را بررسی کن. برای تغییرات برنامه، آزمون مرتبط و ساخت را انجام بده. طبق ترجیح مالک، تست روی گوشی و شبیه‌ساز را به او بسپار، مگر درخواست همان نوبت تغییر کند. نتیجهٔ انجام‌نشده را موفق گزارش نکن.

فقط در صورت درخواست انتشار، [مراحل ساخت رسمی](MAINTENANCE.fa.md) را اجرا کن. گردش‌کار فعلی برای push عادی روی `main` کارهای ساخت و شبیه‌ساز دارد. اگر فقط فایل‌های راهنما را منتشر می‌کنی و آزمون دستگاه درخواست نشده، مانند کامیت مستندات `b777562` می‌توانی از `[skip ci]` در پیام همان کامیت استفاده کنی. در گردش‌کار ۶۶۴ شرط `github.event.before` روی سر قبلی main یعنی `0638517` تنظیم شده است. این شناسه لزوماً والد مستقیم کامیت انتشار نیست. اجرای دستی این گردش‌کار ریلیز نمی‌سازد. هیچ‌وقت کلید، رمز، فایل پشتیبان کاربر یا متن گزارش واقعی را به Git، Actions یا مدارک عمومی وارد نکن.

## متن آماده برای گفت‌وگوی بعدی

> توسعهٔ NavaChin را از آخرین وضعیت واقعی مخزن MehdiEslami1221/NavaChin ادامه بده. ابتدا AGENTS.md، docs/AI-HANDOFF.fa.md و بخش مرتبط docs/MAINTENANCE.fa.md را بخوان. برای جست‌وجو، docs/FINGLISH.fa.md و docs/ANDROID-V5-641.fa.md را بخوان. اگر تغییر به قرارداد سرور مربوط است کد همان شاخه را هم بررسی کن. وضعیت main، تگ رسمی، تفاوت سورس و خروجی، شاخهٔ در حال کار و تغییرات محلی را قبل از ویرایش مشخص کن. داده‌ها، شناسه، امضا و عملکرد بخش‌های دیگر را حفظ کن. اگر کد را تغییر دادی، برنامه را بساز و آزمون‌های مرتبط را بدون گوشی اجرا کن. تست گوشی و شبیه‌ساز با خودم است. گزارش‌های آزمایشی را فقط در محیط ساختگی اجرا کن. تغییر نسخه و انتشار فقط با درخواست صریح من باشد. در پایان نتیجه، محدودیت‌ها و تغییر مستندات را گزارش کن.
>
> درخواست این نوبت من …

</div>
