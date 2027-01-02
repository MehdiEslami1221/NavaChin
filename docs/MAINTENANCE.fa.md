<div dir="rtl">

# راهنمای نگهداری و انتشار نواچین

## [نواچین ۶.۹.۴ · ساخت ۷۱۱](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.9.4-build711)

عنوان آهنگ و تب فعال در پلیر واضح‌تر شده‌اند. نوشته‌های جست‌وجو، فهرست آهنگ‌ها، دانلودها و تنظیمات خواناترند. در متن زمان‌بندی‌شده، خط جاری درشت‌تر و پررنگ‌تر است.

مبنای main برابر `72b246d7e222d2d3abfdba69492193a69480e6fe`، تگ `v6.9.4-build711` و درخت app برابر `c61247b34cdfe36e18063c5918e068f5809f50cb` است. در themes.css وزن ۵۰۰ از Regular با تأکید ملایم روی برچسب‌های کوتاه و وزن ۶۰۰ از Bold استفاده می‌کند. بستهٔ Eco وزن میانی مستقل ندارد. پیش از ساخت هر دو فایل `IRANSansX-Regular.ttf` و `IRANSansX-Bold.ttf` را از APK تأییدشده فقط در محیط خصوصی در `app/src/main/assets` بگذارید. فهرست مجاز MainActivity هر دو را می‌پذیرد. روی دارایی‌های استخراج‌شده با NAVA_ASSETS و CHROME آزمون‌های scripts/typography711_test.py و scripts/navigation_test.py را اجرا کنید. نصب روی گوشی واقعی بررسی نشده است.

## نسخهٔ ۶.۹.۳ · ساخت ۷۱۰

[انتشار v6.9.3-build710](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.9.3-build710) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.9.3-build710) · [مبنای ۶.۹.۲ در main](https://github.com/MehdiEslami1221/NavaChin/commit/e0f6794af8faaf662b87d0a4368e237a5ec553bb)

خروجی `ir.mehdieslami.navachin` با `versionCode=710` و `versionName=6.9.3` از درخت `app` با شناسهٔ `e77e721216704819ec44e4eb768a17107a4a7b3e` ساخته شد. Gradle 8.9 با SDK 35 و JDK 21 هر دو خروجی Debug و Release را ساخت. کلید و رمز امضا خارج از مخزن ماندند. ZIP فقط شامل `NavaChin-6.9.3-build710.apk` است و محتوای آن با APK مستقل یکسان است.

```text
e81d39a8512094ab50f2dde08a3d641c22c2db76f9aab13ea5e02061e6be168a  NavaChin.apk
616b4b960123e9e6899405c0764840eed847a89d3cf0ebe6aec9e2b03c3685ef  NavaChin.zip
```

در ساخت ۷۰۹، لمس حباب در آزمون مرورگر زمان نمایشی ۷۲ ثانیه را به حدود ۹ ثانیه می‌برد. در ساخت ۷۱۰، لمس نقاط مختلف حباب و سپس باز کردن پلیر کامل، زمان نمونه را روی ۷۲ ثانیه نگه داشت و هیچ فرمانی به پل پخش نفرستاد. لمس عمدی وسط نوار زمان یک فرمان `seek` فرستاد. هنگام بررسی این خطا علاوه بر فرمان‌ها، مقدار `previewSeek` را هم کنترل کنید. پیش‌نمایش ناخواسته ممکن است قبل از رسیدن رویداد `change` رخ دهد.

روی دارایی‌های استخراج‌شده از APK امضاشده، `scripts/verify-ui.cjs` و آزمون‌های مرورگر `navigation_test.py`، `home703_test.py`، `normal_player_test.py`، `player_return_test.py`، `player500_test.py`، `player_theme_test.py` و `backup_test.py` موفق بودند. برای تکرار آزمون‌ها `NAVA_ASSETS` را به پوشهٔ `assets` استخراج‌شده و `CHROME` را به مرورگر Chromium تنظیم کنید. آزمون جداگانهٔ صفحهٔ کوچک، تغییر زبان، مکث، تایمر، جمع و باز کردن نوار در انتهای صفحه و تغییر جهت نیز موفق بود.

برای ارتقا از ۷۰۹، شناسهٔ بسته و گواهی SHA-256 با اثر انگشت `2d659a8de7dcb7e99918e3c9fe4858ef91bda0827806a536796104031d60c296` یکسان‌اند و شمارهٔ ساخت افزایش یافته است. خروجی بررسی مانیفست فقط در دو فیلد نسخه تفاوت داشت. `apksigner`، `zipalign` و مقایسهٔ مجوزها موفق بودند. آزمون‌ها از پل شبیه‌سازی‌شده در Chromium استفاده کردند. نصب ارتقایی و شنیدن صدای واقعی روی گوشی یا شبیه‌ساز اندروید انجام نشد.

## نسخهٔ ۶.۹.۲ · ساخت ۷۰۹

[انتشار v6.9.2-build709](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.9.2-build709) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.9.2-build709) · [مبنای ۶.۹.۱ در main](https://github.com/MehdiEslami1221/NavaChin/commit/97ddb80bf39a6c56dd826fec1939ceb38f839252) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53203393811)

برای `ir.mehdieslami.navachin` با `versionCode=709`، [ساخت آزمایشی](https://github.com/MehdiEslami1221/NavaChin/commit/282003c7b2dec605d17d58ffadba13c35a2025f6) با Gradle 8.9 و SDK 35 هر دو خروجی Debug و Release را ساخت. درخت `app` با شناسهٔ `1ae8fe8bb6a9f4f17ebc38d4de5edab08fa1b191` در نسخهٔ آزمایشی و رسمی یکسان است. فونت با تطبیق هش از بستهٔ ۷۰۸ به محیط ساخت اضافه شد. امضا با کلید اصلی به‌صورت محلی انجام شد. گواهی، تراز بسته، شناسه، نسخه، مجوزها، محتویات ZIP و تطابق همهٔ دارایی‌ها با خروجی مورد آزمون بررسی شدند.

حجم APK از ۲٬۹۶۶٬۴۶۱ به ۲٬۸۷۲٬۱۸۰ بایت رسید. از کاهش ۹۴٬۲۸۱ بایتی، ۸۸٬۳۶۸ بایت مربوط به دادهٔ تصویر قدیمی هلال بود. روی دو فایل `style.css` و `themes.css` تعداد قواعد CSS خارج از فریم‌های انیمیشن از ۲٬۷۴۶ به ۲٬۵۵۱ رسید. انیمیشن بلااستفادهٔ `bounceBar` هم حذف شد.

- APK · `f922237d78ece4abcc10be6c1aa7f28050bfa8eeae470d9326923463b2171701`
- ZIP · `ce34022802017b118b1cea962361d0d5ff0560b2f123779a9dc8d2b2d4ce007c`

با `NAVA_ASSETS` روی دارایی‌های استخراج‌شده و `CHROME` روی مرورگر، آزمون‌های رابط رمضان، خانه، سبک‌ها، فهرست‌ها، لمس، ورودی‌ها، پیمایش، دانلود، صف، پلی‌لیست، پشتیبان‌گیری و اشتراک پیوند اجرا شدند. آزمون‌های جست‌وجو، ترتیب منابع، آلبوم، رادار، متن آهنگ، ذخیره‌سازی و تاریخ V5 گذشتند. در مقایسهٔ محلی CSS دو نسخه روی رابط ۷۰۹، ابعاد و ویژگی‌های بررسی‌شده در ۲۰ حالت فارسی و انگلیسی یکسان بودند. هر هشت پس‌زمینه بارگذاری شدند و تبدیل شناسه‌های قدیمی کاور بررسی شد.

دو آزمون قدیمی در هر دو ساخت ۷۰۸ و ۷۰۹ محدودیت دارند. در `freshness_test.js` مقدار اولیهٔ `libraryGenre` در محیط آزمایشی جا افتاده است. با مقدار خالی در نسخهٔ موقت آزمون، هر دو اجرا موفق بودند. `touch675.py` برای کارت افقی `.pick9` انتظار هاله دارد که با طراحی فعلی سازگار نیست. آزمون جاری `feedback697_test.py` لمس، نشانگر و ۱۰ پالت روشن و تیره را با موفقیت بررسی کرد. آزمون‌های مخزن دست‌نخورده‌اند. نصب و ارتقا روی دستگاه و جست‌وجوی زنده اجرا نشدند.

## نسخهٔ ۶.۹.۱ · ساخت ۷۰۸

[انتشار v6.9.1-build708](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.9.1-build708) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.9.1-build708) · [مبنای ۶.۹.۰ در main](https://github.com/MehdiEslami1221/NavaChin/commit/4c07492acae0aa29a9d1d5f6a3d7e27f8f356fe6) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53190980842)

کد نسخه `708` و شناسهٔ برنامه `ir.mehdieslami.navachin` است. درخت `app` در [ساخت آزمایشی](https://github.com/MehdiEslami1221/NavaChin/commit/39828acf0a0af59215ed45067263c3e5c2b7fe36) و بستهٔ انتشار یکسان است و شناسهٔ آن `6325615af7c23d6e7819f6791e89291ef219c6bb` است. ساخت Debug و Release روی GitHub Actions با Gradle 8.9 و SDK 35 انجام شد. گواهی اصلی در محیط محلی برای امضا استفاده شد. فونت با تطبیق هش از بستهٔ ۷۰۷ اضافه شد. مجوزهای اندروید، منبع زمان پخش و داده‌های ذخیره‌شده تغییر نکردند.

- APK · `686a17407c854c16f17907f8fef3e8094a06efcf43ee12e020d8d976bf0bd7fb`
- ZIP · `7573094083379972b510e02d11ba76d6b75265ed9c977a3abdf5cf69b6b2e776`

برای بازآزمایی، متغیر `NAVA_ASSETS` را به پوشهٔ assets استخراج‌شده از بسته و `CHROME` را به مرورگر تنظیم کنید. آزمون `scripts/genres_test.py` عنوان، مقصد، کادر جست‌وجو و دستهٔ شش کارت را در فارسی و انگلیسی می‌سنجد. آزمون `scripts/music_intent_test.js` اولین درخواست هر سبک را با پاسخ‌های ساختگی کنترل می‌کند. عبارت مستقل «نوحه» در `musicPlan` اولویت دارد و «مداحی» برای تکمیل نتیجه‌ها حفظ می‌شود.

آزمون `scripts/home703_test.py` موقعیت نوار و شمارنده را هنگام گذر از دقیقهٔ دهم، تغییر رنگ تم، محو شدن بدون جابه‌جایی، زمان نامعلوم، مکث و کاهش حرکت بررسی می‌کند. چیدمان کارت‌ها در عرض‌های ۳۲۰، ۳۶۰، ۳۹۰ و ۶۰۰، کنترل‌های پخش در عرض‌های ۳۲۰ و ۳۸۰ و بازخورد لمس و محتوای بی‌کلام با پل شبیه‌سازی‌شده در Chrome آزموده شدند. محتوای رابط بستهٔ امضاشده با خروجی مورد آزمون و APK داخل ZIP با فایل اصلی تطبیق داده شد. نصب و ارتقا روی دستگاه و جست‌وجوی زنده در سایت‌ها انجام نشد.

## نسخهٔ ۶.۹.۰ · ساخت ۷۰۷

[انتشار v6.9.0-build707](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.9.0-build707) · [مبنای اندروید](https://github.com/MehdiEslami1221/NavaChin/commit/c3df265e6291ec39452b4a6c999a2aa0265d9b6f) · [استقرار سرور](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53175523964)

مسیر /share در Manifest فقط روی دامنهٔ navachin.mehdieslami.ir ثبت شده است. پیوند از منوی آهنگ آنلاین در library/details.js به library/trackLinks.js، پل MainActivity و TrackLink.java می‌رسد. برای باز کردن، shared و receive در شروع و ورود دوباره اجرا می‌شوند. پیش از تغییر صف، بررسی فایل صوتی با منبع اصلی انجام می‌شود. در تغییر این بخش، باز شدن فایل محلی، اشتراک‌گذاری خود برنامه، تنظیمات، پخش و قرارداد همگام‌سازی را مستقل نگه دارید.

درخت app این نسخه 39df84a4894f4d52b3257ca5c23ba3dfeab766fe است. سرور در شاخهٔ experimental/navachin-cloud-sync در کامیت 57a2f69480fa1be08776e0bcd92688a6863e6165 دو فایل ثابت share و assetlinks.json را مستقیم ارائه می‌کند. مسیرهای عادی Worker و داده‌های پنل تغییر نکردند. قالب نسخهٔ ۱ بعد از # شامل آرایهٔ عنوان، خواننده و نشانی عمومی در JSON با UTF-8، zlib و Base64URL است. محتوا رمزنگاری نشده و نشانیِ منبع باید هنوز معتبر باشد. از ارسال نشانی‌های دارای اطلاعات ورود یا پارامترهای شناخته‌شدهٔ امضا خودداری می‌شود. برای حفظ لینک‌های قبلی، نسخهٔ ۱ و گواهی اصلی را در تغییرهای آینده نگه دارید.

ساخت‌های debug و release با Gradle 8.9 و SDK 35 و بررسی امضا و هم‌ترازی موفق بودند. آزمون TrackLinkTest.java برگشت متن، مسیر دکمهٔ مرورگر، خرابی و حجم بازشده را کنترل می‌کند. برای آزمون رابط، NAVA_ASSETS را به assets استخراج‌شدهٔ APK و CHROME را به مرورگر تنظیم کرده و scripts/track_links707_test.py را اجرا کنید. در ساخت ۷۰۷ نسخهٔ فارسی و انگلیسی با پل شبیه‌سازی‌شده و صدای ساختگی بررسی شد. نصب و ارتقا و باز کردن از پیام‌رسان روی گوشی آزموده نشد.

- APK SHA-256 `6c2c5d8f2fd3767e5799f0464f9ead129b6acb814354cbd7adcf168c8e42d6b2`
- ZIP SHA-256 `da5110afd46c0dd65c4b5c581f6fcf03963a648b28ef052cc36b98febe9fd911`

## نسخهٔ ۶.۸.۶ · ساخت ۷۰۶

[انتشار v6.8.6-build706](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.6-build706) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.8.6-build706) · [مبنای ۶.۸.۵ روی main](https://github.com/MehdiEslami1221/NavaChin/commit/f8d3ef00231550bd46d297f8ad74d2300657a2bf)

درخت `app` برابر `4c634ed24b405b049c25da01c49b4293a2d2db8a` و کد نسخه `706` است. در انتشار، تگ را با کامیت انتشار و فایل‌ها را با `SHA256SUMS` تطبیق دهید.

- APK · `74b941e179b367e66837ed8c42bea1631e634fda46c2dbce0220dd863b06f375`
- ZIP · `9c418321f5509f634176b4e012cc5413cecbb2e9c1b5b2259b27a3ab5e3900c2`

نسخه‌های Debug و Release با Gradle 8.9 ساخته شدند. فونت با همان هش از بستهٔ ۷۰۵ به مسیر محلی و نادیده‌گرفته‌شدهٔ assets اضافه شد. گواهی برنامه، مجوزها، هم‌ترازی، محتویات ZIP و تطبیق ماژول‌های رابط با APK بررسی شدند. از کلید و رمز فقط در محیط محلی استفاده شد.

برای بازآزمایی، متغیر `NAVA_ASSETS` را روی پوشهٔ assets استخراج‌شده از APK تنظیم کنید. آزمون‌های `scripts/queue706_test.py` و `scripts/collections694_test.py` در Chromium آفلاین با پل شبیه‌سازی‌شده، صف ۳۲۲ آهنگی، پرش، ثبت و بازیابی نشان، تأیید حذف، بازگشت به پلیر و پنج حالت فیلتر را در دو زبان و حالت افقی و عمودی بررسی کردند. نصب و ارتقا روی دستگاه آزمایش نشدند.

## نسخهٔ ۶.۸.۵ · ساخت ۷۰۵

[انتشار v6.8.5-build705](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.5-build705) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.8.5-build705) · [مبنای ۶.۸.۴ روی main](https://github.com/MehdiEslami1221/NavaChin/commit/c94c3fae689c53939f78e83607c9a0bd7a997dd7)

درخت `app` برابر `ac5c247828fee64ac4e40d2d5932dc38402d6238` و کد نسخه `705` است. در انتشار، تگ را با کامیت انتشار و فایل‌ها را با `SHA256SUMS` تطبیق دهید.

- APK · `0f2ae06e0083ba90a4f96d7b1f1fa69c9c613425f6b8a7ed9ecae13e3b419ed0`
- ZIP · `101d9d08b0813922a6b307a29553ee9774635c11176e7c6ae93b221839e29778`

ساخت آفلاین Debug و Release، امضا، هم‌ترازی، یکسانی مجوزها با ۷۰۴ و تطبیق فایل‌های رابط داخل بسته بررسی شدند. برای بازآزمایی، `NAVA_ASSETS` را روی پوشهٔ assets استخراج‌شده از بسته بگذارید. `scripts/feedback697_test.py` در Chromium آفلاین فاصله از جداکننده و تصویر، شدت رنگ، نبود خط دور و لغو لمس را بررسی می‌کند. آزمون روی گوشی واقعی انجام نشده است.

## نسخهٔ ۶.۸.۴ · ساخت ۷۰۴

[انتشار v6.8.4-build704](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.4-build704) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.8.4-build704) · [مبنای ۶.۸.۳ روی main](https://github.com/MehdiEslami1221/NavaChin/commit/d36f7153c227327ec3da72f0445f5c570a0d7675)

درخت `app` برابر `e0e71e65642826a13e4dd08ecfd274d62a8f26d5` و کد نسخه `704` است. در انتشار، تگ را با کامیت انتشار و فایل‌ها را با `SHA256SUMS` تطبیق دهید.

- APK · `21699e40392ae30224b4217a47df39657fe6f26385247962cc956c38671cce97`
- ZIP · `27139ec0b22e022eb13f892df58fbce6e4ee5284b0d52e4b757d62b3086acd1c`

ساخت آفلاین Debug و Release، امضا، هم‌ترازی، یکسانی مجوزها با ۷۰۳ و تطبیق فایل‌های رابط داخل بسته بررسی شدند. برای بازآزمایی، `NAVA_ASSETS` را روی پوشهٔ assets استخراج‌شده از بسته بگذارید. `scripts/lists704_test.py` پیش‌فرض‌های موسیقی گوشی، ذره‌بین و حرکت متن فارسی و انگلیسی را در Chromium آفلاین با دادهٔ آزمایشی بررسی می‌کند. `scripts/layouts695_test.py` تنظیم ذخیره‌شدهٔ سه ستون را پوشش می‌دهد. آزمون روی گوشی واقعی انجام نشده است.

## نسخهٔ ۶.۸.۳ · ساخت ۷۰۳

[انتشار v6.8.3-build703](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.3-build703) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.8.3-build703) · [مبنای ۶.۸.۲ روی main](https://github.com/MehdiEslami1221/NavaChin/commit/10afc36b5c5875c31d47ad7e2a0d599ae454f791)

درخت `app` برابر `407159875871e80485d4842b9ca64774d79b8cdd` و کد نسخه `703` است. در انتشار، تگ را با کامیت انتشار و فایل‌ها را با `SHA256SUMS` تطبیق دهید.

- APK · `046982d502765ef30e27a7e15bd14c88817457dcfdc415ebc7403c53e81ab6b1`
- ZIP · `34c50990600181bd925b3ff732d6e9d87181135c5adbc1fdb0d6fc2805bb9091`

ساخت آفلاین Debug و Release، امضا، هم‌ترازی، یکسانی مجوزها با ۷۰۲ و تطبیق فایل‌های رابط داخل بسته بررسی شدند. آزمون `scripts/home703_test.py` با Chromium آفلاین و دادهٔ آزمایشی، کارت پخش، جست‌وجو، نگه داشتن انگشت، تغییر نمای پوشه و ماندگاری ترتیب را در فارسی و انگلیسی بررسی می‌کند. مسیر پوشهٔ assets استخراج‌شده را در `NAVA_ASSETS` قرار دهید. آزمون روی گوشی واقعی انجام نشده است. هنگام بررسی دستی از ۷۰۲ به‌روز کنید، با آهنگی دارای کاور و بدون کاور زمان را مقایسه کنید و ترتیب مستقل پوشه و آهنگ را پس از بازگشایی بررسی کنید.

## نسخهٔ ۶.۸.۲ · ساخت ۷۰۲

[انتشار v6.8.2-build702](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.2-build702)

مبنای این اصلاح در شاخهٔ `main`، [نسخهٔ ۶.۸.۱ با ساخت ۶۹۷](https://github.com/MehdiEslami1221/NavaChin/commit/31b3fab424fbeba02d64011ba70d3232224e070b) است. برای جلوگیری از تکرار کد ساخت نسخه‌های کنارگذاشته‌شده، `versionCode=702` انتخاب شد.

- شناسهٔ برنامه `ir.mehdieslami.navachin`، نام نسخه `6.8.2` و درخت `app` برابر `99d7efb1b0e8b334d1423f358468b21e20875735` است.
- SHA-256 فایل APK برابر `2c70ad328c4a11048df9212681dc7c92796c88382c0b6f73a79123eb264e5eb6` است.
- SHA-256 فایل ZIP برابر `5526a8d664ecbcdaed62576a40f446459cb2e56c1fff7f7e82bb549a9c35fd80` است. تنها عضو آن `NavaChin-6.8.2-build702.apk` با بستهٔ اصلی یکسان است.
- اثر انگشت گواهی SHA-256 برابر `2d659a8de7dcb7e99918e3c9fe4858ef91bda0827806a536796104031d60c296` است. امضای v3، تراز بسته و برابری مجوزها و فونت با نسخهٔ ۶.۸.۱ تأیید شد.

هر دو خروجی Debug و Release با Gradle 8.9، JDK 21 و SDK 35 ساخته شدند. برای تکرار آزمون‌ها از ریشهٔ پروژه با Playwright و مسیر Chromium در `CHROME` اجرا کنید.

```bash
set -eu
sha256sum -c SHA256SUMS
check_dir="$(mktemp -d)"
unzip -q NavaChin.apk 'assets/*' -d "$check_dir"
export NAVA_ASSETS="$check_dir/assets"
node scripts/verify-ui.cjs "$NAVA_ASSETS"
mkdir -p shots
for test in feedback697 navigation691 collections694 layouts695 fields696 playlists playlist_scroll downloads; do
  python3 -B "scripts/${test}_test.py"
done
```

روی فایل‌های APK با پل شبیه‌سازی‌شده و داده‌های ساختگی، آزمون‌ها گذشتند. به‌ویژه در عرض‌های ۳۲۰، ۳۹۰ و ۴۱۰ پیکسل بازخورد لمس یا ماوس و برای ۱۰ تم در دو حالت روشن و تیره رنگ ردیف‌ها بررسی شد. آزمون روی گوشی، شبیه‌ساز و ارتقای نصب قبلی انجام نشد. قالب ذخیره‌سازی تغییر نکرده است. [یادداشت نسخه](releases/v6.8.2-build702.md)

## نسخهٔ ۶.۸.۱ · ساخت ۶۹۷

[انتشار v6.8.1-build697](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.1-build697) · [ساخت اندروید](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53086681797/job/164388580674) · [بررسی بستهٔ امضاشده](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53087195001)

مبنای این انتشار، [ساخت ۶۹۶ در main](https://github.com/MehdiEslami1221/NavaChin/commit/5ca458477671ae5c4788f29788263252eaf76e99) است. شناسهٔ برنامه `ir.mehdieslami.navachin`، نام نسخه `6.8.1` و `versionCode=697` است. درخت `app` در نسخهٔ ساخته‌شده و کد انتشار `7458a1352dc182ceb086ec829fcb6be78788e6c5` است. هر دو خروجی Debug و Release با JDK 17، Gradle 8.9 و SDK 35 ساخته شدند. فونت IRANSansX در زمان ساخت از APK مرجع با هش تأییدشده تأمین شد.

- هش SHA-256 فایل APK برابر `67c10944cab64969303ceb4793224229e4bf54a3b3bed85bb52436900e32c442` است.
- هش SHA-256 فایل ZIP برابر `c4700ceffdb98d3ac5119642e8f40cdf627ec2a4192bbe84960b8f028eb64287` است. تنها عضو آن `NavaChin-6.8.1-build697.apk` با APK ریشه یکسان است.
- اثر انگشت SHA-256 گواهی `2d659a8de7dcb7e99918e3c9fe4858ef91bda0827806a536796104031d60c296` است. امضای v3 و تراز بسته تأیید شد. مجوزها و گواهی با ساخت ۶۹۶ یکسان‌اند.

### آزمون رابط روی فایل‌های APK

با نصب Playwright و تعیین مسیر Chromium در `CHROME`، از ریشهٔ مخزن اجرا کنید.

```bash
set -eu
sha256sum -c SHA256SUMS
check_dir="$(mktemp -d)"
unzip -q NavaChin.apk 'assets/*' -d "$check_dir"
export NAVA_ASSETS="$check_dir/assets"
node scripts/verify-ui.cjs "$NAVA_ASSETS"
python3 -B scripts/feedback697_test.py
python3 -B scripts/playlist_scroll_test.py
python3 -B scripts/playlists_test.py
python3 -B scripts/downloads_test.py
```

آزمون‌های مرورگر از دادهٔ ساختگی و پل شبیه‌سازی‌شدهٔ اندروید استفاده می‌کنند. در پلی‌لیست، بازخورد لمس برای ۱۰ تم در دو حالت روشن و تیره بررسی شد. اندازه، آیکن، رنگ و نام دسترس‌پذیر دکمهٔ پخش با موسیقی گوشی مقایسه شد. پیمایش فهرست‌های ۱۸ و ۱۲۰ آهنگی، فاصلهٔ انتخاب از جداکننده در وضعیت دانلود و سبک موسیقی، و لغو رنگ لمس هنگام حرکت بررسی شدند. نصب، ارتقا و پخش واقعی روی گوشی یا شبیه‌ساز اجرا نشد. قالب داده‌ها و کلیدهای ذخیره‌سازی تغییر نکردند.

برای تأیید انتشار، [یادداشت نسخه](releases/v6.8.1-build697.md)، کامیت تگ و `main` را با نتیجهٔ گردش‌کار Android مطابقت دهید. `SHA256SUMS` دریافتی را با نسخهٔ ریشه مقایسه و روی APK و ZIP دریافتی بررسی کنید.

## نسخهٔ ۶.۸.۰ · ساخت ۶۹۶

مبنا [۶.۷.۰ با کد ۶۹۵](https://github.com/MehdiEslami1221/NavaChin/commit/dc9efaff6509b32c3ec603788d40f60fe867d63d) روی شاخهٔ `main` است. درخت `app` این ساخت `d8bbb14001ea5aa5b4d20d48bb6485caa009adbe` و تگ انتشار آن `v6.8.0-build696` است. پیش از اعلام انتشار، مطابقت تگ با کامیت، شناسهٔ درخت و هش فایل‌های [GitHub Releases](https://github.com/MehdiEslami1221/NavaChin/releases) را بررسی کنید.

شناسهٔ برنامه `ir.mehdieslami.navachin`، نام نسخه `6.8.0` و `versionCode=696` است. ساخت Debug و Release با JDK 21، Gradle 8.9 و SDK 35 در محیط محلی انجام شد. فونت در زمان ساخت از بستهٔ مرجع با هش تأییدشده تأمین شد و فایل مستقل آن وارد مخزن نمی‌شود. مجوزهای APK با ساخت ۶۹۵ یکسان‌اند. `zipalign`، امضای v3 و تطابق گواهی با ساخت ۶۹۵ بررسی شد.

- هش SHA-256 فایل APK برابر `235517d5640f81c15670f88f6de34942578d4e4408f409b6660f5b15b6124b12` است.
- هش SHA-256 فایل ZIP برابر `333b4083f52dd9956afb14461d844c52d3c17341275abaa93026ee6c7a7eb59c` است. تنها عضو آن `NavaChin-6.8.0-build696.apk` است که بایت‌به‌بایت با APK ریشه یکسان است.
- اثر انگشت SHA-256 گواهی `2d659a8de7dcb7e99918e3c9fe4858ef91bda0827806a536796104031d60c296` است.

### آزمون این ساخت

آزمون‌های زیر روی دارایی‌های استخراج‌شده از بستهٔ امضاشده در Chromium با پل شبیه‌سازی‌شده و دادهٔ آزمایشی اجرا شدند. تغییر سریع فیلتر، شمارندهٔ زنده، باز و بسته شدن منو، صف ۲۷۲۳ عضوی، انتخاب دستی و هوشمند، پخش به ترتیب، حذف، پیمایش تا آخرین آهنگ، ورودی‌های مرکب و متن آهنگ بررسی شدند. با نصب Playwright و تعیین مسیر Chromium در `CHROME`، از ریشهٔ مخزن اجرا کنید.

```bash
set -eu
sha256sum -c SHA256SUMS
check_dir="$(mktemp -d)"
unzip -q NavaChin.apk 'assets/*' -d "$check_dir"
export NAVA_ASSETS="$check_dir/assets"
node scripts/verify-ui.cjs "$NAVA_ASSETS"
for name in fields696 downloads queue_widgets layouts695 playlists playlist_scroll lyrics_notice
do
  python3 "scripts/${name}_test.py"
done
```

آزمون‌های جست‌وجو، رتبه‌بندی، متن، نمای رمضان و کد آغاز برنامه در مرحلهٔ بررسی محلی گردش‌کار موفق بودند. نصب روی گوشی، شبیه‌ساز، ارتقا روی دادهٔ واقعی و ارسال به بازار انجام نشد. در آزمون ارتقا از ۶۹۵ حفظ ترتیب پلی‌لیست، صف، حالت هم‌زمانی و رنگ تم را بررسی کنید.

در `.github/workflows/android.yml` مرحلهٔ انتشار فقط برای به‌روزرسانی مستقیم `main` از کامیت مبنا تنظیم شده است. این مرحله تگ، بسته، فایل ZIP و `SHA256SUMS` را کنترل می‌کند. در صورت تغییر مبنا ابتدا اختلاف‌ها و تطابق خروجی با درخت جدید را دوباره بررسی کنید.

## نسخهٔ ۶.۷.۰ · ساخت ۶۹۵

[انتشار v6.7.0-build695](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.7.0-build695) · [کامیت انتشار در main](https://github.com/MehdiEslami1221/NavaChin/commit/v6.7.0-build695) · [ساخت اندروید](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53037720878/job/164229337074) · [آزمون بستهٔ امضاشده](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53038247512)

مبنا [۶.۶.۰ با کد ۶۹۴](https://github.com/MehdiEslami1221/NavaChin/commit/54a1befe0baf65219602d99f4c1495e932640277) است. درخت `app` با شناسهٔ `a1581ec88952265f125931e488b08fa25c62eafd` در [ساخت آزمایشی](https://github.com/MehdiEslami1221/NavaChin/commit/72c3229a1c1ccb9e3bb6f8d0056715bd101411f5) و نسخهٔ رسمی یکسان است.

شناسهٔ برنامه `ir.mehdieslami.navachin` است. نسخهٔ `6.7.0` با `versionCode=695` روی شاخهٔ `verify/filters-layouts-695` با Gradle 8.9 و JDK 17 در دو حالت Release و Debug ساخته شد. در زمان ساخت، فونت IRANSansX از APK نسخهٔ ۶۹۴ پس از کنترل هش فایل‌ها خوانده شد. امضای APK در محیط خصوصی انجام شد. ZIP فقط شامل `NavaChin-6.7.0-build695.apk` است.

- هش SHA-256 فایل APK برابر `14de850ce97c856c32564a100b2c8da207e7da7772ed192755a8710c8ffb55b3` است.
- هش SHA-256 فایل ZIP برابر `3ead423c8692190e569e20ffbd3f1de7a793e5afc00ea4afde93fe304ef10bda` است.
- اثر انگشت SHA-256 گواهی `2d659a8de7dcb7e99918e3c9fe4858ef91bda0827806a536796104031d60c296` با نسخهٔ ۶۹۴ یکسان است.

### نما و ذخیره‌سازی

تنظیم `layout` در اولین عضو `offlineFolders` مقادیر `list`، `grid` و `compact` را می‌پذیرد. مقدار پیش‌فرض `list` است. تغییر نما به اسکن یا مرتب‌سازی دوباره احتیاج ندارد. `renderPhoneRows` برای فهرست ساده و فشرده از ارتفاع ثابت استفاده می‌کند و موقعیت ردیف‌های جدول، پوشه‌های درختی و تیترهای شباهت را به `windowRows` می‌دهد. `phoneMetrics` و `trackBand` باید با فاصله و ابعاد `.trackBand` و `.shortBand` هم‌خوان بمانند. ستون‌های پوشه‌ها از `columns` خوانده می‌شوند و تغییر نمی‌کنند.

### آزمایش

آزمون‌های مرورگر از داده‌های ساختگی و پل شبیه‌سازی‌شده استفاده می‌کنند. برای تکرار روی دارایی‌های خود بسته، با Chrome و Playwright نصب‌شده از ریشهٔ مخزن اجرا کنید.

</div>

```bash
set -e
sha256sum -c SHA256SUMS
testdir=$(mktemp -d)
unzip -q NavaChin.apk 'assets/*' -d "$testdir"
export NAVA_ASSETS="$testdir/assets"
export CHROME="$(command -v google-chrome || command -v chromium)"
node scripts/verify-ui.cjs "$NAVA_ASSETS"
for test in layouts695 downloads sheets664 backup; do
  python3 "scripts/${test}_test.py"
done
```

<div dir="rtl">

آزمون چیدمان، ۵۰۱ آهنگ و ۱٬۲۳۴ دانلود را با چهار اندازهٔ صفحه، فارسی و انگلیسی بررسی می‌کند. آزمون دانلود شامل انتخاب گروهی در ۶۴۰×۳۲۰ است. در اجرای اولیهٔ ساخت، آزمون قدیمی پشتیبان انتخابگرهای صفحهٔ تنظیمات قبلی را به‌کار می‌برد. مسیر آزمون به‌روز شد و بررسی بازگشت نمای فشرده پس از بازیابی و رد مقدار نامعتبر به آن اضافه شد. آزمون‌های انتخاب، پیمایش، جست‌وجو، پنل‌ها و تم با دادهٔ آزمایشی اجرا شدند. اعتبارسنجی امضا با `apksigner`، بررسی شناسه و نسخه با `aapt` و تطبیق محتوای ZIP و فایل‌های رابط در گردش‌کار انجام می‌شود. نصب روی دستگاه یا شبیه‌ساز و ارتقای عملی از ۶۹۴ آزمایش نشدند. انتشار محدود به GitHub است.

## نسخهٔ ۶.۶.۰ · ساخت ۶۹۴

[انتشار v6.6.0-build694](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.6.0-build694) · [کامیت انتشار](https://github.com/MehdiEslami1221/NavaChin/commit/v6.6.0-build694) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53022712608)

مبنای این نسخه [۶.۵.۰ با کد ۶۹۳](https://github.com/MehdiEslami1221/NavaChin/commit/639657c6a02ab83e571ee1da4a955eb3fb592590) است. شناسهٔ درخت `app` در [کامیت آزمون](https://github.com/MehdiEslami1221/NavaChin/commit/7181edb290423981f7dad627c6da10be26bf4eab) و نسخهٔ رسمی `69aff2b8ae1705460948438b4379833007fbea0f` است.

برای `ir.mehdieslami.navachin` مقدار `versionName=6.6.0` و `versionCode=694` ثبت شد. ساخت Debug و Release روی `verify/search-player-694` با Gradle 8.9 انجام شد. پس از تطبیق SHA-256 بستهٔ ۶۹۳، فونت IRANSansX در مرحلهٔ ساخت از آن خوانده شد. امضای بستهٔ نهایی در محیط خصوصی انجام شد. فایل ZIP فقط `NavaChin-6.6.0-build694.apk` را در خود دارد.

- هش SHA-256 فایل APK برابر `84c3e8c13f1ec9284cd1f96476755da4905a3008c31ece0c4de1fe1b4f742436` است.
- هش SHA-256 فایل ZIP برابر `dc25c6f000bca6b6a3b4abca87080de36440ef7df4c56e59b802f0ced598bd21` است.
- اثر انگشت SHA-256 گواهی `2d659a8de7dcb7e99918e3c9fe4858ef91bda0827806a536796104031d60c296` با ساخت ۶۹۳ یکسان است.

### شناسایی قطعه و فیلتر بی‌کلام

در `discovery.js`، صف `bm-player-data` در صفحهٔ فهرست کنار گذاشته می‌شود. در صفحهٔ جزئیات، نشانی قطعه یا فایل صوتی ثبت‌شده در JSON-LD برای تشخیص عضو مربوط به صفحه به کار می‌رود. قبل از نسبت دادن عنوان صفحه به یک فایل، پیوندهای دادهٔ ساخت‌یافته و عناصر HTML بررسی می‌شوند تا صفحات چندقطعه‌ای با نسخه‌های کیفی یک قطعه اشتباه نشوند. `knowledge.js` خوانندهٔ آرایه‌ای را هم می‌خواند. در تشخیص بی‌کلام بودن، شواهد هر قطعه جدا سنجیده می‌شوند. بازنویسی کتابخانهٔ قبلی یا تغییر سرور در این نسخه انجام نشده است.

### کنترل‌های مشترک و رنگ تم

در `ui/library/collections.js` و `collectionsActions.js` شمارندهٔ قابل لمس، ترتیب، پخش، پخش تصادفی و منوی گروهی مشترک‌اند. در جست‌وجو، فیلترهای سریع با هم ترکیب می‌شوند و فیلتر جزئیات کنار آن‌ها قرار دارد. دکمهٔ منابع در هر دو تب دیده می‌شود. در `shelf.js` پنج فیلتر زیر جست‌وجو و افزودن از گوشی و ماشین در سربرگ قرار دارند. وضعیت و ترتیب هر فهرست مستقل است. رنگ تأکیدی کنترل‌ها در خانه، جست‌وجو و فهرست پخش‌کننده از تم فعال می‌آید. رنگ کاور و تزئینات تم مستقل است.

### اجرای آزمون روی بستهٔ امضاشده

از ریشهٔ مخزن، با نصب Playwright پایتون و تنظیم `CHROME` به مسیر Chrome، دارایی‌های خود APK را بررسی کنید.

```bash
set -e
sha256sum -c SHA256SUMS
test "$(unzip -Z1 NavaChin.zip)" = NavaChin-6.6.0-build694.apk
unzip -p NavaChin.zip NavaChin-6.6.0-build694.apk | cmp - NavaChin.apk
work=$(mktemp -d)
unzip -q NavaChin.apk 'assets/*' -d "$work"
export NAVA_ASSETS="$work/assets"
mkdir -p shots
node scripts/verify-ui.cjs "$NAVA_ASSETS"
node scripts/song_retrieval_test.js "$NAVA_ASSETS/"
node scripts/genre_search_test.js
for suite in recordings694 collections694 collections693 graphite search678 navigation691 search_priority shelf510 search cover_results device_music search_radar v5_signals v5_search ramadan686
do
  python3 "scripts/${suite}_test.py"
done
```

۱۵ مجموعهٔ آزمون رابط روی دارایی‌های APK با پل ارتباطی شبیه‌سازی‌شده موفق بودند. آزمون رنگ ۱۰ طرح را در هر دو حالت روشن و تیره می‌سنجد. در اجرای نخست گیت‌هاب یک بررسی راهنمای متن آهنگ در `graphite_test.py` خطا داد. اجرای مجدد همان کار بدون تغییر کد و آزمون محلی در سه عرض موفق بودند. نصب روی تلفن واقعی و انتشار در فروشگاه انجام نشد.

## نسخهٔ ۶.۵.۰ · ساخت ۶۹۳

[انتشار v6.5.0-build693](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.5.0-build693) · [کامیت انتشار در main](https://github.com/MehdiEslami1221/NavaChin/commit/v6.5.0-build693) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52995301910)

مبنای این نسخه [۶.۴.۲ با کد ۶۹۲](https://github.com/MehdiEslami1221/NavaChin/commit/488571fe5135bf4fdaafaa8a297226a81f6f7320) است. درخت `app` در نسخهٔ رسمی و [کامیت آزمون](https://github.com/MehdiEslami1221/NavaChin/commit/7ec023adf0cc0f7ac6b6359651f3b2453477db81) یکسان است و شناسهٔ آن `6feb9d058e9feebae3de8816995a94d49fd6fdcc` است.

نسخهٔ اندروید با شناسهٔ `ir.mehdieslami.navachin`، مقدار `versionName=6.5.0` و `versionCode=693` از شاخهٔ `main` منتشر می‌شود. مبنا `488571fe5135bf4fdaafaa8a297226a81f6f7320` است. در `verify/collections-693` خروجی‌های Debug و Release با Gradle 8.9 ساخته شدند. در شاخهٔ بررسی، بستهٔ بدون امضا و گزارش‌های آزمون تولید می‌شوند. فایل انتشار با کلید رسمی در محیط خصوصی امضا شده است. فونت از APK تأییدشدهٔ ساخت ۶۹۲ بازیابی شد و هش آن در بسته بررسی می‌شود.

- هش SHA-256 فایل APK برابر `9b0bdfbfab0fe8919d638f4adb83a8704e7a404273da2c8da7a8caeac696e233` است.
- هش SHA-256 فایل ZIP برابر `04a0508fbd6488c5190516b5dfe8fba4d0b671e81b57e5994220027b55ed22c2` است.
- گواهی SHA-256 برابر `2d659a8de7dcb7e99918e3c9fe4858ef91bda0827806a536796104031d60c296` است و با ساخت ۶۹۲ مطابقت دارد. در ZIP فقط `NavaChin-6.5.0-build693.apk` وجود دارد.
- برای تکرار آزمون‌ها، پوشهٔ `assets` را از APK استخراج کنید. `NAVA_ASSETS` را به مسیر مطلق همان پوشه و `CHROME` را به مسیر مرورگر تنظیم کنید. پس از ساخت پوشهٔ `shots`، با Python و Playwright چهار اسکریپت `scripts/collections693_test.py`، `scripts/navigation691_test.py`، `scripts/graphite_test.py` و `scripts/device_music_test.py` را اجرا کنید. در Chrome با پل آزمایشی، مسیر خانه، تغییر تب گوشی، ثابت ماندن تب جست‌وجو، فیلتر ترکیبی، پخش، انتخاب، پلی‌لیست، چیدمان افقی، راست‌به‌چپ و چپ‌به‌راست بررسی شدند. داده‌ها ساختگی‌اند و آزمون فهرست بزرگ ۱۰ هزار ردیف دارد. دارایی‌های رابط با فایل‌های بسته تطبیق داده شدند.
- بررسی کد تجمیع‌شده، جست‌وجو و رتبه‌بندی، رادار، متن آهنگ و انتقال آفلاین روی دارایی‌های بسته یا با دادهٔ آزمایشی اجرا شد. گردش‌کار انتشار یک‌بار برای این کامیت امضا، نسخه، هش، برابری APK داخل ZIP و دریافت دوبارهٔ فایل‌ها را می‌سنجد. [یادداشت نسخه](releases/v6.5.0-build693.md) تغییرات کاربری را توضیح می‌دهد.
- مجوزها، شناسه‌ها و قالب داده دست‌نخورده‌اند. نصب ارتقایی، MediaStore واقعی، پخش صوتی روی دستگاه و آزمون شبیه‌ساز اندروید انجام نشدند. انتشار این نسخه در GitHub است. ارسال به بازار مستقل است.

## نسخهٔ ۶.۴.۲ · ساخت ۶۹۲

[انتشار](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.4.2-build692) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52987043471)

درخت برنامه `7c17b320c86c6c627c815983535c9095eb46a4ed` است. در مسیر نوار پایین، `library/device.js` صفحهٔ گوشی را با show باز می‌کند. در `core/navigation.js` و `core/launch.js` تنها نوار بدنه فعال می‌ماند و پس‌زمینه inert است. مسیر انتخاب آهنگ از پلیر همچنان مودال است. در `ui/swipeModes.js` پیش‌نمایش غیرفعال است و فقط در پایان حرکت، مسیر تغییر می‌کند. در `search/radar.js` کارت بین مسیرهای ۱ و ۲ مشترک است و دادهٔ نتیجه به مسیر خودش تعلق دارد. قالب ذخیره‌سازی و پل اندروید تغییری نکرده‌اند. آزمون لمسی `scripts/navigation691_test.py` را با دارایی‌های APK و پل شبیه‌سازی‌شده اجرا کنید. عملکرد روی دستگاه فیزیکی جداگانه بررسی شود.

فونت دارای مجوز در سورس نیست. پیش از امضای بسته، فایل `assets/IRANSansX-Regular.ttf` را از APK آخرین تگ رسمی با هش تأییدشده در بستهٔ بدون امضا قرار دهید و با هش فونت در گردش‌کار انتشار تطبیق دهید. در ساخت ۶۹۲ فونت از تگ ۶۹۱ بازیابی شد. فایل مستقل فونت وارد Git نشود.

## نسخهٔ ۶.۴.۱ · ساخت ۶۹۱

[انتشار v6.4.1-build691](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.4.1-build691) · [ساخت و آزمون رابط](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52983365696)

در `app/src/main/ui` قواعد گوشه‌ها، فاصله‌ها و حاشیه‌ها در `styles/system.css` و ظاهر دو گروه تب در `styles/navigation.css` مشترک است. رفتار کشیدن افقی در `ui/swipeModes.js` و انتقال نشانگر منو در `core/navigation.js` قرار دارد. فهرست مرتب و گروه‌های ریشه را در `library/device.js` فقط طی همان اسکن نگه دارید. با تغییر تنظیمات یا اسکن دوباره، phoneOrder باید باطل شود. هنگام ارسال داده از اندروید فیلد uri به WebView منتقل نشود. آزمون `scripts/navigation691_test.py` از ورودی لمسی مرورگر و پل شبیه‌سازی‌شده استفاده می‌کند. درخت برنامه `fb41bf5887649c9bda274e15c2c8d938b028097b` است.

## نسخهٔ ۶.۴.۰ · ساخت ۶۹۰

[انتشار v6.4.0-build690](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.4.0-build690) · [ساخت و آزمون رابط](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52980231317)

مسیرهای داخلی ۱ و ۲ برای نتایج نام و لینک حفظ شده‌اند و هر دو جایگاه جست‌وجو را در نوار پایین فعال می‌کنند. برای دریافت لینک اشتراکی و میان‌بر خانه از مسیر ۲ استفاده کنید. جایگاه سوم نوار پایین با عمل openDeviceTab به مرورگر فایل‌های گوشی می‌رود. در `app/src/main/ui/search/modes.js` ظرف تب‌ها بین دو حالت حفظ می‌شود. اندازه‌ها و حرکت در `styles/navigation.css` هستند. در حالت کاهش حرکت، انیمیشن تب‌ها اجرا نمی‌شود. آزمون `scripts/sources689_test.py` مسیرها و بازگشت را با پل شبیه‌سازی‌شده بررسی می‌کند. درخت برنامه `e2494f75e51b0c5d2b31d27650e887f8923cc92b` است.

## نسخهٔ ۶.۳.۱ · ساخت ۶۸۹

[انتشار v6.3.1-build689](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.3.1-build689) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52978100462)

سبک فهرست و جست‌وجوی «منابع من» در `app/src/main/ui/styles/savedSources.css` قرار دارد. کادر دریافت لینک در `styles/language.css` باقی مانده است. ساخت ردیف و تأیید حذف در `search/sources.js`، فیلتر در `core/inputs.js` و رویدادها در `search/resultsActions.js` هستند. ترتیب لینک‌های اصلی و شناسهٔ ردیف را هنگام فیلتر و نمایش همه حفظ کنید. آزمون `scripts/sources689_test.py` از پل شبیه‌سازی‌شده و فایل‌های بسته‌بندی‌شده استفاده می‌کند. درخت برنامه `5bfb6a625e7626ed58db1326a7a6cc46aa1a880c` است.

## نسخهٔ ۶.۳.۰ · ساخت ۶۸۸

[انتشار v6.3.0-build688](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.3.0-build688) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52976100502)

در شاخهٔ اصلی، تاریخچه فقط در جست‌وجو نمایش داده می‌شود. برای ویرایش خانه به `app/src/main/ui/library/tracks.js` و برای صفحهٔ منابع به `search/sources.js` و `styles/language.css` در همان درخت مراجعه کنید. مقادیر مشترک اندازه‌ها در `styles/system.css` پیش از `base.css` بارگذاری می‌شوند. در ردیف‌های مجازی ارتفاع محاسبه‌شده را حفظ کنید. برای آزمون `scripts/sources688_test.py` متغیرهای `NAVA_ASSETS` و `CHROME` را تنظیم و پوشهٔ shots را ایجاد کنید.

درخت برنامهٔ آزموده‌شده `e98506d379d9057dbc783e3274d41afde0700495` است. گواهی رسمی و فونت قبلی حفظ شده‌اند. آزمایش رابط در مرورگر با پل شبیه‌سازی‌شده انجام شد.

## نسخهٔ ۶.۲.۱ · ساخت ۶۸۷

[انتشار v6.2.1-build687](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.2.1-build687) · [کد نسخه](https://github.com/MehdiEslami1221/NavaChin/tree/v6.2.1-build687) · [راهنمای رمضان](RAMADAN.fa.md) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52956410442)

شاخهٔ مرجع `main` است. نسخهٔ قبلی `v6.2.0-build686` در کامیت `544b91b534fb3ffd4d13268591413ec52a7aa9aa` مبناست. کامیت `5babe4336f627b8e16fe34a786334a429d8585bb` در `preview/ramadan-visual-687` با درخت برنامهٔ `ee364fc94c1e5f62e51b3c8b5a5cbb1bd41a3b73` برای ساخت استفاده شد. [یادداشت انتشار](releases/v6.2.1-build687.md) و [جمع‌های SHA-256](../SHA256SUMS) در مخزن هستند.

| فایل | SHA-256 |
|---|---|
| NavaChin.apk | `a27fb6890e6464fb4241ddd64353bcb7f9af9f5935b7d9f4b0866e4c235f6ca4` |
| NavaChin.zip | `dbaa79672f5b4efb89c49c4a3debe32b84cef314f74cf10b0e5e5253f3ecc064` |

- ساخت Debug و Release و آزمون‌های بدون دستگاه انجام شدند. آزمون مرورگر با پل شبیه‌سازی‌شده، تنظیمات قدیمی، باقی ماندن انتخاب صحنه و کیفیت دانلود پس از بارگذاری مجدد، حذف کارت زمان و نمایش پلیر را در سه عرض ۳۲۰، ۳۶۰ و ۳۹۰ بررسی کرد.
- آزمون صحنه‌ها ۱۸ شب مناسبتی در شش سال را بررسی کرد. در مانیفست خروجی، گیرندهٔ منسوخ و مجوز اجرای پس از راه‌اندازی گوشی وجود ندارند. گواهی اصلی و محتوای فایل ZIP با APK مطابقت دارند.
- پاک‌سازی یک‌باره فقط به اعلان و شناسهٔ درخواست ۳۸۶۸۶، کانال و تنظیمات خصوصی `ramadan686` مربوط است. گیرنده از بسته حذف شده است. آزمون نصب، ارتقا و لغو رویداد روی گوشی یا شبیه‌ساز انجام نشده است. ارسال به کافه‌بازار جداست.

## نسخهٔ ۶.۲.۰ · ساخت ۶۸۶

[انتشار v6.2.0-build686](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.2.0-build686) · [کد نسخه](https://github.com/MehdiEslami1221/NavaChin/tree/v6.2.0-build686) · [راهنمای رمضان](RAMADAN.fa.md) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52951839546)

شاخهٔ مرجع `main` و نسخهٔ قبلی `v6.1.2-build685` در کامیت `ba754ad163c48df2f1f46cecd1edf181c0a749a2` است. [کامیت ساخت](https://github.com/MehdiEslami1221/NavaChin/commit/70e2978af87ee47fd798d9891852fdbd8aa8d7cd) در `preview/ramadan-686` با درخت `app` به شناسهٔ `71852a7f8697fad24ce829d23633234a907372f6` مبنای APK امضاشده است. [یادداشت تغییرات](releases/v6.2.0-build686.md) و [هش فایل‌ها](../SHA256SUMS) در نسخهٔ نهایی ثبت شده‌اند.

| فایل | SHA-256 |
|---|---|
| NavaChin.apk | `815e5be013077441c39a7e129d86be9f23f81b8ce30b45f5346ad4db774ad1fb` |
| NavaChin.zip | `d14980b7d454d61604511e3c1459bd754f0b3f191f5dd49eb794687aefbe33b4` |

- Gradle هر دو خروجی Debug و Release را ساخت. فونت بستهٔ قبل با تطبیق هش داخل APK قرار گرفت. هم‌ترازی قبل از امضا انجام شد. گواهی نسخهٔ امضاشده با نسخهٔ قبل یکسان است.
- `scripts/RamadanClockTest.java` ترتیب اوقات در ۵۹ شهر، مرز روز و تغییر سال در شش رمضان و پنج مقدار اصلاح تقویم را بررسی کرد. `scripts/ramadan686_test.cjs` مرز صحنه‌ها و مناسبت‌ها را آزمود.
- `scripts/ramadan686_test.py` و `scripts/graphite_test.py` با محتوای بستهٔ Release پیش از امضا و پل ساختگی در مرورگر، در عرض‌های ۳۲۰، ۳۶۰ و ۳۹۰ موفق بودند. آزمون روی دستگاه یا شبیه‌ساز انجام نشده است. رفتار واقعی اعلان با محدودیت باتری، مکث پخش، نصب و ارتقا روی گوشی بررسی نشده‌اند.
- گیرندهٔ اعلان داخلی برای هماهنگی دوباره پس از راه‌اندازی گوشی از `RECEIVE_BOOT_COMPLETED` استفاده می‌کند. مجوز مکان و هشدار دقیق اضافه نشده است. انتشار کافه‌بازار جداست.

## نسخهٔ ۶.۱.۲ · ساخت ۶۸۵

[انتشار](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.1.2-build685) · [ساخت Gradle](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52931222572)

تم محرم در app/src/main/assets/themes.css تعریف شده است. نقش گنبد فایل محلی muharramDome.svg است و با خاموش شدن جلوه‌ها پنهان می‌شود. از نشانی data برای این تصویر استفاده نکنید چون سیاست بارگذاری تصویر فقط فایل محلی را مجاز می‌داند. رنگ نوشته و آیکن از پس‌زمینهٔ دکمهٔ پخش مستقل است. شاخهٔ ساخت فقط برای دریافت خروجی بدون امضا استفاده شد. نصب روی گوشی واقعی بررسی نشده است.

## نسخهٔ ۶.۱.۱ · ساخت ۶۸۴

[یادداشت انتشار](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.1.1-build684) · [ساخت Gradle](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52926775077)

رنگ‌های گرافیت در app/src/main/assets/themes.css با شناسهٔ carbon تعریف می‌شوند. هاله به جایگاه کاور در هر دو پلیر وابسته است و در حالت تصویر زمینهٔ شخصی یا کاور مخفی اعمال نمی‌شود. آزمون scripts/graphite_test.py اکنون از بخش ظاهر وارد انتخاب تم می‌شود. در Chromium با پل شبیه‌سازی‌شده و محتوای APK امضاشده در عرض‌های ۳۲۰، ۳۶۰ و ۳۹۰ اجرا شد. فونت از بستهٔ ۶۸۳ با همان هش اضافه شد. نصب و ارتقای این بسته روی گوشی واقعی بررسی نشده است.

## نسخهٔ ۶.۱.۰ · ساخت ۶۸۳

[راهنمای ماژول‌ها](UI-MODULES.fa.md) · [انتشار v6.1.0-build683](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.1.0-build683)

از این نسخه فایل‌های منبع رابط را در app/src/main/ui و ترتیب را در order.txt ببینید. app.js و style.css داخل APK خروجی Gradle هستند. مسیرهای قدیمی در یادداشت نسخه‌های قبلی تاریخی‌اند. کلیدهای داده، رابط ۸۴ متد اندروید و قراردادهای سرور تغییر نکرده‌اند.

[ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52919850079) روی 35fdccdb5cf4c59de50694324473cdfa331176a9 موفق بود. ماژول‌ها، ۱۸۴ فرمان یکتا و تطابق CSS با ساخت ۶۸۲ بررسی شدند. فونت با هش قبلی از APK مبنا اضافه و بسته با گواهی اصلی امضا شد. آزمون‌های Chromium روی محتوای بستهٔ امضاشده شامل تنظیمات، جست‌وجو، رادار، پوشه‌ها، دانلود، بازگشت و دو حالت پلیر با پل ساختگی موفق بودند. نصب و ارتقا روی اندروید اجرا نشد. انتشار بازار جداگانه است.

مبنای تغییر 74cdac2bb2b482617bb102116d7d1cd3474b1697 بود.

```text
b3e4e5bd4359ad4f3ad5a2baf05851257a6910a4000e84ebfc32d30f495a12ca  NavaChin.apk
4eee02f004afbda271241538edfbe24798fc6eac87114ead4e39ff73cbd36d02  NavaChin.zip
```

## نسخهٔ ۶.۰.۴۹ · ساخت ۶۸۲

[انتشار v6.0.49-build682](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.49-build682)

در style.css برای prefHit از پس‌زمینهٔ موقت با رنگ بخش استفاده شده است. در app.js تابع clearPrefHit هنگام جابه‌جایی، زمان‌سنج قبلی را لغو می‌کند. مسیر جست‌وجو و داده‌های ذخیره‌شده تغییری ندارند.

آزمون‌های scripts/settings681_test.py و scripts/settings682_test.py با CHROME و NAVA_ASSETS روی محتوای APK امضاشده در Chromium اجرا شدند. مورد «جست‌وجوی خودکار وب»، تیره و روشن، فارسی و انگلیسی، بازگشت سریع، کاهش حرکت و ثابت ماندن ابعاد بررسی شد. ساخت Gradle محلی و نصب و ارتقا روی دستگاه انجام نشد. انتشار بازار جداگانه است.

مبنا e1cbb8ca8e9ddd255611849d9bd6c0f64f927f07 است. در APK ساخت ۶۸۱ فقط محتوای assets/app.js و assets/style.css و نسخه در AndroidManifest.xml تغییر کرد. هم‌ترازسازی و امضای v2 با گواهی اصلی تأیید شد.

```text
710f2d53442e8556baf29fc885574b5f18ebc45ebc524340bf6e4d28c7ff2a32  NavaChin.apk
21cca418e15844d144e1baad5011ce635d58138e451fd4d904f96a563b0323db  NavaChin.zip
```

## نسخهٔ ۶.۰.۴۸ · ساخت ۶۸۱

[انتشار v6.0.48-build681](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.48-build681)

در app.js اتصال مستقیم onclick به settings باعث می‌شد رویداد کلیک به‌جای نام بخش استفاده شود و تمام پنل‌ها مخفی بمانند. دکمهٔ info اکنون settings() را بدون آرگومان اجرا می‌کند و مسیر ناشناخته به home برمی‌گردد. برای آزمون ورود، حتماً خود دکمه را بزنید. فراخوانی مستقیم تابع این خطا را آشکار نمی‌کند.

آزمون scripts/settings681_test.py با CHROME و NAVA_ASSETS روی محتوای APK امضاشده در Chromium اجرا شد. مسیر دکمه در ۶۸۰ شکست خورد و در ۶۸۱ به فارسی و انگلیسی درست بود. سه لمس شبیه‌سازی‌شده در تم محرم تیره هم فهرست را باز کردند. ساخت Gradle محلی و نصب و ارتقا روی دستگاه انجام نشد. انتشار بازار جداگانه است.

مبنا b194a4ef7b348a3444486c9cebd73f8a057848f2 است. در APK ساخت ۶۸۰ فقط محتوای assets/app.js و نسخه در AndroidManifest.xml تغییر کرد. هم‌ترازسازی و امضای v2 با گواهی اصلی تأیید شد.

```text
c3b34f2a4e7bcdeae367a3001f1c5c51cb62180a75cd5a35ef6a4b68257297a1  NavaChin.apk
605e1a91a2095d2bc3eb22edd7d313fd5f548deef898e27c963c51d349cf024e  NavaChin.zip
```

## نسخهٔ ۶.۰.۴۷ · ساخت ۶۸۰

[انتشار v6.0.47-build680](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.47-build680)

در app.js تابع settings پیش از showModal عنوان و فهرست را نمایش می‌دهد. refreshPrefPage وضعیت‌های لازم را هنگام ورود به زیربخش‌ها به‌روز می‌کند. indexPrefRows هنگام اولین جست‌وجو اجرا می‌شود. در style.css شروع شفاف پنجره و فهرست حذف شد. مسیرها و داده‌های قبلی بدون تغییر هستند.

آزمون scripts/settings680_test.py با CHROME و NAVA_ASSETS روی محتوای APK امضاشده در Chromium اجرا شد. هنگام showModal در ۶۷۹ عنوان خالی و فهرست مخفی بود. در ۶۸۰ عنوان و هشت ردیف از ابتدا دیده شدند. جست‌وجوی فارسی و انگلیسی، بازگشت، ذخیره و عرض‌های ۳۲۰ و ۴۱۲ بررسی شد. ساخت Gradle محلی و نصب و ارتقا روی دستگاه انجام نشد. انتشار بازار جداگانه است.

مبنا b17dc5d8fbe0c6bd39e17a888f7ae9b5a5d90305 است. در APK ساخت ۶۷۹ فقط محتوای assets/app.js و assets/style.css و نسخه در AndroidManifest.xml تغییر کرد. هم‌ترازسازی و امضای v2 با گواهی اصلی تأیید شد.

```text
d4b9187ea13a77e9decb9e7f17dc4a3584abc60c5f53f9a593d7eff71eb729c1  NavaChin.apk
f9e0b6155f66e6fe89c2ace62853e8e1e2c9f5f69fd6821d9f2cd80479cedaa9  NavaChin.zip
```

## نسخهٔ ۶.۰.۴۶ · ساخت ۶۷۹

[انتشار v6.0.46-build679](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.46-build679) · [هش فایل‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.46-build679/SHA256SUMS)

در app.js مسیرهای settings، showPref، prefBack و savePreference و در style.css چیدمان تنظیمات را ببینید. فهرست هشت‌بخشی و جست‌وجوی آفلاین جایگزین فرم بلند شدند. کلیدهای ذخیره‌سازی تغییر نکرده‌اند. گزینه‌ها جداگانه ذخیره می‌شوند. برای پوشه، پایان ویرایش ملاک است. تغییر زبان رابط را بازسازی می‌کند. مسیر دسترسی از پلیر و بازگشت از جست‌وجو را حفظ کنید.

آزمون scripts/settings679_test.py از محیط آفلاین search678_test.py استفاده می‌کند. با CHROME و NAVA_ASSETS روی محتوای APK امضاشده در Chromium با عرض ۳۲۰ و ۴۱۲، فارسی و انگلیسی اجرا شد. نصب و ارتقا روی دستگاه و ساخت Gradle محلی انجام نشد. انتشار بازار جداگانه است.

مبنا 1216f614be62a78301a099f08a61ef7bf2e0ceb7 است. از بستهٔ امضاشدهٔ ۶۷۸ با تغییر assets/app.js و assets/style.css و شماره‌های نسخه در AndroidManifest.xml، هم‌ترازسازی و امضای v2 با گواهی اصلی استفاده شد. محتوای سایر ورودی‌ها از جمله classes.dex و فونت بدون تغییر است.

```text
9d6f9397daa61668cbbc45b67029876d0ea426ca9a3d1f274351f7c570baa505  NavaChin.apk
4157c9a5858b851f4283c352ee4eab3408f1100484285c4d6050534bafbcb01b  NavaChin.zip
```

## انتشار ۶.۰.۴۵ · ساخت ۶۷۸

[ریلیز v6.0.45-build678](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.45-build678) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.45-build678) · [هش فایل‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.45-build678/SHA256SUMS)

این ساخت روی شاخهٔ `main` از کامیت `04a59e3deb383a4429ce60c958f266ffa61879f0` تهیه شده است. شناسهٔ برنامه، گواهی و مجوزها با ساخت ۶۷۷ تطبیق داده شدند. آزمون نصب و ارتقا روی گوشی یا شبیه‌ساز انجام نشده است. وضعیت کافه‌بازار مستقل از انتشار گیت‌هاب است.

```text
6fe9c925a59a2a3a4ba827c3dc6fb7779afb878b0872e532e0a6dce673753d65  NavaChin.apk
010c73ef93408b8960d199ffeb03276fc6a4b098116232cd5fa0b97846e1b638  NavaChin.zip
```

گردش‌کار `android.yml` فقط برای پوش از کامیت مبنا روی شاخهٔ اصلی، درخت برنامه، گواهی، محتوای فایل‌ها و هش‌ها را کنترل می‌کند و ریلیز را می‌سازد. در پایان فایل‌های انتشار را دوباره دانلود و بررسی می‌کند. در انتشار بعد، شرط کامیت قبلی، شناسهٔ درخت، نسخه، تگ، یادداشت انتشار و هش‌ها را با خروجی جدید هماهنگ کنید.

### منطق جست‌وجو

برای مشخصات و مسیر بازسازی، [آزمون‌های ۶۷۸](SEARCH-678.fa.md) و [یادداشت ۶.۰.۴۵](releases/v6.0.45-build678.md) را ببین. فایل‌های جاوااسکریپت در `app/src/main/assets/` قرار دارند.

- در `discovery.js`، تابع `intentRank` ترتیب و تعداد واژه‌ها و سازگاری عنوان، خواننده و نسخهٔ اثر را بررسی می‌کند. نام‌های جایگزین و ارتباط آلبوم و هنرمند از فهرست محدود محلی و شواهد صفحه به دست می‌آیند. افزودن یک نام جدید باید با آزمون نام هم‌پوشان، تک‌واژه‌ای و خوانندهٔ همکار همراه باشد.
- `spreadRequests` نوبت منابع را پخش می‌کند. `stages13` بودجه را مرحله‌ای تخصیص می‌دهد و `enough5` کفایت نتیجه را می‌سنجد. کاتالوگ خواننده در حالت عادی به ده نتیجه، دست‌کم دو منبع و یک مرحلهٔ بدون رشد نیاز دارد. کف تعداد در حالت کم‌مصرف شش است. پایان بودجه همچنان می‌تواند جست‌وجو را متوقف کند. برای اعلام کامل بودن آلبوم، تعداد اعلام‌شده باید یکتا باشد و ترتیب همهٔ قطعات از یک تا همان تعداد موجود باشد. ترتیب پیوستهٔ چند قطعه به‌تنهایی کافی نیست.
- برای «جدید» و «قدیمی» تاریخ معتبر اثر اهمیت دارد. در حالت «محبوب»، شمارش پخش فقط بین نتایج یک منبع مقایسه می‌شود. در نبود دادهٔ قابل مقایسه، رتبه‌بندی به ارتباط برمی‌گردد. در ادامهٔ جست‌وجو نتیجهٔ بررسی پیوندهای قبلی تا پایان همان جست‌وجو حفظ می‌شود.
- `indexLocal` در `discovery.js` نمایهٔ حافظه را به‌تدریج می‌سازد. `localRevision()` در `app/src/main/java/ir/mehdieslami/navachin/MainActivity.java` تغییر فهرست فایل‌ها را اعلام می‌کند. اگر نسخهٔ پل قدیمی باشد، متن دادهٔ محلی برای تشخیص تغییر به کار می‌رود. تغییر هم‌زمان هنگام ساخت، مانع ذخیرهٔ نمایهٔ کهنه می‌شود.
- در `app.js`، `begin` عنوان آلبوم را در اولویت جست‌وجو قرار می‌دهد و خواننده را روی نتایج بررسی می‌کند. `widgetChoice` و `voiceMatches` وضعیت جست‌وجوی فعال و ابهام عنوان، نسخه و خواننده را بررسی می‌کنند. با تغییر صفحه، پخش خودکار جست‌وجوی آنلاین قبلی لغو می‌شود.
- در `knowledge.js`، `learn` کیفیت بیست نتیجهٔ نخست متمایز، بازده و یکتایی را لحاظ می‌کند. `played` و `downloaded` میان منبع نمایش و منبع فایل تمایز می‌گذارند. دانلود تنها پس از تکمیل در یادگیری اثر می‌گذارد. برای سنجش، پاسخ دارای یک نتیجهٔ مرتبط را با همان پاسخ به‌همراه ۹۰ نتیجهٔ نامرتبط مقایسه کن. امتیاز داخلی حاصل، درصد دقت نیست.
- ضرایب رتبه‌بندی کمکی `finder.js` با ۱۶۲ نمونهٔ مصنوعی به دست آمده‌اند. `python scripts/search_rank_train.py` ضرایب و ترتیب نمونه‌ها را بدون تغییر فایل کنترل می‌کند. گزینهٔ `--write` برای بازآموزی و نوشتن ضرایب است. پس از آن تفاوت‌ها و موارد مشابه را با `python scripts/search678_test.py` بررسی کن. این مدل با تاریخچهٔ خصوصی کاربران آموزش ندیده است.

## راهنمای مطالعه

برای مهدی اسلامی (mage.code)، توسعه‌دهندهٔ بعدی و دستیارهای کدنویسی

[تحویل به دستیار بعدی و متن شروع گفت‌وگو](AI-HANDOFF.fa.md) · [جست‌وجوی فارسی و فینگلیش در ۶۴۳](FINGLISH.fa.md) · [نقشهٔ جست‌وجو و قرارداد V5 در ۶۴۱](ANDROID-V5-641.fa.md) · [وضعیت تحویل](#وضعیت-تحویل-پروژه) · [ساخت و آزمون](#ساخت-و-آزمون-در-محیط-جداگانه) · [سابقهٔ نسخه‌ها](#سوابق-انتشار)

مبنای فعلی این راهنما انتشار ۶.۰.۴۵ است. بخش‌های هر پیش‌نمایش، آزمون و تصمیم‌های همان مقطع را ثبت می‌کنند. پیش از ویرایش، وضعیت روز شاخه‌ها و تگ‌ها را دوباره بررسی کن.

## انتشار ۶.۰.۴۴ · ساخت ۶۷۷

در جست‌وجوی اصلی، نوا برای مداحی و واعظین برای سخنرانی مسیر اختصاصی دارند. دکمه‌های آزمایشی P2 در نسخهٔ اصلی وجود ندارند. برای آزمایش بدون درخواست شبکه `node scripts/routes677.cjs` را اجرا کنید. در آزمون روی گوشی از جست‌وجوی اصلی با عنوان یا نام سخنران استفاده کنید و منبع نتیجه، پخش، جابه‌جایی زمان و دانلود را جداگانه بررسی کنید.

در `KnowledgeSync.java` هدر `X-NavaChin-Routes: 1` روی همگام‌سازی V5 فرستاده می‌شود. در همگام‌سازی عادی در صورت نبود مسیرها، درخواست کامل با نسخهٔ صفر و حفظ کف نسخه انجام می‌شود. `KnowledgePack.java` تاریخچهٔ قبلی و دو مسیر امضاشدهٔ مجاز را می‌پذیرد. ادغام تغییرات در سطح کلید اصلی است. بستهٔ پایهٔ گوشی شامل هر دو دامنه است. تنظیمات خاموشی، مسیر دستی مدیر و فهرست مجاز پیش از اجرای مسیرهای اختصاصی بررسی می‌شوند. تغییر الگو در آینده باید با اعتبارسنجی اندروید هماهنگ شود.

در `discovery.js`، `plan677` صف درخواست‌ها را آماده می‌کند و `routed677` پاسخ را برای رتبه‌بندی و بررسی نوع فایل به جریان فعلی تحویل می‌دهد. درخواست‌های همگام‌سازی از جست‌وجو مستقل‌اند. انتقال روی HTTP فعال نشد. در صورت شکست HTTPS برای فایل‌های واعظین، آدرس و وضعیت خدمت دانلود را بررسی کنید. نسخهٔ اصلی با همان شناسه، امضا و فضای ذخیره‌سازی ساخته می‌شود.

## انتشار ۶.۰.۴۳ · ساخت ۶۷۶

در ساخت ۶۷۶ تابع coverMiniature در app.js برای ۱۶ گزینهٔ کاور، SVG ثابت می‌سازد. سبک‌های قدیمی آیکن‌ها در style.css و themes.css حذف شدند. انیمیشن پلیر، شناسهٔ افکت‌ها و تنظیمات ذخیره‌شده تغییری نکردند.

[یادداشت نسخه](releases/v6.0.43-build676.md) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52768047572)

آزمون scripts/cover676.py روی نمونهٔ شبکهٔ آیکن‌ها در Chrome با عرض ۳۶۰ پیکسل برای فارسی تیره و انگلیسی روشن و ساخت Debug و Release موفق بود. امضای ۶۷۶ و ۶۷۵ یکسان و فایل‌های رابط با سورس منطبق‌اند. نصب ارتقایی و آزمون گوشی واقعی انجام نشد. درخت app برابر 4088c5a4dbf6ee8a8304a549b5f44b64a5c5d59a است.

    231d0a917736154d703dd4f0addb21bcf2b9f2faabfa1a500cbd1c8909222ecf  NavaChin.apk
    b010ece62a9b3da15cfb70b7b4b4e4c783de840959602c2eaa281d93c556d9bf  NavaChin.zip

## انتشار ۶.۰.۴۲ · ساخت ۶۷۵

در ساخت ۶۷۵ بازخورد لمس گزینه‌های دانلود و آهنگ، کارت‌های افقی خانه و جستجو و فیلترها در app.js و style.css تغییر کرد. کلاس held675 با رها شدن انگشت، لغو لمس یا شروع پیمایش پاک می‌شود. داده‌ها و تنظیمات تغییری نکردند.

[یادداشت نسخه](releases/v6.0.42-build675.md) · [آزمون و ساخت](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52765646354)

آزمون scripts/touch675.py در نمونهٔ Chrome با Playwright در دو جهت و دو تم و ساخت Debug و Release موفق بود. امضای ۶۷۴ و ۶۷۵ یکسان است. نصب ارتقایی و آزمون گوشی واقعی انجام نشد. درخت app برابر 5fbaefb326c9687bccfff4c71919458da315acca است.

    f8f7da48353dce8370450147d2fe6dec9f0ee91925dafb635058857f30c82ca1  NavaChin.apk
    0edbbac86ea5c8710b19c10dfa18114041fcf71d636fe9d82cbee20cef363ae0  NavaChin.zip

## انتشار ۶.۰.۴۱ · ساخت ۶۷۴

در ساخت ۶۷۴ حالت بهار با springScene در Themes.clean برای تنظیمات و پشتیبان ذخیره می‌شود. مقادیر clock، blossom، meadow و sunset معتبرند. تنظیمات قدیمی از ساعت گوشی استفاده می‌کنند. در themes.js رسم شکوفه، گلبرگ و پروانه در warmSeason انجام می‌شود و رنگ‌ها در themes.css قرار دارند.

[یادداشت نسخه](releases/v6.0.41-build674.md) · [آزمون Chrome و ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52745038132) · [آزمون بهار](../scripts/spring674_test.html) · [آزمون کنتراست](../scripts/season_colors_test.js)

در صفحهٔ نمونه، پیش‌نمایش، ذخیره، نور، رسم، عبور رویدادهای لمس، توقف و کم‌مصرف بررسی شدند. آزمون‌های تابستان و پاییز برای بررسی مخفی شدن انتخاب صحنه به زمستان می‌روند. لمس، حسگر روی گوشی و نصب ارتقایی آزموده نشدند. درخت app برابر 3f00c99de655ad59a49303612f888716d338f67c است. امضا با ۶۷۳ برابر است.

```text
0b203c239ff37b2f65d53d81e0c3792f8c837dcc28d5e7fb2b65bc03449d550d  NavaChin.apk
559bb903b8d15438e0bc0443cd7d0131ff55ace2645248f2f8d742e94e9b67c7  NavaChin.zip
```

## انتشار ۶.۰.۴۰ · ساخت ۶۷۳

در ساخت ۶۷۳ حالت پاییز با autumnScene در Themes.clean برای تنظیمات و پشتیبان ذخیره می‌شود. مقادیر clock، golden، rainy و night معتبرند. تنظیمات قدیمی از ساعت گوشی استفاده می‌کنند. در themes.js رسم بخار و برگ‌ها روی بوم موجود انجام می‌شود و رنگ‌ها در themes.css قرار دارند.

[یادداشت نسخه](releases/v6.0.40-build673.md) · [آزمون Chrome و ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52715103704) · [آزمون پاییز](../scripts/autumn673_test.html) · [آزمون کنتراست](../scripts/season_colors_test.js)

در صفحهٔ نمونه، انتخاب و ذخیره، نور، رسم، عبور رویدادهای لمس، توقف و کم‌مصرف بررسی شدند. حسگر و لمس روی گوشی و نصب ارتقایی آزموده نشدند. برای آزمون دستگاه، کشیدن نوار زمان، خروج با سوایپ و تغییر آهنگ را هنگام بارش بررسی کن. درخت app برابر 1045747070af3fe83aa511d19736a9df43e7baf4 است. امضا با ۶۷۲ برابر است.

```text
e7a68d5ca7ad69c02c29a5906f50bdf46970f369eadb43f32afa0442d15cfa07  NavaChin.apk
ac37295291f8bde02c77f81cc262f4f461d4aee64b080dff9263a97f7876470f  NavaChin.zip
```

## انتشار ۶.۰.۳۹ · ساخت ۶۷۲

در ساخت ۶۷۲ رنگ‌های تابستان نارنجی و لیمویی و رنگ‌های بهار سبز و صورتی شدند. در themes.css رنگ‌های پنج بازهٔ روز و نمونهٔ انتخاب فصل تغییر کردند. در themes.js جلوه‌های پلیر و پیش‌نمایش از همان رنگ‌ها استفاده می‌کنند. تنظیمات و داده‌ها تغییر نکردند.

[یادداشت نسخه](releases/v6.0.39-build672.md) · [آزمون Chrome و ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52712071909) · [آزمون کنتراست](../scripts/season_colors_test.js)

آزمون کنتراست رنگ‌های اصلی با node scripts/season_colors_test.js و آزمون‌های بهار، تابستان و زمستان روی صفحهٔ نمونهٔ مرورگر اجرا شدند. آزمون دستگاه و ارتقا اجرا نشد. درخت app برابر 442458bbcd1a558fe3aabebb520317e0c2216740 است. امضا با ۶۷۱ برابر است.

```text
f71ea4c584d74f5301ca176a956731ea60a54819c2d7647e8a29cc0d96d98f07  NavaChin.apk
c356452686ede869cf198a5061987614ba3b1200f5dc98dbacc56347b77f118e  NavaChin.zip
```

## انتشار ۶.۰.۳۸ · ساخت ۶۷۱

در ساخت ۶۷۱ رنگ و حرکت بهار و تابستان در themes.js و themes.css تغییر کردند. summerScene در Themes.clean برای تنظیمات و پشتیبان اعتبارسنجی می‌شود. گزینه‌های قدیمی به ساعت گوشی برمی‌گردند. [آزمون فصل‌ها](../scripts/seasons671_test.html) را همراه آزمون زمستان اجرا کن.

[یادداشت نسخه](releases/v6.0.38-build671.md) · [آزمون Chrome و ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52708073231)

تابع seasonalLight با ساعت محلی در ۵، ۱۰، ۱۶، ۱۸ و ۲۰ فاز را عوض می‌کند. انتخاب نور تابستان clock، sunny، sunset یا night است. warmSeason از همان بوم و حسگر تکان موجود استفاده می‌کند. در حالت کم‌مصرف حسگر و تعامل موج فعال نیستند. هنگام مخفی شدن مستقیماً weather اجرا می‌شود.

در صفحهٔ نمونهٔ مرورگر، انتخاب و ذخیرهٔ نور، تغییر فاز، رنگ‌های روشن و تاریک، توقف، حالت کم‌مصرف و زمستان بررسی شدند. آزمون واقعی حسگر، دستگاه و ارتقا اجرا نشد. درخت app برابر 445a8fe74e096f12bf19669321f7d75e96299862 است. امضا با ۶۷۰ برابر است.

```text
4d887917afbb865a6d5cf654d5471e071faa6b52e5e5c79b52f621ca9003b033  NavaChin.apk
1ed32a25c770c734f4ed08a57089e07f7f290635cf3843055f4b224113320de6  NavaChin.zip
```

## انتشار ۶.۰.۳۷ · ساخت ۶۷۰

در ساخت ۶۷۰ جلوه‌های زمستان در themes.js و themes.css تغییر کردند. پردازش بارش در animateSeason انجام می‌شود. در حالت کم‌مصرف حسگر تکان، مه و یخ گوشه‌ها خاموش‌اند. داده‌ها و تنظیمات کاربر تغییر نکردند.

[یادداشت نسخه](releases/v6.0.37-build670.md) · [آزمون Chrome و ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52697840492) · [آزمون زمستان](../scripts/winter670_test.html)

در یک صفحهٔ نمونه با کد اصلی تم و ساعت فریم کنترل‌شده، رنگ روشن و تاریک، رسم بوم، توقف هنگام مخفی شدن و وضعیت کم‌مصرف بررسی شدند. آزمون واقعی حسگر، دستگاه و ارتقا اجرا نشد. درخت app برابر 7129a886f7f7892f37c6970a4aa2a1aa83c45132 است. امضا با ۶۶۹ برابر است.

```text
1e7e4f9cd3268be4fbc5839c574d8dc180262b4f00d76288709aa8cd50dbf4f4  NavaChin.apk
3499eb03c93b67b94520b20b78e615ac8ef27a31fb3859682aa5f18dc641f83f  NavaChin.zip
```

## انتشار ۶.۰.۳۶ · ساخت ۶۶۹

در ساخت ۶۶۹ [اعلان پخش](PLAYER-NOTIFICATION.fa.md) جهت هر سطر را جدا تعیین می‌کند. نام برنامه جای خواننده نمی‌آید. فقط نسخهٔ محو کاور به پنل رسانه می‌رسد. داده‌های محلی و شناسهٔ برنامه تغییر نکردند.

[یادداشت نسخه](releases/v6.0.36-build669.md) · [آزمون NoticeColors و NoticeLabels و ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52692748340)

درخت app برابر e63bc91d6b6df7d69522f9591750bb75e373b9bd است. امضا با ۶۶۸ برابر است. آزمون دستگاه و ارتقا اجرا نشد.

```text
bbf693b4a96b08d1653def2fddbc0f772d64650af1c565ebe95354c1b1c0450d  NavaChin.apk
5cc458524cf0858aad101a59f9899dceec1f12c865547f2430261092ccb79bcd  NavaChin.zip
```

## انتشار ۶.۰.۳۵ · ساخت ۶۶۸

در ساخت ۶۶۸ [زمینهٔ اعلان](PLAYER-NOTIFICATION.fa.md) از کاور محو و تیره یا گرادیان نواچین ساخته می‌شود. فقط تصویر پردازش‌شده در ART نشست قرار می‌گیرد. کاور اصلی داخل پلیر حفظ می‌شود. داده‌های محلی و شناسهٔ برنامه تغییر نکردند.

[یادداشت نسخه](releases/v6.0.35-build668.md) · [آزمون NoticeColors و ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52691106213)

درخت app برابر fff16b4b312815216c1acb2178d99becbe3e19eb است. امضا با ۶۶۷ برابر است. آزمون دستگاه و ارتقا اجرا نشد.

```text
172279bf4ed23bce3cf8610dbb69b735408113c6f4af4cea0381278f2e832e8e  NavaChin.apk
81879c2cd8504aeaf631ba718c7e03af62051708caaa13c3094fc39d2c4c2ff1  NavaChin.zip
```

## انتشار ۶.۰.۳۴ · ساخت ۶۶۷

در ساخت ۶۶۷ [اعلان استاندارد](PLAYER-NOTIFICATION.fa.md) از MediaStyle بدون تصویر استفاده می‌کند. در آن نسخه تصویری به نشست نمی‌رفت. کاور داخل برنامه در Player حفظ می‌شود. حذف NoticeArt و چیدمان‌های اختصاصی، تولید فونت جداگانهٔ اعلان در Gradle را هم حذف کرد. داده‌های محلی و شناسهٔ برنامه تغییر نکردند.

[یادداشت نسخه](releases/v6.0.34-build667.md) · [ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52688638275)

درخت app برابر a59fa3aab84c4586190f989589a3103abc614e30 است. امضا با ۶۶۶ برابر است. آزمون دستگاه و ارتقا اجرا نشد.

```text
b44b048b1bdff616067d0cc6f56bc7d53127d55f8cdb15fbbe1beaab33dbd8b2  NavaChin.apk
19f25d94d8e189ef925fac07410013c75f6e5edcc7a7fe3927c92910c4ec15d5  NavaChin.zip
```

## انتشار ۶.۰.۳۳ · ساخت ۶۶۶

[یادداشت نسخه](releases/v6.0.33-build666.md) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.33-build666) · [تفاوت با ۶۶۵](https://github.com/MehdiEslami1221/NavaChin/compare/v6.0.32-build665...v6.0.33-build666) · [ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52676875156) · [محدودیت‌های اعلان](PLAYER-NOTIFICATION.fa.md)

- مبنا [سر قبلی main](https://github.com/MehdiEslami1221/NavaChin/commit/c46151c650b20ccec3e27c2910127bf1f263c11c) بود. درخت `app` در [ساخت بدون امضا](https://github.com/MehdiEslami1221/NavaChin/commit/170ee57c38069e02fd5bb2b133be8d3e73e220a9) و تگ رسمی `98cb2ea402407d042996dbc2c08c4f1bd4f9067c` است. برای دریافت برنامه از فایل‌های انتشار یا ریشهٔ تگ استفاده کن. فایل نصب ریشهٔ شاخهٔ ساخت به نسخهٔ قبلی تعلق دارد.
- در `NoticeArt.java` زمینهٔ سامسونگ از مستطیل به مربع تغییر کرد تا برش اولیه قاب را حذف نکند. `PlaybackNotice.java` تصویر کاور یا نشان نواچین را در `DISPLAY_ICON` و `ALBUM_ART` و در مسیر کارت سیستمی از طریق `setLargeIcon` می‌فرستد. خطای آماده‌سازی کاور به مسیر نشان داخلی می‌رسد. مسیر قدیمی سربرگ اختصاصی تصویر را خودش نشان می‌دهد.
- در `app.js` کارت‌های افقی خانه و جست‌وجو از `row13` و `pickLabels` استفاده می‌کنند. حتی با روشن بودن نمایش منابع، `searchSite` برای این کارت‌ها اجرا نمی‌شود. در `style.css` زیر تصویر یک خط برای عنوان و یک خط برای خواننده در نظر گرفته شده و نشان متن به گوشهٔ تصویر رفته است. آزمون `node scripts/pick_labels_test.js` شامل نام تکراری، شمارهٔ فایل، پسوند سایت، نام فارسی و لاتین، شناسهٔ کانال و نام خالی است.
- بسته، گواهی، مجوزها، فونت، تراز APK، برابری ZIP، آزمون دادهٔ ساختگی کارت‌ها و جست‌وجوی متن و محاسبهٔ برش مرکزی بررسی شدند. بررسی روی دستگاه یا شبیه‌ساز و آزمون ارتقا انجام نشد. شکل نهایی اعلان در نسخه‌های مختلف One UI باید روی خود دستگاه ارزیابی شود.

```text
814826ca4be71c0f4d869a85375c0056d23298d36b4611d8a242cca748af3129  NavaChin.apk
d292a7381d4444f233593f96a8a5a023dff6d1ef8c92916f61aba9b714d0fdcb  NavaChin.zip
```

## انتشار ۶.۰.۳۲ · ساخت ۶۶۵

[یادداشت نسخه](releases/v6.0.32-build665.md) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.32-build665) · [تفاوت با ۶۶۴](https://github.com/MehdiEslami1221/NavaChin/compare/v6.0.31-build664...v6.0.32-build665) · [ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52674739700) · [فایل‌ها و محدودیت‌های اعلان](PLAYER-NOTIFICATION.fa.md)

مبنای انتشار [سر قبلی main](https://github.com/MehdiEslami1221/NavaChin/commit/73edb24f1c525d942f883de170ebebb572c10f7a) بود. درخت `app` در ساخت و نسخهٔ رسمی `2b86e7fb0b9976a9dbbb6869c1f7ffd9c5165745` است. در [شاخهٔ ساخت](https://github.com/MehdiEslami1221/NavaChin/commit/d396b69fcb3e928610603df1504a5de4ffafdfcb) هر دو نوع Debug و Release ساخته شدند. خروجی Release بدون امضا دریافت شد و APK ریشه متعلق به ۶۶۴ است. فونت بستهٔ مبنا با فایل مجاز تحویلی تطبیق داده شد. کلید و رمز فقط در محیط امضای محلی استفاده شدند. پیش‌نمایش مستقل با پسوند `.noticepreview` شناسهٔ برنامهٔ اصلی را ندارد.

- در `PlaybackNotice.bind` تغییر اطلاعات یا تصویر از تغییر وضعیت جداست. موقعیت را از `PlaybackState` و ساعت یکنواخت سیستم بگیر. `NoticeArt` کاور موجود در `Player` را روی مجری قبلی پردازش می‌کند. جهت سامسونگ از `Resources.getSystem()` و جهت سربرگ اختصاصی از زبان برنامه می‌آید. برش زمینهٔ سیستم و عرض متن به نسخهٔ پنل و مقیاس نمایش وابسته است.
- در [مسیر متن آهنگ](LYRICS.fa.md)، `clean15` و `firstLabel` پیش از نمایش و انتخاب دادهٔ جست‌وجو، نام‌های آلوده را پالایش می‌کنند. در اندروید `NoticeLabels` مسئول متن نمایشی است. برای بررسی مستقل، `NoticeLabels.java` و `scripts/NoticeLabelsTest.java` را کامپایل کن و کلاس `ir.mehdieslami.navachin.NoticeLabelsTest` را با گزینهٔ `-ea` اجرا کن. آزمون جاوااسکریپت با `node scripts/lyrics_lookup_test.js` اجرا می‌شود.
- [نوار خلاصهٔ دانلود](DOWNLOADS.fa.md) از یک عنصر استفاده می‌کند و پیشرفت را با تغییر `transform` نشان می‌دهد. اطلاعات گزینه‌های کیفیت در یک گروه و نوار هر نتیجه در عرض ستون متن قرار می‌گیرند. وزن دو عنوان حالت پخش ۷۰۰ است. `PlayerMode` به همان فایل فونت ثابت اشاره دارد تا WebView بتواند وزن پررنگ را برای این دو دکمه شبیه‌سازی کند.
- شناسه، مجوزها و گواهی با ساخت ۶۶۴ تطبیق داده شدند. بررسی بدون دستگاه شامل آزمون نام‌ها، زمان و جست‌وجوی ساختگی متن، تراز، امضا، فونت، دارایی‌ها و نسخهٔ داخل ZIP است. آزمون نصب، ارتقا، ظاهر و پخش روی گوشی یا شبیه‌ساز انجام نشد. قرارداد V5، تنظیمات دانلود و ساختار ذخیره‌سازی تغییر نکردند. گردش‌کار انتشار به سر قبلی `main` و هش بسته‌ها محدود است.

```text
093809252020f1e5a10d08f04c70dec2ba61d438d46b774a6c2880158036bbc7  NavaChin.apk
94a29d60128d5409234dddafc4c9f494c6753e8b5b44f92d3835f394019efd1d  NavaChin.zip
```

## انتشار ۶.۰.۳۱ · ساخت ۶۶۴

[یادداشت نسخه](releases/v6.0.31-build664.md) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.31-build664) · [تفاوت با ۶۶۳](https://github.com/MehdiEslami1221/NavaChin/compare/v6.0.30-build663...v6.0.31-build664) · [ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52604670066)

مبنا `main` در [ساخت ۶۶۳](https://github.com/MehdiEslami1221/NavaChin/commit/0638517c087f386e270577507363ff5a83545c0b) بود. درخت `app` در ساخت نهایی و نسخهٔ منتشرشده برابر `4938fa484257fd85e2dcd963f32ca24f261a0887` است. شاخهٔ `experimental/sheets-664` برای ساخت بدون امضا ایجاد شد. APK ریشهٔ آن شاخه متعلق به نسخهٔ مبناست. فونت با تطبیق هش از همان بسته وارد محیط ساخت شد. فایل نصب رسمی را از تگ انتشار بگیر.

- در `app.js` ورود نتیجه‌های جدید با `results(true)` انجام می‌شود. `syncItems` و `updatePart` از جایگزینی ردیف، کاور و کنترل بدون تغییر جلوگیری می‌کنند. در زمان لمس و اسکرول، رسم پس‌زمینه به تعویق می‌افتد. هنگام انتخاب یا خواندن فهرست، ترتیب موجود در `readingOrder` حفظ می‌شود. انتخاب صریح فیلتر و مرتب‌سازی از مسیر عادی `results()` می‌گذرد. در دانلودها از شناسهٔ هر کار در `windowRows` و در صف پخش از مقایسهٔ عکس لحظه‌ای صف در `playerExtras` استفاده شده است.
- `sheetMotion`، حرکت و پوشش تیرهٔ رادار و `openPane` را هماهنگ می‌کند. مسیر برگشت قبل از انتخاب و پوشه به پنل بالایی می‌رسد. کشیدن از سربرگ، لمس بیرون و کاهش حرکت را حفظ کن. ویرایشگر تمام‌صفحهٔ تم دکمهٔ بستن دارد. قاب حالت نمایش در `themes.css` اصلاح شد. در `style.css` اندازهٔ فلش کارت‌ها ۲۰ و محدودهٔ لمس ۴۴ پیکسل CSS است.
- `details` و `updateTrackFacts` از اطلاعات موجود روی دستگاه، فرادادهٔ پخش و نتیجهٔ جست‌وجو استفاده می‌کنند. `MainActivity.resultTags` برای فایل گوشی به شناسهٔ اسکن‌شده یا ثبت‌شده تکیه دارد. نبود فایل محلی باعث درخواست شبکه نمی‌شود. `renderTags` در `finder.js` پاسخ قدیمی را رد می‌کند.
- `tappedCurrent`، `offerReplay` و `playCurrent` به لمس دوبارهٔ یک آهنگ پاسخ می‌دهند. ادامهٔ آهنگ در حال پخش به فرمان جدید نیاز ندارد. در حالت مکث، `resumeCurrent` و برای شروع دوباره `restartCurrent` ارسال می‌شود. `Player.onStartCommand` پیش از اجرا هم کلید و هم اندیس را بررسی می‌کند. پخش همه و انتخاب چندتایی مسیر مستقل دارند.
- [آزمون ساخت ۶۶۴](../scripts/sheets664_test.py) را با Python، Playwright، `CHROME` و `NAVA_ASSETS` اجرا کن. در دادهٔ ساختگی با افزایش نتیجه‌ها از ۳۹ به ۴۲، در ساخت ۶۶۳ هیچ‌کدام از ۳۹ ردیف قبلی در DOM باقی نماندند. در ساخت ۶۶۴ هر ۳۹ ردیف، فلش‌ها و انتخاب روی صفحه حفظ شدند. آزمون در عرض ۳۲۰ انگلیسی و ۳۹۰ فارسی، پاسخ دیررس، منوی دانلود و فرمان‌های پخش را هم بررسی کرد. این عدد معیار نرخ فریم نیست. نصب، ارتقا، پخش واقعی و سنجش روی دستگاه انجام نشدند.
- امضا خارج از GitHub انجام شد. گواهی با ساخت ۶۶۳ مطابق است. شناسهٔ بسته، کلیدهای ذخیره‌سازی، قرارداد همگام‌سازی و سرور تغییر نکردند. شرط انتشار در `android.yml` فقط برای push از مبنای مشخص روی main فعال می‌شود. پس از انتشار فایل‌ها دوباره دریافت و با هش‌ها بررسی می‌شوند.

```text
fe6c292dcce2eda659a536c3f8f267c6fb6ba2eca1a19604d4ae16b28ac4f70a  NavaChin.apk
6920c76750f405c814632b3821c49795cb3dc41daa006df65505cac1d507512e  NavaChin.zip
```

## انتشار ۶.۰.۳۰ · ساخت ۶۶۳

[یادداشت نسخه](releases/v6.0.30-build663.md) · [ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52582975974)

در app.js تابع trackMenu گزینه‌های ردیف را با توجه به محل نمایش و وضعیت فایل می‌سازد. دانلودها و موسیقی گوشی از پنل‌های اختصاصی خود استفاده می‌کنند. toggleResult در فهرست عادی، هنگام ورود و خروج از انتخاب فقط جایگاه کاور و چک‌باکس را عوض می‌کند. در انتخاب بعدی همان ردیف به‌روز می‌شود. در style.css پس‌زمینهٔ انتخاب از رنگ تم و فاصلهٔ عمودی هر ردیف استفاده می‌کند. تغییر قالب داده یا مهاجرت نیاز نیست.

[آزمون ردیف‌ها](../scripts/rows663_test.py) نام فارسی و لاتین، منو، شناسهٔ آهنگ در جزئیات و حفظ فهرست در انتخاب را با Chromium و پل شبیه‌سازی‌شده بررسی می‌کند. متغیرهای CHROME و NAVA_ASSETS باید به مرورگر و دارایی‌های همراه فونت اشاره کنند. نصب ارتقایی و سرعت حرکت روی گوشی فیزیکی بررسی نشده‌اند.

```text
5a42b3722464dc58544a0aa671d61f0d97a4bbb8ffab28f3d305a56361ec1886  NavaChin.apk
351a4eda2325c8259a1efff09f9ed128c3bc80e93ca8ed5bfc79d3c7ae2ee6bf  NavaChin.zip
```

## انتشار ۶.۰.۲۹ · ساخت ۶۶۲

[یادداشت نسخه](releases/v6.0.29-build662.md) · [ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52576203590)

در app.js تابع recordCover نشان brandPath را با کاور محلی یا کاور پخش جاری ترکیب می‌کند. مسیرهای phone-art و pick-art قبلی حفظ شده‌اند. هیچ درخواست شبکه‌ای برای کاور فهرست اضافه نشده است. toggleResult، songMenu16 و bulkEdit انتخاب با نگه‌داشتن یک ثانیه را مدیریت می‌کنند. جابه‌جایی ردیف و اسکرول، زمان‌سنج را لغو می‌کنند. برای حرکت افقی از پیمایش بومی و بازخورد کوتاه در دو لبه استفاده شده است. قواعد فهرست‌ها و فیلترها در style.css و اندازهٔ مشترک کاورها در themes.css قرار دارند.

[بررسی انتخاب و اندازهٔ پلیرها](../scripts/lists662_test.py)، بررسی موسیقی گوشی، منتخب، دانلودها، پلی‌لیست، تم و پلیر با Chromium و پل شبیه‌سازی‌شده انجام شدند. هنگام اجرای آزمون، CHROME را روی مرورگر و NAVA_ASSETS را روی پوشهٔ دارایی‌های استخراج‌شده همراه فونت تنظیم کنید. گواهی قبلی و تطابق دارایی‌ها کنترل شدند. روی گوشی فیزیکی، سرعت حرکت و نصب ارتقایی آزمایش نشده‌اند. قالب داده‌ها و تنظیمات تغییری نکرده‌اند.

```text
fdc035c2ccf40d7a7f8636df6188e61e5c89b97c245e709bf84b49a5697223e1  NavaChin.apk
60a24c7593d56d8df12e44472b8ad466e5728562bf06a59342ea561528449c64  NavaChin.zip
```

## انتشار ۶.۰.۲۸ · ساخت ۶۶۱

[یادداشت نسخه](releases/v6.0.28-build661.md) · [ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52571479255)

در app.js تابع row13 کارت‌های افقی را با همان چهار کلید songList و کنش pick9 می‌سازد. حالت current16 و paused16 از پلیر می‌آید. در style.css و themes.css قاب و جداکننده‌های قدیمی حذف شدند. طرح جایگزین از brandPath و رنگ‌های تم استفاده می‌کند. مسیر pick-art در MainActivity فقط شناسه‌های ذخیره‌شده را به فایل محلی وصل می‌کند. حافظهٔ موقت محدود است. داده‌ها و ترتیب انتخاب آهنگ‌ها تغییر نکردند.

[آزمون کارت‌ها](../scripts/picks_test.py) و [آزمون رابط](../scripts/ui_polish_test.py) با Chromium و پل شبیه‌سازی‌شده گذشتند. تصویر واقعی و پاسخ ناموجود، هفت تم روشن و تیره، حرکت افقی، پخش و مکث در رابط بررسی شدند. آزمون خواندن کاور از فایل واقعی گوشی و ارتقا روی دستگاه فیزیکی انجام نشد. فونت پس از ساخت اضافه شد. امضا با گواهی قبلی و دارایی‌های بسته با فایل‌های آزمون تطبیق داده شدند.

```text
3b5bff7dac91bf1e57d40141e3e5c6690efa32a751924b93f59c5221a2f4e854  NavaChin.apk
a05a36a7de68a806712af8afe5e80d85469727527fd34372222ecf37af1e1a87  NavaChin.zip
```

## انتشار ۶.۰.۲۷ · ساخت ۶۶۰

[یادداشت نسخه](releases/v6.0.27-build660.md) · [ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52565129601)

در خانه، ترتیب شش تصویر در genres.webp با خانه‌های شبکهٔ سه در دو در style.css هماهنگ است. کلاس‌های g0 تا g5 مستقل از جهت متن‌اند. فقط همین نام به فهرست WebView در MainActivity اضافه شد. عنوان‌ها و مقصد discover11 در app.js حفظ شدند. تغییری در داده‌ها یا مهاجرت لازم نیست.

[آزمون کارت‌ها](../scripts/genres_test.py) در عرض‌های ۳۲۰، ۳۶۰، ۳۹۰ و ۶۰۰ فارسی و انگلیسی و آزمون graphite_test.py با Chromium و پل شبیه‌سازی‌شده گذشتند. فونت پس از ساخت به APK بدون امضا افزوده شد. دارایی‌های بسته با فایل‌های آزمون یکسان‌اند. گواهی با ساخت ۶۵۹ تطابق دارد. نصب ارتقایی روی دستگاه و ارسال به بازار انجام نشد.

```text
50e3eed873d2f794d5d664136d50109d67124b301875c1a34f42b41fc330e573  NavaChin.apk
ce58adbcd905098187fcb3bc45b9ce21bfad15dfb31ea8c0dc976865adcd888b  NavaChin.zip
```

## انتشار ۶.۰.۲۶ · ساخت ۶۵۹

[یادداشت نسخه](releases/v6.0.26-build659.md) · [تغییرات نسبت به ۶۵۸](https://github.com/MehdiEslami1221/NavaChin/compare/v6.0.25-build658...v6.0.26-build659) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.26-build659)

- مبنای انتشار `main` در `2736d8b45512afbf0ee9fbac72e7785e900aa610` و شناسهٔ درخت `app` در این ساخت `5beaa922adb50ff484562924ec6f219e0d63a1c9` است. نگارش پایگاه، اطلاعات دانلود، مجوزها و قرارداد سرور تغییر نکرده‌اند.
- لایهٔ ورود در `MainActivity.onCreate` با تصمیم `LaunchMotion.shouldPlay` فقط برای شروع تازهٔ لانچر ساخته می‌شود. `onStop` لایهٔ نیمه‌کاره را آزاد می‌کند. در بازگشت، صفحه و پلیر موجود در WebView می‌مانند. بازسازی دقیق رابط پس از مرگ فرایند خارج از این تغییر است.
- `HeatState.conserve` و `refreshPower6` شمارهٔ دوره را از بیت‌های محدودیت جدا می‌کنند. با خاموش شدن کلید، گرما بودجهٔ جست‌وجو، رادار، جلوه‌ها و واکشی اطلاعات کاور را محدود نمی‌کند. ترجیح در `limits6/heatLimit` ثبت می‌شود. پنل هنگام گرما یا در صورت غیرفعال بودن گزینه برای روشن کردن دوباره در دسترس است. حافظهٔ کم، ذخیرهٔ باتری و کاهش حرکت مستقل‌اند.
- در `themes.js` تم `carbon` برای انتخاب خالی پیش‌فرض است. `Themes.clean` انتخاب صریح قبلی و بازیابی تم از پشتیبان را حفظ می‌کند. `selectTheme` پیش‌نمایش و گزینه‌های مرتبط را به‌روز می‌کند. `tabOrigin` و `slideTab` در `app.js` نشانگر را از موقعیت فعلی حرکت می‌دهند. نوارهای `filterStrip`، مرتب‌سازی پیشنهادها در `options13`، مهر محو پوشه و عنوان خانه در این ساخت تغییر کردند.
- در `reader.js` نشانگر محلی `lyricGuideSeen` اولین نمایش حباب روی آیکن را ثبت می‌کند. جست‌وجوی خودکار همچنان اختیاری است. [راهنمای متن](LYRICS.fa.md) و [آزمون جدید](../scripts/graphite_test.py) را ببین.
- ساخت تمیز Debug و Release با JDK 17 و Gradle 8.9 انجام شد. گواهی با ۶۵۸، تراز، محتوای ZIP، ۲۷ دارایی APK و فونت مقایسه شدند. آزمون جاوا، آزمون‌های جست‌وجو با دادهٔ ساختگی و آزمون‌های مرورگر برای چیدمان فارسی و انگلیسی، گرما، انتخاب تم، راهنمای متن و بازگشت از پلیر اجرا شدند. نصب، ارتقا، قفل و دمای فیزیکی روی گوشی یا شبیه‌ساز بررسی نشدند.

</div>

```text
5b2864762b3817548f7ae9e2a7f333572335b6835104e7f6f11afe3d58a4ed98  NavaChin.apk
03fa5ddfcc7e68b43822998c7697d65a0d1628c98de01d96f4e3ac823485e0f3  NavaChin.zip
```

<div dir="rtl">

## انتشار ۶.۰.۲۵ · ساخت ۶۵۸

[یادداشت نسخه](releases/v6.0.25-build658.md)

در ساخت ۶۵۸ شروع تازه و `onRestart` پس از رفتن به پس‌زمینه، انیمیشن کامل را حتی هنگام پخش، گرما و کاهش حرکت نمایش می‌دهند. برگشت از انتخاب فایل پس از اتمام آغاز، استثناست. `HeatState` را همراه `LaunchMotion` برای آزمون جاوا کامپایل کن. بیت صفر وضعیت گرماست، بیت‌های ۱ و ۲ برای باتری و حافظه‌اند و بیت‌های بالاتر شمارهٔ دورهٔ گرما هستند. پایان دوره به تأیید خنک شدن پس از ۲۰ ثانیه نیاز دارد. مدیریت آهنگ‌های گوشی فقط در بخش موسیقی گوشی در دسترس است.

## انتشار ۶.۰.۲۴ · ساخت ۶۵۷

[یادداشت نسخه](releases/v6.0.24-build657.md) · [تگ رسمی](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.24-build657) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.24-build657) · [تفاوت با ۶۵۶](https://github.com/MehdiEslami1221/NavaChin/compare/v6.0.23-build656...v6.0.24-build657)

- مبنای `main` برای این انتشار [ساخت ۶۵۶](https://github.com/MehdiEslami1221/NavaChin/commit/6ec393ccc30e14c33f0ee5ae35ee39d790875ca7) است. [گردش‌کار انتشار](../.github/workflows/android.yml) درخت `app` با شناسهٔ `2a1d2f6aa4bcdcb63777adcb6d2b3698d6518b6a`، آزمون زمان‌بندی، گواهی و هش بسته‌ها را بررسی می‌کند.
- در ۶۵۶، انتخاب `QUICK` بعد از اولین اجرا، نام، شعار و ضربان پایانی را حذف می‌کرد. متغیر ایستای `launched` هم گاهی پس از خروج کامل و شروع دوباره در همان فرایند جلوی نمایش را می‌گرفت. در [MainActivity](../app/src/main/java/ir/mehdieslami/navachin/MainActivity.java) هر اجرای تازه از آیکن با `ACTION_MAIN`، بدون وضعیت بازیابی و نشست صوتی، مسیر کامل را طی می‌کند. مقدار قدیمی `launch.introShown` خوانده یا نوشته نمی‌شود. زبان، ترجیح حرکت، داده‌های کاربر و مجوزها حفظ شده‌اند.
- [LaunchMotion](../app/src/main/java/ir/mehdieslami/navachin/LaunchMotion.java) از اولین فریم تا ۴۵۰۰ میلی‌ثانیه پیش می‌رود. هر فریم حداکثر ۱۰۰ میلی‌ثانیه جلو می‌رود تا هنگام کندی گوشی مراحل حذف نشوند. از ثانیهٔ ۳ متن‌ها به مدت ۱٫۵ ثانیه کاملاً پیدایند. انتقال عادی لوگو به سربرگ ۵۰۰ میلی‌ثانیه طول می‌کشد. کندی ترسیم یا دیر آماده شدن خانه می‌تواند کل زمان را بیشتر کند.
- [LaunchArt](../app/src/main/java/ir/mehdieslami/navachin/LaunchArt.java) بعد از رسم فریم پایانی به `showHome` خبر می‌دهد. `markHomeDrawn` آماده شدن صفحهٔ محلی را جداگانه ثبت می‌کند. `showHome` هر دو شرط و پایان بررسی اولیهٔ به‌روزرسانی را می‌سنجد. بازگشت از پس‌زمینه، ورود مستقیم، بازسازی صفحه، کاهش حرکت و محدودیت‌های توان بدون انتظار انیمیشن‌اند. در `onStop` ادامهٔ انیمیشن لغو می‌شود.
- ساخت تمیز Debug و Release با JDK 21، Gradle 8.9 و SDK 35 و [آزمون زمان‌بندی](../scripts/LaunchMotionTest.java) در ۳۰، ۶۰، ۹۰ و ۱۲۰ هرتز موفق بودند. ترتیب‌های شش‌گانهٔ تکمیل سه شرط با پاسخ‌های ساختگی روی میزبان بررسی شدند. در مرورگر، [تحویل لوگو](../scripts/launch_test.py) در چهار اندازه و هر دو زبان، محدودیت‌های توان، ناوبری، رابط خانه، جست‌وجوی دوزبانه، صف و ویجت، متن آهنگ و دانلود بررسی شدند. نصب، ارتقا، نمایش روی گوشی یا شبیه‌ساز و ارسال به بازار انجام نشدند.
- امضای v3، شناسه، مجوزها، تراز، فونت، دارایی‌ها و یکسان بودن APK با تنها عضو ZIP تأیید شدند. گواهی با ساخت ۶۵۶ یکسان است.
- SHA-256 فایل APK برابر `84579f643d88f96dfb8910747e996ce0e9fac1be9dd12fb015be2fc645b936d8` است.
- SHA-256 فایل ZIP برابر `9c9cc16970857c483ac9a6486a47f2b9cbffbc6710b71048d3f3f079d224663d` است.

## انتشار ۶.۰.۲۳ · ساخت ۶۵۶

[یادداشت نسخه](releases/v6.0.23-build656.md) · [تگ رسمی](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.23-build656) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.23-build656) · [تفاوت با ۶۵۵](https://github.com/MehdiEslami1221/NavaChin/compare/v6.0.22-build655...v6.0.23-build656)

- مبنای انتشار روی `main` همان [ساخت ۶۵۵](https://github.com/MehdiEslami1221/NavaChin/commit/c0e1a8db1f121dbc61dbe30855c32351b71f7966) است. درخت `app` برابر `1dd3df885b639fb3f5534eae4936b72e15062f2c` است. [گردش‌کار انتشار](../.github/workflows/android.yml) سر قبلی شاخه، درخت برنامه، گواهی و هش هر بسته را بررسی می‌کند.
- در اندروید ۱۰ و ۱۱، `launch_window.xml` و در اندروید ۱۲ به بالا، `windowSplashScreenAnimatedIcon` موج یکسانی را نشان می‌دهند. [LaunchArt](../app/src/main/java/ir/mehdieslami/navachin/LaunchArt.java) با Canvas همان شکل را به نشان N تبدیل می‌کند. حلقه، ذرات و ضربان با زمان محلی حرکت می‌کنند و به صدا یا میکروفون وابسته نیستند.
- [LaunchMotion](../app/src/main/java/ir/mehdieslami/navachin/LaunchMotion.java) برای اولین شروع عادی ۴۵۰۰ میلی‌ثانیه نمایش و ۵۰۰ میلی‌ثانیه انتقال، و دفعات بعد ۶۶۰ و ۳۴۰ میلی‌ثانیه در نظر می‌گیرد. آماده‌شدن دیرتر WebView می‌تواند مدت ورود را بیشتر کند. بازسازی صفحه، پخش فعال، ویجت، اعلان، فایل دریافتی، کاهش حرکت، کنتراست بالا و محدودیت‌های توان بدون انتظار انیمیشن وارد می‌شوند.
- [MainActivity](../app/src/main/java/ir/mehdieslami/navachin/MainActivity.java) نمایش نخست را با `launch.introShown` روی دستگاه ثبت می‌کند. `launchPreferences` زبان و ترجیح حرکت را از [app.js](../app/src/main/assets/app.js) به `english` و `quiet` منتقل می‌کند. نبود کلید در ارتقا از ۶۵۵ طبیعی است. قالب داده‌ها، مجوزها، سرور و تنظیمات کاربر ثابت مانده‌اند.
- پس از `rendered21`، `homeReady`، تأیید رسم و بررسی به‌روزرسانی، `launchBrand(true)` محدودهٔ نسبی SVG را می‌دهد و آن را موقتاً پنهان می‌کند. بعد از انتقال، `launchBrand(false)` و تأیید فریم بعدی از دیده‌شدن دو لوگو جلوگیری می‌کنند. نبود مقصد باعث محوشدن ساده می‌شود. مهلت‌های مستقل بومی و وب در صورت قطع پاسخ، پوشش را جمع و نشان را بازیابی می‌کنند.
- ساخت تمیز Debug و Release با JDK 21، Gradle 8.9 و SDK 35 و ۱۱ مجموعه‌آزمون بدون دستگاه انجام شد. [زمان‌بندی](../scripts/LaunchMotionTest.java)، [انتقال در چهار اندازه و دو جهت](../scripts/launch_test.py)، [محدودیت توان و ویجت‌ها](../scripts/heat_folders_test.py)، رابط خانه، دانلود، متن آهنگ، رادار، ذخیره و بازیابی بررسی شدند. آزمون قدیمی ویجت برای بازکردن تک‌تک پیش‌نمایش‌ها اصلاح شد. نصب و ارتقا روی دستگاه، اجرای شبیه‌ساز و ارسال به بازار انجام نشدند.
- گواهی و مجوزها با ۶۵۵ تطبیق داده شدند. تراز، امضای v3، فونت، همهٔ دارایی‌ها و تطابق تنها عضو ZIP با APK بررسی شدند.
- SHA-256 فایل APK برابر `b68df6cd96ba5e14203303ad9ac8f1fd3b6e18af15349c85074c974832e6f3b0` است.
- SHA-256 فایل ZIP برابر `8b64edc5a1a33f5098bbadcadebd90ffe9017e86c1ec7efd506d605548c20bd9` است.

## انتشار ۶.۰.۲۲ · ساخت ۶۵۵

[یادداشت نسخه](releases/v6.0.22-build655.md) · [تگ رسمی](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.22-build655) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.22-build655) · [راهنمای تب‌های دانلود](DOWNLOADS.fa.md)

- مبنای `main` برای انتشار [ساخت ۶۵۴](https://github.com/MehdiEslami1221/NavaChin/commit/001f1da584ea6d84f705637b7fb0a7ee32b37ddb) است. درخت `app` برابر `90456233dc8f5d2935861595026bf454366e422a` است. شرط `github.event.before` در [گردش‌کار اندروید](../.github/workflows/android.yml) به همین مبنا محدود است.
- در `style.css` و `app.js` کوچک‌شدن دکمه و سایهٔ داخلی تب‌های دانلود حذف شدند. نشانگر رنگ تم و نمایش تدریجی ردیف‌ها تابع تنظیمات حرکت‌اند. تغییر شمارهٔ نسخه در Gradle و شناسهٔ کلاینت درخواست متن آهنگ اعمال شد. تنظیمات، داده‌ها، سرویس دریافت و سرور تغییری نکردند.
- ساخت محلی تمیز با JDK 21، Gradle 8.9 و SDK 35 و ۱۰ مجموعه‌آزمون بدون دستگاه موفق بودند. شناسه، مجوزها، گواهی و فونت با ساخت ۶۵۴ مقایسه شدند. تراز، امضای v3، محتوای دارایی‌ها، هش و تنها عضو ZIP کنترل شدند. نصب و ارتقا روی دستگاه و ارسال به کافه‌بازار انجام نشدند.
- SHA-256 فایل APK برابر `71640dd0451736a3d10073de5e43da3295be059721593e660d356f81905032cf` است.
- SHA-256 فایل ZIP برابر `7ba579a063bad5477753bcc47dc11aa4389acfc20ab94489dc2f4b60b328fe0f` است.

## انتشار ۶.۰.۲۱ · ساخت ۶۵۴

[یادداشت نسخه](releases/v6.0.21-build654.md) · [تگ رسمی](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.21-build654) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.21-build654) · [راهنمای دانلود](DOWNLOADS.fa.md)

- مبنای `main` برای انتشار [ساخت ۶۵۳](https://github.com/MehdiEslami1221/NavaChin/commit/b38e60169fb13bf6e4741de4a8d0458fefb37946) است. درخت `app` برابر `3109fc6c44869d0434f3a436f9f2aa5c84d8684c` است. شرط `github.event.before` در [گردش‌کار اندروید](../.github/workflows/android.yml) به همین مبنا محدود است.
- صف یکپارچه، پیشرفت حجمی، نمودار سرعت، انتخاب گروهی، انتخاب منبع هم‌کیفیت، کاهش دفعات ثبت مصرف، رسیدگی فوری به جای خالی صف و تنظیم هم‌زمانی به‌روزرسانی شدند. در نسخهٔ پشتیبان مقدار صفر نیز مجاز است. سرور، مجوزها، شناسهٔ برنامه و گواهی تغییر نکرده‌اند.
- ساخت محلی تمیز با JDK 21، Gradle 8.9 و SDK 35 و بررسی ۱۰ مجموعه‌آزمون بدون دستگاه انجام شد. گواهی و فایل فونت با ساخت ۶۵۳ مقایسه شدند. تراز، امضای v3، تغییرهای دارایی‌ها، هش و تنها عضو ZIP کنترل شدند. نسخه روی گوشی نصب نشد و در کافه‌بازار ارسال نشد. اندازه‌گیری سرعت روی شبکهٔ واقعی انجام نشد.
- SHA-256 فایل APK برابر `248ddc07da0ce103abc07e7e55f06d2729d09e268b550e938e14c436c25a4b3b` است.
- SHA-256 فایل ZIP برابر `529ef9c18c88caeb7182156bc88b6e9d24f541a8d3e93680c6db1dea93b22cbe` است.

## انتشار ۶.۰.۲۰ · ساخت ۶۵۳

[یادداشت نسخه](releases/v6.0.20-build653.md) · [تگ رسمی](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.20-build653) · [ساخت و بررسی کادرها](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52437192174) · [راهنمای متن](LYRICS.fa.md)

- مبنا [ساخت ۶۵۲](https://github.com/MehdiEslami1221/NavaChin/commit/254187f90ffbd9d0824525ec615236119c53fba8) است. درخت `app` با شناسهٔ `8c6e9a3cd3ca0b4dc6c5c644569fc9cfb2f45d2c` در مرحلهٔ انتشار بررسی می‌شود.
- در `style.css` حاشیهٔ فعال چهار ورودی پنجرهٔ متن در فضای خود فیلد قرار گرفت. عرض و ارتفاع کادر، موقعیت متن، جهت نوشتن، حافظهٔ کاربر و رفتار جست‌وجو حفظ شد. در Gradle و User-Agent نسخه به ۶.۰.۲۰ تغییر کرد.
- ساخت Release و Debug با JDK 17 و Gradle 8.9، بررسی آفلاین جست‌وجو و رابط در کروم با داده‌های ساختگی، تطبیق گواهی با ساخت ۶۵۲، مقایسهٔ دارایی‌ها و بررسی APK و ZIP انجام شد. تست نصب، ارتقا روی دستگاه و اتصال زنده اجرا نشدند.
- SHA-256 فایل APK برابر `e5e8f6834e083cda961fdab953952c20eccddf1ccef22f55ade2631dc784d6c9` است.
- SHA-256 فایل ZIP برابر `41fa8d8aa03aab31e885ce100e7adf3fe5906903916f6ee58fb857b3abb9288f` است.

## انتشار ۶.۰.۱۹ · ساخت ۶۵۲

[یادداشت نسخه](releases/v6.0.19-build652.md) · [تگ رسمی](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.19-build652) · [ساخت و بررسی ظاهر](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52376453089) · [منطق متن آهنگ](LYRICS.fa.md)

- مبنا [ساخت ۶۵۱](https://github.com/MehdiEslami1221/NavaChin/commit/a5a6c62aea4d73231ac43f1eb77587a4ab07c6e9) است. درخت `app` با شناسهٔ `a341f4e727bcaa14ac15c087790e3fe4fee50486` در مرحلهٔ انتشار بررسی می‌شود.
- پنجرهٔ متن در `reader.js` و `style.css` به‌روز شد. آماده شدن متن در پلیر عادی با حباب رنگی قابل لمس اعلام می‌شود. `app.js` باز شدن پلیر و `nova.js` باز شدن قفل را به نمایش حباب مرتبط می‌کنند. تنظیم قبلی کاربر، شناسهٔ آهنگ، قالب حافظه و قرارداد سرور حفظ شده‌اند.
- ساخت Release و Debug با JDK 17 و Gradle 8.9، بررسی آفلاین منطق متن و قفل، بررسی ظاهر با دادهٔ ساختگی در کروم، تطبیق گواهی با ساخت ۶۵۱ و بررسی APK و ZIP انجام شد. تست نصب، ارتقا روی دستگاه و اتصال زنده به منابع اجرا نشدند.
- SHA-256 فایل APK برابر `643c3be05f47403935a84d8409ccb2f841e65e54b006dc6d09d71edefa0c87bf` است.
- SHA-256 فایل ZIP برابر `971cf6bf5158010a1572a384c64060d66f2d97978d5ff747e320990812859621` است.

## انتشار ۶.۰.۱۸ · ساخت ۶۵۱

[یادداشت نسخه](releases/v6.0.18-build651.md) · [تگ رسمی](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.18-build651) · [ساخت از سورس](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52372698398) · [منطق متن آهنگ](LYRICS.fa.md)

- مبنا [ساخت ۶۵۰](https://github.com/MehdiEslami1221/NavaChin/commit/a6af35a4a620330e16311a936cc6b74fc63131fe) است. درخت `app` با شناسهٔ `bd5203ca9ff889aa62431445e1311345250f0c13` در مرحلهٔ انتشار بررسی می‌شود.
- مسیر جست‌وجوی LRCLIB، پیشنهادهای فارسی و فینگلیش، ذخیرهٔ شناسه، متن ساده، رضایت محلی و لغو مستقل درخواست در راهنمای بالا ثبت شده‌اند. قرارداد V5، شناسهٔ بسته، گواهی و مجوزهای اندروید تغییر نکردند.
- ساخت Release و Debug با JDK 17 و Gradle 8.9 انجام شد. بررسی محلی `node scripts/lyrics_lookup_test.js` با دادهٔ ساختگی، بررسی نحو، امضای v3 و تطبیق فایل‌ها انجام شد. نصب ارتقایی، شبیه‌ساز و ارتباط زنده با منابع بررسی نشده‌اند.
- SHA-256 فایل APK برابر `6855e892f0b51b253dd569937b2738786811b44cfcaabafaec6d73fda55be328` است.
- SHA-256 فایل ZIP برابر `7b5fe94b239e1e9b326d837e99bdda6f00fe123cae1d10bc8b34ac2a70608a29` است.

یادداشت‌های میانی به ترتیب شامل [رادار و جست‌وجوی بیشتر](releases/v6.0.13-build646.md)، [پیام به‌روزرسانی](releases/v6.0.14-build647.md)، [نمایش نسخه](releases/v6.0.15-build648.md)، [صفحهٔ به‌روزرسانی](releases/v6.0.16-build649.md) و [همگام‌سازی وضعیت نسخه](releases/v6.0.17-build650.md) هستند.

## انتشار ۶.۰.۱۲ · ساخت ۶۴۵

[یادداشت انتشار](releases/v6.0.12-build645.md) · [تگ رسمی](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.12-build645) · [راهنمای رادار](SEARCH-RADAR.fa.md) · [تفاوت با ۶۴۴](https://github.com/MehdiEslami1221/NavaChin/compare/v6.0.11-build644...v6.0.12-build645)

- مبنا [سر قبلی main](https://github.com/MehdiEslami1221/NavaChin/commit/f6b2ffeb0915b61a096cc1aae46de2e9b3754a7e) است. پیش‌نمایش دوم رادار در شاخهٔ محلی `work/live-search-radar` با شناسهٔ محلی `cc526c8` آماده شد. در ساخت رسمی شناسهٔ درخت `app` برابر `203287665a6a3e4f38ee668ae156767da76c7412` است.
- کارت جست‌وجو شمارنده‌های واقعی را با حفظ فوکوس به‌روز می‌کند. پنل از پایین باز می‌شود و هر نقطه به یک منبع نشست مربوط است. بستن پنل جست‌وجو را ادامه می‌دهد. ثبت وضعیت در حافظه است و به سرور، مجوز یا سرویس تازه نیاز ندارد.
- ساخت تمیز Release با JDK 21، Gradle 8.9 و SDK 35 انجام شد. گواهی v3 با ۶۴۴ یکسان است. تراز، شناسه، نسخه، مجوزها و هر ۷۸ ورودی بسته پس از امضا بررسی شدند. هر ۲۷ دارایی با سورس برابر بود و تنها تفاوت آن‌ها با پیش‌نمایش دوم، سه برچسب نسخه در `app.js` بود. تنها ورودی ZIP همان APK امضاشده است.
- [گردش‌کار انتشار](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52320983725) تگ رسمی را روی [کامیت 4f7c77b](https://github.com/MehdiEslami1221/NavaChin/commit/4f7c77bfbba9ec40690c0a3c0aac030a22b983a2) ایجاد کرد. فایل‌های APK، ZIP و `SHA256SUMS` از صفحهٔ انتشار دریافت شدند. فایل هش با نسخهٔ داخل تگ یکسان بود و هش هر دو بسته تأیید شد.
- ۲۶ مجموعه‌آزمون میزبان و رابط پیش‌تر روی پیش‌نمایش دوم اجرا شدند. برای انتشار، آزمون‌ها طبق درخواست مالک تکرار نشدند. نصب و ارتقا روی گوشی یا شبیه‌ساز بررسی نشد. تغییری در پلیر، ویجت، دانلود، داده‌ها، قرارداد V5 و Cloudflare انجام نشد. نسخه به بازار ارسال نشد.

</div>

```text
78ea5fbb0d619ae405a9d3e18e9a569e64cd7bc012d84d24567e1a9fb6b4bf8f  NavaChin.apk
57f530387aee02417e22d4993b853b0260b3b4f2d35ea46f246db5bda711d972  NavaChin.zip
```

<div dir="rtl">

## انتشار ۶.۰.۱۱ · ساخت ۶۴۴

[یادداشت انتشار](releases/v6.0.11-build644.md) · [تگ رسمی](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.11-build644) · [تغییرهای رابط و دلایل فنی](UI-PREVIEW-643.fa.md)

- شاخهٔ اصلی از [8ed86b9](https://github.com/MehdiEslami1221/NavaChin/commit/8ed86b93409ddc61d2c5c7376ab7c59bcb7ae0a5) ادامه پیدا کرد. [پیش‌نمایش رابط](https://github.com/MehdiEslami1221/NavaChin/commit/e0df741a78a78eb976f879588c8a41e88a957f3e) روی همین مبنا بود. در پوشهٔ `app` فقط کد ساخت و شمارهٔ نسخه در Gradle و سه برچسب نسخه در `app.js` نسبت به پیش‌نمایش تغییر کردند. شناسهٔ رسمی، گواهی، مجوزها، مبدأ WebView و قراردادهای داده ثابت ماندند. دادهٔ پیش‌نمایش با پسوند `.uipreview` مستقل است.
- در `app.js`، `style.css` و `themes.css` قاب پلیر حذف شده، آیکن‌های دو طرف عنوان ۱۹ پیکسلی شده‌اند و نشان انتخاب در شبکهٔ چندردیفه از روی گزینه‌های دیگر عبور نمی‌کند. تصویر ویجت فقط پس از انتخاب بارگذاری می‌شود. رنگ جداکننده‌های خانه از ابتدا با تم یکی است. نمایش اولیهٔ سابقه‌ها در خانه ۳ ردیف و در جست‌وجو و منابع ۴ ردیف است. حذف، انتخاب و فیلتر روی فهرست اصلی عمل می‌کنند.
- [ساخت و آزمون نامزد](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52266895308) با [دستورهای ثابت](https://github.com/MehdiEslami1221/NavaChin/blob/feab40058b121b63cd56e1ed31be4f71f046173e/.github/workflows/check-644.yml) از درخت برنامهٔ `ae871d4abfab394744bcbe2e1420d9f06d88b81d` انجام شد. JDK ۲۱ و Gradle ۸٫۹ هر دو خروجی debug و release را ساختند. شناسه، نسخه، مجوزها، تراز و دارایی‌های بسته کنترل شدند. ۹ مجموعهٔ Node، ۱۲ مجموعهٔ مرورگر و یک مجموعهٔ JVM با داده و شبکهٔ ساختگی گذشتند.
- امضای v3 در محیط خصوصی انجام شد. گواهی همان گواهی نسخهٔ ۶۴۳ است. محتوای تمام ۷۸ ورودی اولیه بعد از امضا و هر ۲۷ فایل رابط با ورودی ساخت مطابقت داشت. ۹ مجموعهٔ Node روی دارایی‌های بستهٔ امضاشده دوباره اجرا شدند. تنها ورودی ZIP همان APK امضاشده است.
- [گردش‌کار انتشار](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52268231290) تگ رسمی را روی [کامیت 38a73f1](https://github.com/MehdiEslami1221/NavaChin/commit/38a73f1a1d383882fb3279188794cdfe73dc7166) ساخت. پس از انتشار، هر سه فایل دوباره دانلود شدند. فایل `SHA256SUMS` با نسخهٔ داخل تگ یکسان بود و هش‌های APK و ZIP با آن مطابقت داشتند.
- نصب، ارتقا روی دستگاه، شبیه‌ساز و تأیید لانچر طبق ترجیح مالک اجرا نشدند. به کافه‌بازار ارسال نشد و هیچ تغییری در سرور انجام نشد.

</div>

```text
7bc7eee5f4bdd7b3df7b3416f609da25cc79a91890f05dee15e8f43a7df991f6  NavaChin.apk
017ccbc44443d8251e80db48d98493ff24607ab5dc6024c08d1f3831c33d05bf  NavaChin.zip
```

<div dir="rtl">

## انتشار ۶.۰.۱۰ · ساخت ۶۴۳

[نسخهٔ رسمی](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.10-build643) · [کامیت 50eed5b](https://github.com/MehdiEslami1221/NavaChin/commit/50eed5bcf0f09a5f4443f1c8b2fad9cad60ec421) · [تأیید انتشار و دانلودها](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52225207814) · [تغییرات کاربر](releases/v6.0.10-build643.md) · [مقایسه با ۶۴۲](https://github.com/MehdiEslami1221/NavaChin/compare/v6.0.9-build642...v6.0.10-build643) · [راهنمای جست‌وجو](FINGLISH.fa.md) · [متن بازار](bazaar/README.md)

- مبنای انتشار، [شاخهٔ اصلی پس از ۶۴۲](https://github.com/MehdiEslami1221/NavaChin/commit/4c9360902bea7b6e34b2b16c514c08f9f3078904) و [آخرین کد پیش‌نمایش Search](https://github.com/MehdiEslami1221/NavaChin/commit/be524d113cbc5355bf8bc5808a499be6fd9051d9) است. در پوشهٔ برنامه تنها تفاوت نسبت به این پیش‌نمایش، نسخه و کد ساخت در Gradle و متن نسخه در خانه، تنظیمات و دربارهٔ برنامه است. شناسهٔ درخت `app` برابر `702b898c248d4b0fba6ffcdca4927b3bb50024bf` است.
- در `discovery.js` فرمان‌ها، نام خواننده، عنوان و توصیف‌های موسیقی جدا می‌شوند. `knowledge.js` نتیجهٔ تحلیل را به مسیر مشترک جست‌وجو می‌دهد. در `app.js` درخواست خواننده و سبک وارد `focusSearch` و درخواست عنوان وارد `plan13` می‌شود. `finglish.js` از املاهای تثبیت‌شده و یک خوانش کمکی برای واژه‌های نادر استفاده می‌کند. دستور بازسازی وابستگی و مجوز آن در راهنمای جست‌وجو آمده است.
- امضای اصلی، بسته، مجوزها، مبدأ WebView، ساختارهای ذخیره‌سازی و قرارداد سرور حفظ شدند. نسخهٔ آزمایشی `.searchpreview` جدا می‌ماند. دادهٔ آن خودکار به برنامهٔ اصلی منتقل نمی‌شود. کد سرور و تنظیمات رضایت تغییر نکرده‌اند.
- [ساخت جداگانهٔ ۶۴۳](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52224432571) با JDK ۲۱ و Gradle ۸٫۹ شامل ساخت تمیز debug و release و کنترل شناسه، نسخه، تراز، مجوزها و تمام دارایی‌ها بود. [دستورهای آزمون نامزد](https://github.com/MehdiEslami1221/NavaChin/blob/ce268154116b0da291b197d967bb31233c1f8b84/.github/workflows/check-643.yml) روی شاخهٔ `candidate/build643` مانده‌اند. برای توسعه از `main` شروع کنید.
- ۹ مجموعهٔ Node و ۷ مجموعهٔ مرورگر با دارایی‌های بستهٔ release و یک مجموعهٔ JVM روی کد Java گذشتند. پاسخ منابع و پل اندروید ساختگی بودند. آزمون سایت زنده، نصب روی گوشی، شبیه‌ساز و ارتقای عملی از ۶۴۲ در این مرحله انجام نشدند.
- امضا با ابزار Android SDK ۳۵ و کلید اصلی در محیط خصوصی انجام شد. گواهی v3 با ۶۴۲ مطابقت داشت. محتوای هر ۷۸ ورودی اولیه بعد از امضا و هر ۲۷ دارایی، از جمله فونت، با ورودی ساخت مطابقت داشت. ۹ مجموعهٔ Node روی دارایی‌های فایل امضاشده دوباره اجرا شدند. تنها عضو ZIP همان APK امضاشده است.
- در [تأیید انتشار و دانلودها](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52225207814)، گردش‌کار GitHub امضا، شناسه، شمارهٔ نسخه، فونت و دارایی‌های جست‌وجو را کنترل کرد. تگ روی `50eed5bcf0f09a5f4443f1c8b2fad9cad60ec421` قرار گرفت. فایل‌های APK، ZIP و SHA256SUMS پس از انتشار دوباره دانلود شدند و با خروجی محلی یکسان بودند. این نسخه هنگام تحویل آخرین ریلیز عمومی GitHub بود. ارسال به پیشخان بازار انجام نشد.

</div>

```text
28ffbd4fa7c25d652cf2bcf658a8c6a6419745c4dd32ce3909b195e1f8eb6b0a  NavaChin.apk
404fef9f9067d88184fd068d7e2ba916643584083195d8627bc2e303df249a90  NavaChin.zip
```

<div dir="rtl">

## انتشار ۶.۰.۹ · ساخت ۶۴۲

[تگ ۶.۰.۹](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.9-build642) · [کامیت a56c65c](https://github.com/MehdiEslami1221/NavaChin/commit/a56c65ccde6807c6219dab30b9f88e41dd5e2d47) · [اجرای موفق انتشار و تطبیق دانلودها](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52170324489) · [تغییرات کاربر](releases/v6.0.9-build642.md) · [متن‌های بازار](bazaar/README.md) · [راهنمای فنی فینگلیش](FINGLISH.fa.md) · [مقایسه با ۶۴۱](https://github.com/MehdiEslami1221/NavaChin/compare/v6.0.8-build641...v6.0.9-build642)

- از [آخرین مبنای اصلی](https://github.com/MehdiEslami1221/NavaChin/commit/6c86657a8f1a676fe783073f7371e6a8a91a9c8c)، [کد جست‌وجوی فینگلیش](https://github.com/MehdiEslami1221/NavaChin/commit/d0abcca66d30f60853bd2d353626ff590da5510a) به نسخهٔ اصلی منتقل شد. درخت کد این مرحله با کامیت محلی `253f9a8` برابر است. از آن مرحله تا بستهٔ نهایی در پوشهٔ برنامه فقط شمارهٔ نسخه و کد ساخت و سه متن نسخه تغییر کرده‌اند.
- `finglish-data.js` و `finglish.js` از مسیرهای مشخص در WebView بار می‌شوند. در `languagePlan`، تولید محلی املا از انتخاب درخواست‌ها در `plan13` جداست. حفظ جداکننده‌ها به یافتن نام‌های ثبت‌شده با خط تیره و زیرخط کمک می‌کند. جست‌وجوی صوتی فقط برای تطبیق قوی اجازهٔ پخش خودکار دارد.
- شناسهٔ اصلی، گواهی، مجوزها، مبدأ ذخیره‌سازی، طرح پایگاه‌ها، داده‌های V5 و مسیرهای سرور ثابت‌اند. داده‌های نسخهٔ آزمایشی `.finglish` به‌طور خودکار وارد برنامهٔ اصلی نمی‌شوند. هیچ انتقال دادهٔ تازه‌ای در این نسخه پیاده نشده است.
- ساخت تمیز debug و release موفق بود. شناسه، نسخه، تراز، امضای v3، گواهی در مقایسه با نسخهٔ رسمی ۶۴۱، فونت و تمام ۷۸ ورودی APK بدون امضا پس از امضا تأیید شدند. تنها ورودی ZIP با APK نهایی یکسان است.
- ۸ مجموعهٔ Node و ۷ مجموعهٔ Chromium با دارایی‌های فایل امضاشده و یک مجموعهٔ JVM روی کد Java گذشتند. در [آزمون فینگلیش](../scripts/finglish_test.py) ۲۶ نمونه شامل ۶ واژهٔ خارج از واژه‌نامه، جست‌وجوی متنی و صوتی، حالت خصوصی، قطع ارتباط، لغو و محدودیت منبع بررسی شد. شبکه و پل اندروید ساختگی بودند. آزمون سایت زنده، نصب روی گوشی، شبیه‌ساز و ارتقای عملی در این تحویل انجام نشدند.
- در [اجرای ۵۲۱۷۰۳۲۴۴۸۹](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52170324489) کار `publish` موفق شد. فایل‌های APK، ZIP و SHA256SUMS پس از انتشار دوباره دانلود شدند. هش هر دو بسته با فایل‌های محلی تطبیق داشت. تگ روی `a56c65ccde6807c6219dab30b9f88e41dd5e2d47` قرار گرفت و ریلیز عمومی هنگام تحویل آخرین نسخهٔ GitHub بود. کارهای `build` و `device` در این اجرا طبق شرط انتشار اجرا نشدند. ساخت محلی انجام شد و آزمون دستگاه با مالک است.
- در [گردش‌کار انتشار](../.github/workflows/android.yml) علاوه بر امضا و هش‌ها، محتوای پنج دارایی تغییرکردهٔ رابط با مخزن مقایسه می‌شود. کلید و رمز وارد گردش‌کار نمی‌شوند. [هش‌های نسخه](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.9-build642/SHA256SUMS) برای تطبیق خروجی‌ها هستند.

</div>

```text
ffc398bb97c6c8753baceff9e1b9f0124545a55bbfef60fe58354f0690dfca7e  NavaChin.apk
e311a56f08b4dfbdf9c628908b8ef4f821428b01bda4d66e714a150a0efca60a  NavaChin.zip
```

<div dir="rtl">

## انتشار ۶.۰.۸ · ساخت ۶۴۱

[انتشار رسمی ۶.۰.۸](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.8-build641) · [کامیت 0b752e2](https://github.com/MehdiEslami1221/NavaChin/commit/0b752e29020bd92845e4c306acd0eabbc510c15f) · [تأیید امضا و فایل‌های دانلودی](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52131250960)

تگ `v6.0.8-build641` روی کامیت انتشار است. گردش‌کار GitHub فایل‌های منتشرشده را دوباره دانلود کرد و هش هر دو فایل با مقادیر محلی یکسان بود. کامیت‌های کد و مستندات فاز دوم در GitHub به‌ترتیب `d33bf59` و `71217aa` هستند. محتوای آن‌ها با `d498b87` و `f014af1` در بستهٔ آزمایشی محلی یکسان است.

[تغییرات برای کاربران](releases/v6.0.8-build641.md) · [متن‌های فارسی و انگلیسی بازار](bazaar/README.md) · [گزارش فاز دوم](ANDROID-V5-PHASE2.fa.md)

- شاخهٔ اصلی از `47825da` با حفظ تاریخچهٔ هر دو مرحلهٔ اندروید تا `71217aa` پیش رفت. نسبت به فاز دوم در بخش برنامه فقط نسخه و کد ۶۴۱ در Gradle و متن نسخه در خانه، تنظیمات و دربارهٔ برنامه تغییر کرد. نسخهٔ اصلی شامل جست‌وجوی مستقیم، همگام‌سازی امضاشده، یادگیری روی گوشی، بازیابی انتخابی و گزارش‌های مستقل اختیاری است. سرور ادغام یا تغییر نکرد.
- ساخت محلی با Gradle 8.9، JDK 21 و `gradle :app:assembleRelease` شامل `lintVitalRelease` موفق بود. شناسه، نام، مجوزها، فونت و امضای اصلی با ۶۴۰ تطبیق داده شدند. یک امضاکنندهٔ رسمی با اثرانگشت درج‌شده در [راهنمای امضا](../signing/README.md) تأیید شد. فایل ZIP فقط APK امضاشده را دارد. کلید و رمز خارج مخزن و محیط انتشار باقی می‌مانند.
- برابری دارایی‌های فایل نصب با سورس، تراز و نبود حالت اشکال‌زدایی بررسی شد. دو آزمون مرورگری `v5_search_test.py` و `v5_signals_test.py` روی دارایی‌های خود APK و `v5_native_test.py` روی کد Java با شبکهٔ ساختگی گذشتند. به درخواست مالک آزمون روی گوشی یا شبیه‌ساز و نصب ارتقایی انجام نشد. در این انتشار هیچ گزارش ساختگی به سرور اصلی فرستاده نشد. ارسال به کافه‌بازار انجام نشد.
- شمارهٔ نسخهٔ برنامه از شمارهٔ دانش جداست. در نخستین شروع با این قابلیت، اگر دانش امضاشده موجود نباشد دریافت در پس‌زمینه آغاز می‌شود. در به‌روزرسانی، مبدأ WebView و کلیدهای قبلی حفظ می‌شوند. جدول بومی دانش در فایل جدا قرار دارد. بازگشت از خطا باید بدون حذف یادگیری انجام شود.

| فایل | SHA-256 |
| --- | --- |
| `NavaChin.apk` | `3414a888a38826a0f32d28309f9cf59aed930b0a21631ed5d4a622d119922eff` |
| `NavaChin.zip` | `342d78864f7dac057aabe0188de2f356aeda61bc6dda86658f18a97a2ca605bf` |

## سابقهٔ فاز دوم اندروید V5، گزارش قالب و سلامت

[راهنمای فاز دوم](ANDROID-V5-PHASE2.fa.md) مربوط به شاخهٔ محلی `experimental/android-v5-page-health` است. کد آزمایشی از `1952936` به `d498b87` و معادل آن در GitHub به `d33bf59` رسید. این قابلیت‌ها در ۶۴۱ منتشر شدند. دو اجازهٔ جدید پیش‌فرض خاموش‌اند. گزارش‌های قالب و سلامت مسیر و بدنهٔ جدا دارند و فقط از کار زمان‌بندی‌شده ارسال می‌شوند. برای تشخیص علت ارسال یا عدم ارسال، [شرایط و محدودیت هر مسیر](ANDROID-V5-641.fa.md) را بخوان.

## پیش‌نمایش اندروید V5 در شاخهٔ مستقل

[گزارش پیش‌نمایش نخست](ANDROID-V5.fa.md) و [آزمون منابع در پیش‌نمایش دوم](ANDROID-V5-FIELD.fa.md) مربوط به `experimental/android-v5-local-search` هستند. این شاخه از `main` در `47825da` جدا شد و فایل‌های رسمی ریشه در آن زمان متعلق به ۶.۰.۷ با کد ۶۴۰ بودند. برای بازتولید تاریخی، کد همان آزمایش را بررسی کن. پسوند debug به‌تنهایی نسخهٔ قدیمی را بازسازی نمی‌کند.

- اگر صفحهٔ عمومی قالب ورود پنهان دارد، فقط وجود فیلد رمز را نشانهٔ محدودیت نگیر. روی چالش یا صفحهٔ ورود واقعی متوقف شو. فهرست پوشه در پاسخ جست‌وجو را پیمایش نکن. آزمون‌های `scripts/v5_search_test.py` این موارد را پوشش می‌دهند.
- در عیب‌یابی، وضعیت اینترنت، پاسخ سرویس دانش و خطای هر سایت را جدا بررسی کن. بعد از نصب موفق، اجراهای معمولی فقط وضعیت محلی را می‌خوانند. کوشش زمان‌بندی‌شده با `KnowledgeJob` و درخواست دستی با `KnowledgeSync.manual` اجرا می‌شوند.
- امضا، پاکت کامل و دنبالهٔ تغییرات را با هم نگه دار. برای خطای یک سایت، نسخهٔ همان الگو را بررسی کن. پاک کردن داده‌های برنامه، برگرداندن کل بسته یا ادغام مجدد فهرست داخلی می‌تواند انتخاب‌های کاربر را از بین ببرد.
- برای آزمون بازیابی، هم `Store5` و هم مخزن عمومی بومی را دوباره باز کن. آزمون هفت‌روزهٔ `scripts/v5_search_test.py` خطای گرد کردن امتیاز کامل را پوشش می‌دهد. بازگردانی نباید رضایت یا صف گزارش را از گوشی دیگر منتقل کند.

## انتشار ۶.۰.۷ · ساخت ۶۴۰

[انتشار رسمی](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.7-build640) · [تغییرات برای کاربران](releases/v6.0.7-build640.md) · [کامیت c980518](https://github.com/MehdiEslami1221/NavaChin/commit/c980518c49b71fc41a437ca718e7353c5ab03c77) · [متن فارسی و انگلیسی بازار](bazaar/README.md)

- مبنای شاخهٔ اصلی `4c2ef99` بود. سورس برنامه و تصاویر سه ویجت از [پیش‌نمایش ۹](https://github.com/MehdiEslami1221/NavaChin/commit/d97e3caf367673a291c2028081238883ed1d9ca6) شامل تغییرات ۸ وارد شدند. تفاوت پوشهٔ `app` با پیش‌نمایش به شمارهٔ ساخت و نسخه در Gradle و سه متن نسخه در `app.js` محدود است. گردش‌کارها و شناسه‌های آزمایشی روی شاخه‌های خود ماندند. جزئیات فنی هر بخش در سوابق دو پیش‌نمایش زیر آمده است.
- [ساخت انتشار](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51974268951) از [کد نامزد انتشار](https://github.com/MehdiEslami1221/NavaChin/commit/0ac04cbd4e658c8827e32942b52eae5949094994) با `assembleRelease` انجام شد. فایل‌های برنامه و `settings.gradle` در نامزد و تگ رسمی یکسان‌اند. فونت مجاز از APK تأییدشدهٔ ۶۳۹ خوانده شد. محتوای فونت از خروجی موقت انتقال حذف و در محیط خصوصی از همان APK بازگردانده شد. پیش از امضای محلی، هش فایل بدون امضا با خروجی Gradle مطابقت داشت.
- شناسه، گواهی رسمی، مبدأ WebView، ساختار SQLite، پشتیبان‌گیری و کلیدهای ذخیره‌سازی تغییر نکردند. برای فیلترهای صدا، انتخاب قبلی کاربر مقدم است. انتخاب موقت مربوط به گرما در دادهٔ پایدار ثبت نمی‌شود. به‌روزرسانی با نصب روی بستهٔ رسمی انجام می‌شود. نصب‌های پیش‌نمایش فضای مستقلی دارند.
- مالک آزمایش پیش‌نمایش و تأیید انتشار را اعلام کرد. در این نوبت تست رابط و شبیه‌ساز تکرار نشد و نصب ارتقایی ۶۳۹ به ۶۴۰ روی دستگاه انجام نشد. [گردش‌کار انتشار](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51974910825) شناسه، نسخه، گواهی، تراز APK، محتوای ZIP و فایل‌های دانلودشده از ریلیز را بررسی کرد. تطبیق هش‌ها موفق بود. کلید و رمز خارج از مخزن ماندند. وضعیت نسخهٔ بازار را از روی تگ گیت‌هاب نتیجه نگیر.

| فایل ریلیز | SHA-256 |
| --- | --- |
| [NavaChin.apk](https://github.com/MehdiEslami1221/NavaChin/releases/download/v6.0.7-build640/NavaChin.apk) | `3d47e16282342484b2ddfe79a3afc7b5435020f002ae5bed0f4c77402b606f0e` |
| [NavaChin.zip](https://github.com/MehdiEslami1221/NavaChin/releases/download/v6.0.7-build640/NavaChin.zip) | `9f0bc61a617b392bbf446ea549c99bf242d4b9af27a2f57cdab86822dd4f1d8d` |

## پیش‌نمایش ۹ روی شاخهٔ آزمایشی

مبنای شاخهٔ `preview/heat-folders-9` کامیت `b17ae4e` است. در این شاخه [گردش‌کار مستقل](https://github.com/MehdiEslami1221/NavaChin/blob/d97e3caf367673a291c2028081238883ed1d9ca6/.github/workflows/ui8.yml) پسوند شناسهٔ `.uipreview9` و نسخهٔ `6.0.6-ui9` را فقط در محیط ساخت آزمایشی اعمال می‌کند. گردش‌کار انتشار و کد ساخت رسمی تغییر نکرده‌اند. تاریخچهٔ محلی این بررسی محدود بود. شاخه و تگ رسمی، مبنا و تغییرات روی GitHub بررسی شدند.

### گرما و حرکت

- در `MainActivity.java`، متد جدید `Nava.powerLimits()` برای گرمای حداقل `THERMAL_STATUS_MODERATE` مقدار ۱، برای ذخیرهٔ باتری ۲ و برای دستگاه کم‌حافظه ۴ را به صورت ترکیبی برمی‌گرداند. `conserve()` برای سازگاری حفظ شده است. شنوندهٔ تغییر وضعیت حرارتی با چرخهٔ عمر فعالیت ثبت و آزاد می‌شود. بازگشت به برنامه و بررسی دوره‌ای قبلی نیز وضعیت را تازه می‌کنند.
- در `nova.js`، `economy6` همچنان بودجهٔ جست‌وجو را کنترل می‌کند. `motionEco` و کلاس `eco6` فقط برای جلوه‌ها هستند. در `app.js`، `updateHeatNotice` همان بخش تنظیمات را بدون بازسازی فرم تغییر می‌دهد. خاموش کردن کلید فوری است و در تنظیمات کاربر ذخیره نمی‌شود. گزارش دمای پایین‌تر یا شروع دوبارهٔ فرایند، انتخاب موقت را پاک می‌کند. مدیریت دمای سیستم همچنان در اختیار اندروید است.

### پوشه‌ها و ویجت‌ها

- مسیرهای `NavaChin-Folder.svg` در `index.html` یک بار با شناسهٔ `folderShape` تعریف شده‌اند. نشان درون فایل با `logo.png` برنامه یکی بود. `style.css` رنگ بدنه را از تم می‌گیرد. ارتفاع هر ردیف را `filterPhone` با توجه به فضای فهرست و مسیرهای هم‌نام محاسبه می‌کند. `windowRows` برای حرکت تا انتهای فهرست به همان ارتفاع وابسته است. کارکرد `deviceFolderMenu` و ساختار `offlineFolders` تغییری نکرده‌اند.
- در `prefLink`، تصویر سه ویجت از همان فایل‌های `preview_*.png` بسته بارگذاری می‌شود. `shouldInterceptRequest` در مبدأ قبلی فقط مسیرهای دقیق `widget-preview/voice.png`، `widget-preview/deck.png` و `widget-preview/lists.png` را برای این کار می‌پذیرد. سیاست بارگذاری صفحه و مجوزها تغییر نکرده‌اند.
- پس از گزارش خطای «Couldn't add widget» در One UI، فراخوانی `requestPinAppWidget` مانند نسخهٔ رسمی بدون دادهٔ اضافه انجام می‌شود. لانچر می‌تواند از `previewLayout` یا `previewImage` استفاده کند. ویجت روی صفحهٔ اصلی و زمان‌سنج‌های آن دست‌نخورده‌اند.

### شواهد بررسی

- در [آزمون رابط](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51969768176)، شبیه‌سازی گرما و بازگشت، محدودیت‌های مستقل، حفظ تغییرات فرم، بارگذاری سه تصویر، تغییر تم، سنجاق کردن، پوشه‌های هم‌نام و پیمایش فهرست بلند در فارسی و انگلیسی بررسی شدند و آزمون‌ها موفق بودند. آزمون‌های قبلی تنظیمات و موسیقی گوشی هم گذشتند. برای انتظار بارگذاری تصویر، آزمون به جای اجرای رشته در صفحه از بررسی مستقیم مرورگر استفاده می‌کند.
- در [اجرای نخست اندروید](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51970007528) نصب هم‌زمان موفق بود. شبیه‌ساز در آزمون رابط از دسترس خارج شد. برای اجرای بعدی، اندازهٔ اصلی صفحهٔ شبیه‌ساز حفظ شد و حافظهٔ فرایند ساخت پیش از راه‌اندازی آزاد شد.
- در [اجرای بعد](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51970587605)، اندروید ۱۴ وضعیت شبیه‌سازی‌شدهٔ ۲ را گزارش کرد و کارت گرما نمایش داده شد، اما بررسی بارگذاری هر سه تصویر در WebView موفق نبود. وابستگی تصاویر کوچک محلی به پیمایش برداشته شد تا با باز شدن تنظیمات بارگذاری شوند. در آزمون دستگاه، نمای وسط فهرست و پنجرهٔ خود لانچر جداگانه ثبت می‌شوند.
- در [اجرای نهایی روی کد 6afe3cb](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51971144410)، آزمون‌های رابط در هر دو زبان، چیدمان ویجت، `assembleDebug`، `zipalign`، بررسی امضا با `apksigner` و شناسه با `aapt` گذشتند. نسخهٔ آزمایشی در کنار نسخهٔ رسمی ۶.۰.۶ روی شبیه‌ساز اندروید ۱۴ نصب شد. آزمون `Preview9Device` با وضعیت گرمای شبیه‌سازی‌شده، نمایش کارت، خاموش کردن موقت و بارگذاری واقعی سه تصویر در WebView را بررسی کرد. در تصویر پنجرهٔ تأیید لانچر، پیش‌نمایش پلیر دیده شد.
- در صفحهٔ ۳۲۰ در ۶۴۰ شبیه‌ساز، لانچر اندازهٔ ۵ در ۳ را نشان داد. اندازهٔ هدف در `widget_deck.xml` همان ۴ در ۲ است. درخواست افزودن در مرحلهٔ تأیید بسته شد. افزودن نهایی، One UI روی گوشی فیزیکی، گرمای واقعی و ارتقای نسخهٔ رسمی در این آزمون بررسی نشدند.
- خروجی `AndroidComponents9` فقط اجزای اندروید و اطلاعات بسته‌بندی را برای بازسازی APK دارد. پس از بازسازی خصوصی، هش APK با همان خروجی آزموده‌شده یکسان بود و ZIP فقط همان فایل را دارد. مقدار SHA-256 برای `NavaChin-UI-Preview9.apk` برابر `6a6c786c273225f22d3f645206837050da5b9d3522973662168a9bace83bd221` و برای `NavaChin-UI-Preview9.zip` برابر `1d8929190fb419f13e6e805cc1de1cc997696e9b57b89e3ede73121b55224cb4` است.

## پیش‌نمایش ۸ روی شاخهٔ آزمایشی

مبنای شاخهٔ `preview/motion-8` کامیت `4c2ef99` است. در [گردش‌کار پیش‌نمایش](https://github.com/MehdiEslami1221/NavaChin/blob/b17ae4e6045e3f9f3c397c36ccd0f4c92dbb8c87/.github/workflows/ui8.yml) پسوند شناسهٔ `.uipreview8`، پسوند نسخهٔ `-ui8` و عنوان `NavaChin UI 8` فقط هنگام ساخت آزمایشی اعمال می‌شوند. اجرای سادهٔ Gradle در یک کپی خام این شاخه این پسوندها را اضافه نمی‌کند. برای انتشار احتمالی، تغییرات تأییدشدهٔ برنامه را جداگانه با آخرین main تطبیق بده. گردش‌کارهای پیش‌نمایش و کلید موقت آزمایش به انتشار رسمی منتقل نشوند.

### رفتار و سازگاری

- در `app.js` و `themes.js`، توابع `tabOrigin` و `slideTab` حرکت انتخاب بین تب‌های موسیقی گوشی، ظاهر برنامه، فیلترها و حالت‌های پلیر را از جای فعلی نشانگر شروع می‌کنند. قواعد مشترک کلید و کادر انتخاب در `style.css` و رنگ‌های روشن و اندازه‌های تنظیمات در `themes.css` هستند. انتخاب چندگانه از ابتدای سطر در جهت زبان شروع می‌شود. کاهش حرکت، صرفه‌جویی انرژی و کنتراست بالا را در نظر بگیر.
- در `tips15` توضیح‌های دو زبان و در `optionsFor` نام کامل حالت‌های ادامهٔ پخش را نگه دار. مقادیر `ask` و `auto` عوض نشده‌اند. برای فیلدهای غایب `voice` و `records` در `offlineFolders` مقدار اولیه خاموش است. اگر از قبل مقداری ذخیره شده، همان خوانده می‌شود. تشخیص دسته با مسیر پوشه و نام فایل انجام می‌شود.
- در `Player.java` وضعیت پخش، زمان نمونه به میلی‌ثانیه و سرعت مؤثر از طریق دو فیلد افزودهٔ `sampledAt` و `clockRate` به صفحه می‌رسند. `MainActivity.playerChanged` رویدادهای پلیر را به صفحهٔ فعال می‌رساند. `paintClock` بین نمونه‌ها حداکثر ۱۲۵۰ میلی‌ثانیه پیش می‌رود و موقع مکث و بافر متوقف می‌شود. زمان نمایشی را برای ذخیرهٔ موقعیت یا کنترل پخش به سرویس برنگردان.
- در `Widgets.java` فقط زمان و نوار پیشرفت در مرز ثانیهٔ رسانه به‌روز می‌شوند. این کار به نمایشگر روشن و وجود ویجت پخش وابسته است. هر دو شمارنده از ثانیهٔ کامل زمان کل و جای پخش استفاده می‌کنند. پنجرهٔ افزودن، همان `RemoteViews` را می‌گیرد. [سه تصویر جایگزین](../app/src/main/res/drawable-nodpi) از [اجرای Android 14 روی Robolectric](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51936391390) آمده‌اند. برای بازسازی از `scripts/WidgetShots.java` و سپس `python scripts/widget_previews.py WidgetShots.zip` استفاده کن.
- جلوهٔ برف نزدیک در `animateSeason` حداکثر شش دانه را در همان بوم قبلی تا پایین صفحه حرکت می‌دهد. برای ماشین، حالت کاهش حرکت و صرفه‌جویی انرژی این لایه غیرفعال است.

### بررسی پیش‌نمایش

- در [اجرای اولیه](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51937825996) آزمون‌های تنظیمات، کنترل‌ها و بازگشت از پلیر گذشتند. دو خطای مربوط به زمان‌بندی آزمون تب ظاهر و سرریز هنگام تغییر عرض اصلاح شدند. [اجرای بعدی](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51938134641) برای رابط آفلاین و آزمون `motion8_test.py` در Chrome با پل شبیه‌سازی‌شده موفق بود.
- [بررسی نهایی رابط](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51938827190) در هر دو زبان و اصلاح خوانایی دکمه‌های حالت ماشین گذشت. خروجی اولیه در مرحلهٔ بازسازی با هش مورد انتظار تطابق نداشت و تحویل نشد. در ساخت بعدی تنها بسته‌بندی آزمایشی و بررسی بازسازی تغییر کرد.
- [اجرای ساخت مستقل](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51939089593) روی [b504522](https://github.com/MehdiEslami1221/NavaChin/commit/b5045228b0cfaafe2aac43bd12015808ca7ddbe2) شامل `assembleDebug`، بررسی شناسه و نسخه، آزمون منابع ویجت، `zipalign` و `apksigner verify` است. نسخهٔ رسمی و APK مستقل روی یک شبیه‌ساز Android 14 نصب شدند. در پخش فایل سکوت ۹۰ ثانیه‌ای با `scripts/preview_device8.sh`، وضعیت جلسهٔ رسانه `PLAYING` بود. تصاویر پلیر عادی به ترتیب ۲ ثانیه سپری‌شده و ۸۸ ثانیه مانده، سپس ۶ ثانیه سپری‌شده و ۸۴ ثانیه مانده را نشان دادند. این دو تصویر آزمون زمان‌بندی لانچر نیستند.
- فونت را جداگانه وارد Git نکن. `scripts/preview_components.py` تمام محتوای پوشهٔ `assets` را از خروجی قابل دریافت گردش‌کار حذف می‌کند. در محیط خصوصی با فایل‌های محلی همان کامیت و فونت همراه APK رسمی، `python scripts/preview_components.py assemble COMPONENTS NavaChin-UI-Preview8.apk ASSETS` را اجرا کن. مسیر `COMPONENTS` پوشهٔ بازشدهٔ `AndroidComponents8` و `ASSETS` پوشهٔ محلی فایل‌های رابط است. قبل از تحویل، هش فایل نهایی را با هش اجرای Gradle تطبیق بده. ZIP خصوصی فقط همان APK را دارد.
- اثر انگشت SHA-256 فایل آزمایشی تحویل‌شده `9c21059eae39175d99e4cc2106b61b0e69f3d47c97c702d8a2be86241d3868e9` است. به‌روزرسانی لحظه‌ای ویجت روی لانچر سامسونگ، مصرف باتری و ارتقای نسخهٔ رسمی روی گوشی فیزیکی آزمایش نشدند. ممکن است لانچر پیش‌نمایش قبلی را در حافظهٔ موقت نگه دارد.

## سابقهٔ ۶.۰.۶ · ساخت ۶۳۹

[یادداشت انتشار](releases/v6.0.6-build639.md) · [ساخت از سورس](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51931402565) · [آزمون رابط پیش‌نمایش ۷](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51929785927)

- مبنای کد برنامه پیش‌نمایش ۷ در `6330487` با شمارهٔ رسمی جدید است. گردش‌کارهای پیش‌نمایش را به main منتقل نکن. فونت در ساخت رسمی از APK قبلی پس از بررسی SHA256SUMS استخراج شد.
- در app.js مسیر بازگشت پلیر و bindGrip را با scripts/player_return_test.py بررسی کن. آستانهٔ بستن ۴۰ درصد است. مسیر حرکت سریع هم سرعت اخیر و هم جهت را می‌سنجد.
- در هر دو حالت، noCover603 فضای کاور را نگه می‌دارد. در themes.css برای این حالت ردیف یا ستون را صفر نکن. coverHold پس از ۳۰۰۰ میلی‌ثانیه coverMenu را باز می‌کند. انیمیشن holdRing در style.css با همین زمان هماهنگ است.
- برای موسیقی گوشی و هدر از scripts/offline_ui_test.py و برای سازگاری داده‌های قبلی از scripts/offline_transfer_test.js استفاده کن. حذف ورودی پلی‌لیست هوشمند مجوز پاک کردن قوانین ذخیره‌شده نیست. تم و پس‌زمینهٔ مناسبتی مستقل از جلوهٔ کاور هستند.

## سابقهٔ ۶.۰.۵ · ساخت ۶۳۸

ابتدا [نقشهٔ کد، قراردادهای داده و آزمون‌های ۶.۰.۵](OFFLINE-605.fa.md) و [وضعیت تحویل](#وضعیت-تحویل-پروژه) را ببین. بخش‌های پیش‌نمایش زیر سوابق تاریخی هستند. نصب مستقل Offline 2 و شاخهٔ آزمایشی را مبنای نسخهٔ رسمی بعدی نگیر.

## پیش‌نمایش چهارم پلیر برای ساخت ۶۳۵

این پچ از روی فایل‌های تأییدشدهٔ کامیت `37d2cc4f4244efc31e7b5e26ec199373dfeae796` ساخته شده و تغییرات پیش‌نمایش‌های قبلی Work را در بر می‌گیرد. تاریخچهٔ کامل در محیط موجود نبود. برای ساخت مستقل، در کپی موقت فقط applicationId را به `ir.mehdieslami.navachin.preview4` و برچسب را به NavaChin Preview 4 تغییر بده. namespace اصلی بماند. فونت مجاز را در assets همان کپی قرار بده و `gradle :app:assembleDebug` را اجرا کن. نسخه، امضای انتشار و فایل‌های توزیع تغییر نکرده‌اند. نصب مجزا داده‌های خصوصی نسخهٔ قبلی را منتقل نمی‌کند.

- در app.js هر دو حالت پلیر از input مشترک با واحد میلی‌ثانیه استفاده می‌کنند. به درخواست مالک تحلیل و کش موج فایل و نمونه‌برداری استریم برای نوار حذف شدند. Player.java دوباره همان فایل ساخت ۶۳۵ است. Meter و PulseMeter برای جلوهٔ زندهٔ کاور و مینی‌پلیر باقی هستند. در Artwork وضوح تصویر WebView بیشتر است و تصویر اعلان محدود می‌ماند.
- در هر دو حالت، خروج با کشیدن نیازمند جابه‌جایی خالص حداقل ۶۰ درصد ارتفاع پلیر هنگام رها کردن است. برگشت بیش از ۳٫۵ درصد ارتفاع با حداقل ۱۶ پیکسل از بالاترین نقطه، خروج را لغو می‌کند. در بازگشت درخشش کوتاه دستگیره فعال می‌شود. کاهش حرکت، لمس ساده، Back و هر دو نوع قفل را جداگانه تست کن.
- سه وضعیت آیکن قفل و اتصال بلوتوث زمینه و قاب ندارند. فرمان بلوتوث در سربرگ ماشین است. استودیو فقط تنظیمات صوتی دارد. جلوه‌های کاور از تنظیمات ظاهر یا نگه داشتن کاور باز می‌شوند. radial پیش‌فرض نصب تازه است و انتخاب ذخیره‌شده مقدم است.
- در themes.css کارت پخش سریع، اکولایزر و کنترل‌ها از رنگ‌های تم استفاده می‌کنند. style.css اسکرول صفحه را از منوی ثابت جدا می‌کند. در themes.js و MainActivity رنگ نوارهای سیستم مستقل از اعلان تنظیم می‌شود. پوشش بازخورد لبهٔ فهرست با کاهش حرکت خاموش می‌شود.
- آزمون `python scripts/normal_player_test.py` با Playwright و متغیر اختیاری CHROME اجرا می‌شود. NAVA_ASSETS می‌تواند پوشهٔ assets استخراج‌شده از APK باشد. تست ۲۴ ترکیب تم، ۶ اندازه، هر دو پلیر، قفل، نوار و ژست خروج موفق بود. در آزمون لمس مرورگر با ارتفاع ۸۱۲، حرکت ۴۸۵ پیکسلی پلیر را باز نگه داشت و ۴۹۲ پیکسل آن را بست. در هر دو حالت برگشت از بالای آستانه هم بررسی شد.
- در مجموعهٔ ۱۲ آزمون قبلی پیش و پس از تغییر سه مورد ناموفق بودند. reactive منتظر syncCover است، queue_widgets با payload تعریف‌نشده مواجه است و bilingual در بررسی نتیجهٔ جستجو شکست می‌خورد. روی دستگاه واقعی هنوز نصب، تماس با بلوتوث، TalkBack، نوارهای سیستم و عملکرد پخش بررسی نشده‌اند.

**اولین کار در هر به‌روزرسانی** این است که نسخهٔ نصب‌شدهٔ کاربران، آخرین ریلیز گیت‌هاب و آخرین بستهٔ ثبت‌شده در پیشخان بازار را جداگانه بررسی کنی. ممکن است این سه نسخه با هم فرق داشته باشند. اگر فقط قرار است یک ایراد را رفع کنی، از تغییر هم‌زمان شناسه‌ها، قالب داده و روش انتشار پرهیز کن.

## ساخت ۶۳۵ بر پایهٔ 4f8279f

تابع searchSite در app.js دامنهٔ منبع را در ردیف‌های آهنگ نمایش می‌دهد. برای دانلودهای تکمیل‌شده downloadHost اولویت دارد. در style.css رنگ دامنه از تم فعال گرفته می‌شود. در آزمون چیدمان، ردیف آخر خانه، نام‌های طولانی، دامنه‌های دارای رقم و فهرست‌های اسکرولی را بررسی کنید.

## ساخت ۶۳۴ بر پایهٔ 7e73fe2

در app.js تابع coverFrame تقویت واکنش را فقط روی کاور اعمال می‌کند. مقدار صفر رفتار قبلی را حفظ می‌کند. در نتایج جست‌وجو، downloadHost از Transfers فقط دامنهٔ لینک دانلود انجام‌شده را می‌دهد. نشان Text به تشخیص متن داخل فایل وابسته است. عنوان بلند پلیر با لمس کامل نمایش داده می‌شود.

## ساخت ۶۳۳ بر پایهٔ 9fed30a

در reader.js متن ذخیره‌شده و سپس متن داخلی اولویت دارند. در آن ساخت، جست‌وجو با درخواست کاربر انجام می‌شد. برای رفتار کنونی [راهنمای متن](LYRICS.fa.md) را ببینید. برای آزمون همگام‌سازی، اصلاح زمان، رد نسخهٔ اشتباه و پاسخ دیررس، scripts/lyrics_test.py را اجرا کنید. امتیاز تطبیق درصد صحت نیست. در index.html نام برند فقط برای دسترس‌پذیری هدر باقی می‌ماند.

## ساخت ۶۳۲ بر پایهٔ be24197

در openList از app.js، کلاس playlistPanel محدودهٔ اسکرول را به فهرست آهنگ‌ها اختصاص می‌دهد. style.css اندازهٔ بخش قابل پیمایش و themes.css دکمه‌های مشترک را تنظیم می‌کند. رنگ اصلی هدر در index.html مستقل از تم است. شناسه‌ها و داده‌های کاربر تغییری نکرده‌اند.

ساخت انتشار از APK آزمایشی پلی‌لیست با افزایش کد نسخه و امضای مجدد تهیه شد. آزمون playlist_scroll_test.py روی دارایی‌های APK نهایی، حرکت لمسی و رسیدن به آخرین ردیف را بررسی می‌کند. وضعیت ارتقا از ۶۳۱ را در Actions همین کامیت ببینید. آزمون روی گوشی واقعی و بارگذاری در بازار تأیید نشده‌اند.

## ساخت ۶۳۱ بر پایهٔ 29855a1

در app.js و themes.js هر ۱۵ حالت کاور و پیش‌نمایش از خروجی همان نشست صوتی استفاده می‌کنند. انتخاب ذخیره‌شدهٔ کاربر برای هماهنگی با صدا حفظ می‌شود. MainActivity رنگ‌های تم را در playerPalette ذخیره می‌کند. Player و Exit از آن‌ها در notice_player.xml استفاده می‌کنند. LaunchArt متن را در اندازهٔ پیکسلی نمایشگر رسم می‌کند.

آزمون cover_signal_test.py ورودی صوتی آزمایشی، سکوت، پیش‌نمایش زنده و ۸ پالت اعلان را روی دارایی‌های APK بررسی می‌کند. بررسی بصری اعلان و صفحهٔ شروع روی گوشی واقعی باقی است. برای انتشار بعدی کد ساخت را بالاتر از ۶۳۱ بگذارید.

## ساخت ۶۳۰ بر پایهٔ 0e978c5

نام نمایشی ۶.۰.۲ به درخواست مالک است. برای تشخیص جدیدترین بسته به کد نسخه رجوع کنید. تگ v6.0.2-build630 از v6.0.2 جداست. در انتشار بعدی کد را از ۶۳۰ بالاتر ببرید.

تابع drawCover630 در app.js یازده جلوه را در پلیر و پیش‌نمایش رسم می‌کند. آزمون player_theme_test.py حرکت هر کدام و شفاف بودن دکمهٔ انتخاب و حذف را بررسی می‌کند. شعار فارسی در LaunchArt.java کوچک شده است. تنظیمات و شناسه‌های جلوه‌ها تغییر نکرده‌اند.

## نسخهٔ پایدار ۶.۰.۳ بر پایهٔ c009bd7

تغییرات در app.js و themes.js و themes.css و نشان داخلی index.html محدود به ظاهر پلیر، برف، رنگ اجزا، انتخاب عکس و پنهان‌کردن کاور است. گزینهٔ hideCover پیش‌فرض خاموش است. شناسه‌های ۳ تا ۵ در فهرست تصاویر مجاز MainActivity و دیوارنگاره‌های محلی هماهنگ‌اند. شماره‌های قبلی و عکس شخصی تغییری نمی‌کنند. آزمون player_theme_test.py انتخاب تم، گزینهٔ پنهان کردن کاور و نمایش هر سه طرح جدید را با پل آزمایشی مرورگر بررسی می‌کند. آزمون ارتقا از ۶.۰.۲ را در Actions همین کامیت ببین. وضعیت دستگاه فیزیکی و بارگذاری در بازار تأیید نشده است.

SHA-256 نسخهٔ امضاشده با کد ۶۲۹ در APK برابر `366fb78ba9227cfe899a10462b60340c55bce9a6500eb60c384580cdf794c3bf` و در ZIP برابر `1091850ca8d7eebf563ab1c0f188ec8f8fefa8c2639f6536b5a1f0532496d7bf` است.

## نسخهٔ پایدار ۶.۰.۲ بر پایهٔ 0efa1ae

- کد ۶۲۸، شناسه و امضای اصلی. نسخهٔ بتا ۴ در شاخهٔ آزمایشی مستقل می‌ماند. classes.dex و دارایی‌های برنامه با بتا ۴ تطبیق داده شدند و فقط متن شمارهٔ نسخه در app.js تغییر کرده است. فایل‌های خصوصی امضا و فونت مستقل در مخزن قرار ندارند.
- ساخت محلی با SDK 35، ECJ و D8 انجام شد. امضا، هم‌ترازی، محتویات ZIP و هشت آزمون رابط روی دارایی‌های APK بررسی شدند. آزمون‌های themes، player_theme، settings، menu، player500، navigation، controls و backup در Chromium با پل شبیه‌سازی‌شده موفق بودند. نتیجهٔ اجرای اندروید را در Actions همان کامیت ببین. ارتقا روی دستگاه فیزیکی و وضعیت انتشار در بازار تأیید نشده است.
- SHA-256 فایل APK برابر `d866b2d52fac9700148940c8217d56a12f7ef34a69ebde7c8657b9b8e0eff538` و ZIP برابر `2add9cd29d7be6a43bca26951ba6011a6d7c09aaca5525e7a210e26d4e1e02fc` است.

### سابقهٔ آزمایش

- پیش‌نمایش ۶.۰.۲ بتا ۴ (۶۲۷) با همان امضای بتا ۳. در app.js و themes.js نگه‌داشتن کاور به تب کاور می‌رود. تنظیمات جدید wall4 و myWall4 مستقل از تنظیمات قبلی هستند. MainActivity یک عکس انتخابی را در wall.jpg خصوصی برنامه ذخیره می‌کند. تصاویر wall0 تا wall2 همراه برنامه‌اند. رنگ‌ها در style.css و themes.css و فونت در LaunchArt تغییر کردند. فونت مجاز هنگام ساخت به دارایی‌ها اضافه شد. آزمون‌های تم، تنظیمات، حرکت فصل‌ها و player_theme_test در Chromium با پل شبیه‌سازی‌شده روی دارایی‌های استخراجی انجام شدند. ساخت با SDK و ECJ انجام شد. گالری، شروع برنامه و ارتقا روی دستگاه واقعی آزمایش نشده‌اند.

- پیش‌نمایش ۶.۰.۲ بتا ۳ با کد ۶۲۶، جدا از نسخهٔ بازار است. در app.js و themes.js و themes.css کنترل‌های کاور با منوی نگه‌داشتن مشترک‌اند و با همان کلیدهای skin و fxPrefs فوراً ذخیره می‌شوند. رنگ‌ها و حرکت فصل‌ها تغییر کرده‌اند. روی دارایی‌های استخراج‌شده از بسته در Chromium با پل آزمایشی، تنظیمات، تم، تغییر کاور، هشدار شبکه و حرکت چهار فصل بررسی شد. ساخت با ابزارهای SDK و ECJ انجام شد چون Gradle در محیط نبود. نصب روی بتا ۲ و حسگر تکان روی گوشی بررسی نشده‌اند.
- در `app.js` ردیف ظاهر برنامه به صفحهٔ تمام‌صفحهٔ `themes.js` و `themes.css` می‌رود. هر دو در `index.html` و فهرست مجاز MainActivity ثبت شده‌اند. اعمال تم مستقیم ذخیره می‌شود. کلید هشدار VPN با ذخیرهٔ تنظیمات ثبت می‌شود. `options.theme` قبلی حفظ شده و `styleMode`، `season`، `hue`، `intensity` و `vpnWarning` اختیاری‌اند. پشتیبان‌های قدیمی با تم کلاسیک باز می‌شوند.
- رنگ از تصویر محلی پلیر خوانده می‌شود. جلوه‌ها فقط در پلیر عادی فعال‌اند. MainActivity هنگام خروج از پیش‌زمینه حسگر تکان را آزاد می‌کند. هشدار بر اساس شبکهٔ فعال در پیش‌زمینه است. دکمه، تنظیمات VPN اندروید را باز می‌کند. قطع اتصال با کاربر است.
- آزمون‌های Chromium با پل شبیه‌سازی‌شده در scripts شامل themes_test.py، settings_test.py، menu_test.py، player500_test.py، backup_test.py، controls_test.py و navigation_test.py موفق بودند. دو آزمون bilingual_test.py و tool_help_test.py روی مبنا و تغییرات هر دو شکست خوردند. منابع با AAPT2، جاوا با ECJ و SDK 35 و تبدیل به DEX با D8 بررسی شد. Gradle محلی موجود نبود. پیش از انتشار، ساخت Gradle، نصب و ارتقا، رنگ کاور واقعی، تکان گوشی و اتصال و قطع VPN روی دستگاه را امتحان کن. نسخه، امضا و بستهٔ انتشار تغییر نکرده‌اند.

## وضعیت تحویل پروژه

**قبل از ویرایش [AGENTS.md](../AGENTS.md) را بخوان.** این جدول وضعیت آخرین تحویل ثبت‌شده است. برای ادامهٔ کار، تغییرات بعد از تگ را هم بررسی کن. فایل‌های شاخهٔ هدف و تاریخچهٔ آن مرجع کد هستند.

| مورد | مبنای بررسی |
| --- | --- |
| انتشار گیت‌هاب | [v6.0.41-build674](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.41-build674) با کد ۶۷۴ و [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.41-build674) |
| خروجی قابل تطبیق | [هش‌های همین تگ](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.41-build674/SHA256SUMS) و تنها فایل درون ZIP با نام `NavaChin-6.0.41-build674.apk` |
| هویت برنامه | `NavaChin` با شناسهٔ `ir.mehdieslami.navachin` و [گواهی عمومی](../signing/README.md) |
| محیط ساخت | Java، ساخت رسمی با JDK 17 و Gradle 8.9، Android Gradle Plugin 8.7.3، compileSdk 35، targetSdk 34، minSdk 29 یعنی اندروید ۱۰. کار عادی ساخت در Actions از JDK 17 استفاده می‌کند. |
| کافه‌بازار | [متن‌های انتشار و تصاویر](bazaar/README.md) آماده‌اند. در این نوبت ارسال به پیشخان انجام نشد. پیش از ارسال، نسخهٔ فعال و بالاترین کد بارگذاری‌شده را در پیشخان بررسی کن. |
| بررسی ساخت ۶۵۹ | [آزمون زمان‌بندی](../scripts/LaunchMotionTest.java) و [انتقال به لوگوی خانه](../scripts/launch_test.py) و [تم، گرما، فیلترها و متن](../scripts/graphite_test.py) |
| بررسی ساخت ۶۵۳ | [ساخت و چیدمان برنامه](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52437192174) و [بررسی کادرها و حباب متن](../scripts/lyrics_notice_test.py) با پاسخ ساختگی |

برای بازتولید ایراد یک نسخهٔ فعال، تگ همان نسخه را جدا بررسی کن. برای توسعهٔ معمول، اول اختلاف آن با شاخهٔ اصلی را ببین تا اصلاحات جدید دیگران از دست نرود. نمونهٔ زیر از ریشهٔ مخزن و با درخت کاری تمیز اجرا می‌شود. در دفعات بعد، تگ و نام شاخه را طبق کار جاری انتخاب کن.

</div>

```bash
git status --short --branch
git fetch origin --tags
git log --oneline v6.0.41-build674..origin/main
git diff --stat v6.0.41-build674 origin/main
git switch -c work/search-update origin/main
```

<div dir="rtl">

## پروژه چطور به اینجا رسید؟

ایدهٔ اولیه این بود که برای آماده‌کردن چند پوشهٔ موسیقی، از جمله آهنگ‌های مازندرانی، مداحی و پاپ تازه، لازم نباشد هر فایل را جداگانه پیدا و دانلود کنیم. بعداً گوش‌دادن، مدیریت کتابخانه و استفاده در ماشین هم به همین مسیر اضافه شدند. این جدول مسیر توسعه را نشان می‌دهد. نسخه‌های آزمایشی بین دو نقطه لزوماً ریلیز عمومی ندارند.

| دوره | تغییرات و دلیل آن‌ها |
| --- | --- |
| [پیش‌نمایش ۰.۱](https://github.com/MehdiEslami1221/NavaChin/commit/47e3137) تا [۱.۰](https://github.com/MehdiEslami1221/NavaChin/commit/a6f7b8e) | خواندن صفحهٔ سایت، استخراج لینک آهنگ، دسته‌بندی، جست‌وجو، اولویت آهنگ‌های تازه، صف دانلود پس‌زمینه و رابط فارسی و انگلیسی. |
| ۱.۱ تا [۱.۳](https://github.com/MehdiEslami1221/NavaChin/commit/6ee95d5) | کنترل فضای ذخیره‌سازی، پخش در پس‌زمینه، رفتار خروج، موسیقی گوشی، فیلتر خواننده، سابقهٔ شنیدن، فرمان صوتی، حالت ماشین، پخش تمام‌صفحه، هماهنگی نوار زمان و تایمر خواب. |
| [۴.۱](https://github.com/MehdiEslami1221/NavaChin/commit/adeaaae) تا ۴.۱.۴ | مینی‌پلیر جمع‌شونده، ارقام محلی، موج صوتی، کاور در اعلان، جست‌وجوی صوتی، بلوتوث و کنترل رسانه. برای فهرست‌های بزرگ، رندر محدود و به‌روزرسانی تدریجی اضافه شد. استخراج صدای AAC از MP4 مستقیم هم در همین دوره آمد. |
| ۴.۱.۵ تا [۴.۲.۱](https://github.com/MehdiEslami1221/NavaChin/commit/464fd00) | حفظ ترتیب تب‌ها، جابه‌جایی مینی‌پلیر و چسبیدن به لبه، تنظیمات تمام‌صفحه، توضیح مجوزها، پشتیبان تنظیمات، راهنمای صوتی ماشین، شروع متحرک، حذف جست‌وجوی اخیر و توقف و ادامهٔ گروهی دانلودها. |
| توسعه‌های میانی تا [۵.۱.۰](https://github.com/MehdiEslami1221/NavaChin/commit/01cd790) | ویجت‌ها، بازکردن فایل از برنامه‌های دیگر، جست‌وجوی فارسی و لاتین با تشخیص نام آهنگ و خواننده، بررسی صفحات آلبوم، چسباندن لینک، کتابخانهٔ تمام‌صفحه، فیلتر و مرتب‌سازی، مینی‌پلیر و افکت‌های وابسته به صدای واقعی در هر دو حالت پخش. |
| [۵.۲.۰](https://github.com/MehdiEslami1221/NavaChin/commit/90f3e88) تا [۵.۲.۲](https://github.com/MehdiEslami1221/NavaChin/commit/e405bd0) | منوهای سفارشی، راهنمای لمس طولانی، سطل زباله و انتخاب چندتایی، اصلاح تراز صف و خواننده‌ها، عنوان «بیشترین پخش»، فارسی روان‌تر و علامت واضح انتخاب در هر دو زبان. |
| [۵.۲.۳](https://github.com/MehdiEslami1221/NavaChin/commit/0dd0f5c) | امتیاز و نظر در بازار، اشتراک‌گذاری صفحهٔ برنامه، توضیح حریم خصوصی، خاموش بودن پیشنهاد خودکار لینک در نصب تازه، آماده‌سازی تصاویر، متن‌های دو زبانه، فایل‌های امضاشده و ریلیز. |
| [۶.۰.۳](releases/v6.0.3-build636.md) و [۶.۰.۴](releases/v6.0.4-build637.md) | پخش، ویجت، پشتیبان انتخابی، جست‌وجو و تنظیمات نمایش. |
| [۶.۰.۵](releases/v6.0.5-build638.md) و [۶.۰.۶](releases/v6.0.6-build639.md) | نمایه و پوشه‌های گوشی، ادامهٔ شنیدن، تم‌های مناسبتی و اصلاح مسیر بازگشت پلیر. |
| [۶.۰.۷](releases/v6.0.7-build640.md) | اصلاح رفتار پوشه‌ها، ویجت و زمان پخش و سازگاری حرکت با گرما. |
| [۶.۰.۸](releases/v6.0.8-build641.md) | جست‌وجوی چندمرحله‌ای، یادگیری روی گوشی، دریافت قواعد امضاشده، مشارکت اختیاری و انتقال دانش. |
| [۶.۰.۹](releases/v6.0.9-build642.md) | ساخت املای فینگلیش روی گوشی و بررسی شکل‌های گوناگون عنوان در جست‌وجوی متنی و صوتی. |
| [۶.۰.۱۰](releases/v6.0.10-build643.md) | تشخیص درخواست خواننده، عنوان و سبک، معادل‌های انگلیسی و املای رایج واژه‌های موسیقی. |
| [۶.۰.۱۱](releases/v6.0.11-build644.md) | پلیر، انتخاب تم، پیش‌نمایش ویجت، جداکننده‌ها و نمایش فشردهٔ جست‌وجوها و منابع. |
| [۶.۰.۱۲](releases/v6.0.12-build645.md) | [رادار جست‌وجوی زنده](SEARCH-RADAR.fa.md)، کارت جمع‌وجور، شمارش صفحات و نمایش وضعیت هر منبع. |

## برای هر تغییر از کجا شروع کنم؟

برنامه یک ماژول اندرویدی دارد. [MainActivity](../app/src/main/java/ir/mehdieslami/navachin/MainActivity.java) صفحهٔ محلی [index.html](../app/src/main/assets/index.html) را در WebView باز می‌کند. ترتیب اجرای اسکریپت‌ها `discovery.js`، `pulse.js`، `nova.js`، `finder.js`، `reader.js`، `knowledge.js`، `themes.js` و `backup.js` است. `app.js` پیش‌بارگیری می‌شود و پس از تلاش برای آماده‌سازی `Store5`، کد راه‌اندازی در `backup.js` آن را اجرا می‌کند. فهرست مجاز `shouldInterceptRequest` و سیاست محتوای صفحه را هم ببین. نام عملیات، ساختار JSON و مسیر برگشت نتیجه را در هر دو سمت پل `Nava` و در آزمون‌های ساختگی هم‌زمان بررسی کن.

مسیرها در این جدول نسبت به [app/src/main](../app/src/main) هستند. فایل‌های جاوا در [پوشهٔ اصلی کد اندروید](../app/src/main/java/ir/mehdieslami/navachin) قرار دارند.

| نشانه یا قابلیت | محل بررسی و آزمون مرتبط در [scripts](../scripts) |
| --- | --- |
| متن، رنگ، منو، حذف و راهنمای نگه‌داشتن | `assets/app.js` و `assets/style.css`. برای ترجمه از `L` و برای عدد از `num` استفاده کن. نام لاتین را در رابط فارسی و برعکس امتحان کن. `menu_test.py` و `bilingual_test.py` |
| آهنگ پیدا نمی‌شود | `begin`، `readPlan`، `Knowledge5.analyze/order`، `stages13`، `pageTracks`، `candidate`، بررسی فایل و `visible`. نبود نتیجه، در دسترس نبودن منبع و رد شدن لینک سه علت جدا هستند. `v5_search_test.py` و `v5_freshness_test.js` |
| عنوان فینگلیش پیدا نمی‌شود | ابتدا خروجی `Finglish.expand` و سپس رسیدن رشتهٔ دقیق به `plan13` و `Knowledge5.searchUrl` را در [آزمون فینگلیش](../scripts/finglish_test.py) بررسی کن. اگر درخواست درست است، `musicRank`، `Finglish.matches`، بررسی فایل و حذف موارد تکراری را دنبال کن. |
| دانش تازه نمی‌شود یا گزارشی به پنل نمی‌رسد | `knowledge.js` و `Bridge.knowledge`، سپس `KnowledgeSync`، `KnowledgePack`، `KnowledgeStore`، `KnowledgeJob`، `Feedback` و `SearchSignals`. رضایت‌ها، آخرین زمان موفقیت و رسید هر مسیر را جدا ببین. [عیب‌یابی V5](ANDROID-V5-641.fa.md)، `v5_native_test.py` و `v5_signals_test.py` |
| پشتیبان یا دادهٔ کاربر | `SettingsArchive` و `Store5` در `backup.js`، `Knowledge5.transfer` و `KnowledgeSync.transfer`، سپس تطبیق فایل‌ها در `reconcilePhone`. `offline_transfer_test.js`، `storage5_test.js` و `storage5_boot_test.js` |
| صفحهٔ آلبوم باز می‌شود ولی قطعه‌ها ناقص‌اند | `numberedAlbum`، `structuredMusic`، `crawl` و درخواست‌های `Nava.request` در Bridge. لینک نسبی، صفحهٔ واسط و چند کیفیت یک قطعه را با `album_https_test.py` بررسی کن. |
| پخش، تایمر، اعلان، کاور و بلوتوث | از `Nava.music` در app.js تا `Player.java` و `Artwork.java` را دنبال کن. وضعیت برگشتی در `mount` باید در پخش‌کننده، مینی‌پلیر و حالت ماشین یکسان باشد. `player500_test.py` |
| افکت با صدا هماهنگ نیست | `Player.audioId` ← `Meter.java` ← `audioFrame` ← `PulseMeter` در `assets/pulse.js`. نرخ نمونه‌برداری، FFT، سکوت و تغییر نشست را بررسی کن. اکولایزر صدا و جلوهٔ نمایشی دو مسیر متفاوت‌اند. `reactive_test.py` |
| دانلود نیمه‌کاره یا تکراری | `Transfers.java`، فایل موقت `.part`، انتشار در MediaStore زیر `Music/NavaChin/` و `AudioExport.java` برای MP4 سازگار. استخراج صدا می‌تواند به دریافت کل ویدئو نیاز داشته باشد. قطع شبکه، فضای کم و ادامه را روی دستگاه امتحان کن. |
| موسیقی گوشی، صف و پلی‌لیست | `startPhone`، `PhoneIndex.java`، `phonePage` و `filterPhone`، دسترسی URI و `phonePlay` در رابط، سپس `Player.java` و `PlayOrder.java`. `offline_ui_test.py` و `offline_transfer_test.js` |
| ویجت و باز شدن از بیرون | `Widgets.java`، `Exit.java`، `res/xml` و `AndroidManifest.xml`. باز کردن فایل، اشتراک لینک و راه‌اندازی دوباره نباید دو Activity یا دو پخش هم‌زمان بسازد. |
| بازار و کلیپ‌بورد | `rateBazaar` و `storeUrl` در MainActivity، نمایش تنظیمات و معرفی سازنده در app.js. `bazaar_test.py` و `clipboard_test.py` |

### مسیرهای مهم در کد فعلی

| تغییر موردنظر | نقطهٔ شروع و آزمون بازگشت اشکال |
| --- | --- |
| صفحهٔ آغازین | `MainActivity.onCreate`، `attachLaunch`، `LaunchMotion.advance`، `LaunchArt.onDraw` و `showHome`. در هر شروع تازه از آیکن، انیمیشن کامل حدود ۵ ثانیه طول می‌کشد. برای ورود به خانه، پایان ترسیم، `markHomeDrawn` و پایان بررسی اولیهٔ به‌روزرسانی را کنترل کن. شروع مجدد بعد از خروج کامل، بازگشت از پس‌زمینه، پخش فعال، ویجت، اعلان، فایل خارجی و کاهش حرکت را جداگانه بسنج. |
| ادامهٔ پخش و خروج | از `Player.java` و `continue600` به `resumeHint`، `resumeCandidate` و `continue600` در app.js برو. شروع مجدد فقط با اقدام کاربر باشد. فایل ناموجود، حالت خصوصی، اینترنت قطع، پخش جاری و برگشت بعد از «ادامه در پس‌زمینه» را امتحان کن. پنجرهٔ خروج نباید برگردد. |
| رفتار ردیف آهنگ | `markRow16`، `refreshRows16` و `songMenu16` در app.js. لمس کوتاه، نگه‌داشتن، لغو هنگام اسکرول، انتخاب چندتایی و دکمهٔ مستقل دانلود را در جست‌وجو، کتابخانه، پرپخش‌ها و صف بررسی کن. بستن انتخاب پلی‌لیست باید صفحهٔ زیرین را حفظ کند. |
| منبع و جست‌وجو | `discovery.js` برای پردازش صفحه، `finder.js` برای تکمیل اطلاعات، `reader.js` برای مدیریت منابع و `nova.js` برای فیلترها. خطای عادی شبکه را با محدودیت دسترسی منبع یکی نکن. |
| متن، صف و ماشین | `TimedText.java` و `reader.js` برای متن و زمان‌بندی، `PlayOrder.java` برای ترتیب و تکرار، `CarLibrary.java` برای مرور رسانه. پرش در متن، آهنگ بدون متن، پایان صف، بازهٔ A–B و فرمان‌های بلوتوث را جدا آزمایش کن. |
| حرکت و باتری | `conserve`، `refreshPower6` و `waveLoop` را همراه CSS بررسی کن. حالت اقتصادی بار پردازش را کم می‌کند. خاموش کردن همهٔ انیمیشن‌ها در حالت اقتصادی را برنگردان. «کاهش حرکت» کاربر و سیستم، سکوت و نداشتن مجوز را جداگانه تست کن. |

## چه چیزهایی ممکن است اطلاعات نسخهٔ قبلی را از دسترس خارج کنند؟

- تغییر `applicationId` برنامهٔ جداگانه می‌سازد. تغییر نام بستهٔ جاوا، Activityها، سرویس‌ها یا گیرنده‌های ویجت را بدون بررسی وابستگی‌ها انجام نده.
- مبدأ محلی `https://navachin.invalid/` و DOM Storage برای خواندن اطلاعات قبلی مهم‌اند. با تغییر مبدأ، کتابخانه ممکن است خالی به نظر برسد. صفحهٔ دریافتی سایت‌ها را در WebView متصل به Bridge اجرا نکن. عنوان و نام خواننده را قبل از نمایش ایمن کن.
- `Store5` در [backup.js](../app/src/main/assets/backup.js) دو تصویر SQLite به نام‌های `profile` و `music` را در مخزن `files` از IndexedDB به نام `NavaChinMusic5` نگه می‌دارد. `localStorage` هنوز تنظیمات سبک و کد سازگاری داده‌های قدیمی را دارد. کلیدهای مدیریت‌شده را پیش از ثبت و بازخوانی موفق حذف نکن. تغییر `key` آهنگ ممکن است رابطهٔ آن با مورد علاقه‌ها و فهرست‌ها را قطع کند.
- `sourceLearning5` در `profile`، اطلاعات عمومی در `search-public-v5.db` و نمایهٔ محلی آهنگ‌های گوشی در `deviceMusic.db` جدا هستند. در زمان خطا ابتدا وضعیت دسترسی، مهاجرت و اعتبار زنجیره را بررسی کن. برای بازگرداندن یک الگو نسخهٔ کل دانش را پایین نیاور.
- `nova6.options`، `nova6.cues`، `design15` و `fxPrefs` به گزینه‌های کاربر، نشان‌ها و ظاهر مربوط‌اند. نشان دستی آهنگ را با پیشنهاد موقت ادامهٔ پخش اشتباه نگیر.
- هنگام شروع، `MainActivity.onCreate` برای `limits6` نشانگر `lite604` دارد. تغییر نام یا حذف آن می‌تواند پاک‌سازی اولیه را دوباره اجرا کند. مسیرهای `journal6`، `plays` و `continue600` را با روشن و خاموش کردن حالت خصوصی بررسی کن.
- سمت اندروید نام‌های `pickedAudio`، `plays`، `transfers`، `audio`، `widgetDisplay` و `access` را در SharedPreferences بررسی کن. قطع دسترسی به یک فایل دلیل کافی برای حذف رکورد کاربر نیست.
- قالب جاری `NavaChin/2` است. ورودی‌های سازگار `NavaChin/1` هم خوانده می‌شوند. `parts.knowledge` یادگیری و زنجیرهٔ امضاشده و `plan` سایت‌های شخصی و اولویت‌ها را دارد. پلی‌لیست، علاقه‌مندی، نشان، کتابخانه و تاریخچه انتخابی‌اند. فایل رمزگذاری نشده و سقف آن ۱۲ مگابایت دودویی است. فایل موسیقی، مجوز دسترسی، رضایت گزارش، کلیدهای گزارش و صف‌های گزارش منتقل نمی‌شوند. `allowBackup=false` در [مانیفست](../app/src/main/AndroidManifest.xml) حفظ شده است.
- در بازیابی، اعتبارسنجی عمومی، ثبت تنظیمات و ثبت دانش بومی را جدا بررسی کن. ممکن است ثبت آخر با وجود موفقیت تنظیمات شکست بخورد. [جزئیات انتخاب و بازیابی](AI-HANDOFF.fa.md) را ببین. برای رفع اشکال ارتقا داده را پاک نکن.
- اگر قالب داده تغییر می‌کند، با یک نمونهٔ ساختگی از قالب قدیم شروع کن. نسخهٔ قبلی را بخوان، در کلید موقت تبدیل کن، تعداد و وابستگی‌ها را تطبیق بده و فقط بعد از موفقیت نشانگر نسخه را تغییر بده. قطع عملیات، اجرای دوباره، کمبود فضا و دادهٔ ناقص را تست کن. این الگوی پیشنهادی برای تغییر بعدی است.

## ساخت و آزمون در محیط جداگانه

دستورهای بازتولید ۶۴۵، هش فونت، وابستگی‌های آزمون Java و اجرای آزمون‌های Node و Chromium روی دارایی‌های APK در [راهنمای تحویل](AI-HANDOFF.fa.md) آمده‌اند. [تنظیمات Gradle](../app/build.gradle) و [گردش‌کار اندروید](../.github/workflows/android.yml) را با همان نسخه مقایسه کن. برای دستورهای زیر SDK 35، `ANDROID_HOME`، Gradle 8.9 و JDK سازگار لازم است. بررسی‌های متنی و پیوندها به ساخت APK احتیاج ندارند.

</div>

```bash
java -version
gradle --version
gradle :app:assembleDebug
```

<div dir="rtl">

مسیر خروجی `app/build/outputs/apk/debug/app-debug.apk` است. debug معمولی پسوند `.v5preview` دارد. `-Pv5Field`، `-Pv5Phase2` و `-PfinglishPreview` به‌ترتیب `.v5field`، `.v5phase2` و `.finglish` می‌سازند. گزینهٔ `-PmusicIntentPreview` پسوند `.searchpreview` می‌سازد. شناسه و کلید debug برای ارتقای نصب اصلی مناسب نیستند. فایل ریشهٔ مخزن متعلق به انتشار قبلی می‌ماند تا انتشار تازه صریحاً درخواست شود.

برای تغییر در جست‌وجو از آزمون‌های ساختگی [مرورگر](../scripts/v5_search_test.py)، [گزارش](../scripts/v5_signals_test.py) و [Java](../scripts/v5_native_test.py) استفاده کن. فایل نصب یا پوشهٔ دارایی تحت آزمون را مشخص کن. موفقیت آزمون مرورگر به معنی آزمون روی دستگاه نیست. [smoke.sh](../scripts/smoke.sh) فایل ریشه را نصب می‌کند و در یک مسیر برنامه را حذف می‌کند. روی گوشی حاوی دادهٔ کاربر آن را اجرا نکن.

### سناریوی ارتقا از نسخهٔ فعال

این چک‌لیست برای مالک است. نصب ارتقایی ۶۴۴ به ۶۴۵ و تست دستگاه در تحویل ۶۴۵ اجرا نشدند. آزمون روی دستگاه و شبیه‌ساز را طبق درخواست جاری مالک برنامه‌ریزی کن.

۱. روی دستگاه تست، نسخهٔ امضاشدهٔ فعال را از منبع معتبر نصب کن. یک پلی‌لیست با دو آهنگ، یک مورد محبوب، یک منبع، سابقهٔ پخش، ویجت، دانلود کامل و یک دانلود متوقف بساز. زبان، پوشه، کیفیت، تعداد موارد و وضعیت مجوزها را ثبت کن.

۲. فایل جدید را بعد از بررسی امضا با دستور زیر روی همان نصب قرار بده. اگر خطای امضا یا پایین‌تر بودن کد نسخه دیدی، متوقف شو. سراغ پاک‌کردن داده یا حذف نسخهٔ قبلی نرو.

</div>

```bash
adb shell dumpsys package ir.mehdieslami.navachin | grep -E 'versionCode=|versionName='
adb install -r dist/NavaChin.apk
adb shell dumpsys package ir.mehdieslami.navachin | grep -E 'versionCode=|versionName='
```

<div dir="rtl">

۳. قبل و بعد از بستن کامل برنامه، همان داده‌ها را مقایسه کن. پخش فایل محلی، ادامهٔ دانلود و دسترسی ویجت را امتحان کن. یک نصب تازه هم روی دستگاه دیگری انجام بده.

۴. برای هر انتشار، نتیجهٔ موارد زیر را با نسخهٔ اندروید و مدل دستگاه ثبت کن. مورد اجرانشده را موفق گزارش نکن.

- [ ] فارسی و انگلیسی، تم روشن و تیره، صفحهٔ کوچک، جهت درست URL، عددها، تراز متن‌های ترکیبی و راهنمای لمس طولانی. ورودی‌ها باید امکان ویرایش و چسباندن داشته باشند.
- [ ] حذف تکی و گروهی روی فهرست فیلترشده، انصراف و شمارش موارد. حذف از صف یا نتایج نباید فایل اصلی گوشی را پاک کند.
- [ ] جست‌وجوی متنی و صوتی با «بوی گندم از داریوش»، «نوازش تتلو» و «نقاب از سیاوش قمیشی». برای نمونهٔ آلبوم چندقطعه‌ای «جنگل آسفالت» را بررسی کن. نتایج سایت‌ها متغیرند. آزمون پایدار را با دادهٔ ساختگی و فایل مجاز انجام بده.
- [ ] پس از همگام‌سازی دستی، زمان موفقیت را با نسخهٔ دانش مقایسه کن. در صورت نبود تغییر، شمارهٔ دانش می‌تواند ثابت بماند. برای آزمایش نیازی به روشن کردن مشارکت نیست.
- [ ] در پشتیبان‌گیری انتخابی، دانش، اولویت سایت‌ها و پلی‌لیست را جدا انتخاب کن. بازیابی را با دادهٔ آزمایشی و فایل مورد اعتماد انجام بده. فایل صوتی را جداگانه منتقل کن.
- [ ] پخش آنلاین و آفلاین، توقف و جابه‌جایی زمان، جمع شدن مینی‌پلیر، اعلان، کلیدهای بلوتوث، تایمر و حالت ماشین در حالت توقف خودرو.
- [ ] سکوت، اوج موسیقی، تعویض آهنگ و رد مجوز صدا. در نبود دادهٔ واقعی، انیمیشن تزئینی را به‌عنوان تحلیل واقعی معرفی نکن.
- [ ] دانلود روی وای‌فای، قطع و وصل شبکه، توقف گروهی، کمبود فضا و عدم ایجاد فایل تکراری.
- [ ] ارتقا روی اندروید ۱۰ و یک نسخهٔ جدیدتر، رد مجوزها، اجرای مجدد، بازکردن فایل از برنامه‌ای دیگر و کار با کتابخانهٔ بزرگ.

## ساخت نسخهٔ امضاشده

**فقط برای انتشار با اجازهٔ مالک.** در [app/build.gradle](../app/build.gradle) مقدار `versionCode` را از بیشترین کد استفاده‌شده در همهٔ کانال‌ها بالاتر ببر. عدد ۶۲۳ قبلاً استفاده شده است. `versionName` را با متن‌های نمایش نسخه در app.js، یادداشت انتشار و تگ هماهنگ کن. هنگام رفع ایراد ساده نیازی به تغییر SDK یا کتابخانه‌های نامرتبط نیست. الزام فعلی بازار را پیش از ارسال از پیشخان بررسی کن.

برای ساخت ۶.۰.۲۴، نسخهٔ مجاز `IRANSansX-Regular.ttf` را در فضای ساخت طبق [روش کنترل هش فونت](AI-HANDOFF.fa.md) آماده کن. LaunchArt و themes.css آن را با همین نام می‌خوانند. فونت مستقل را به گیت اضافه نکن. ساخت عمومی بدون آن به فونت سیستمی برمی‌گردد.

برای بازسازی ۶.۰.۱ توجه کن که در آماده‌سازی بستهٔ خصوصی، زمان اسپلش و شرط نشست صوتی مستقیماً در DEX هم اعمال شده‌اند. نسخهٔ کنونی جاوا منطق مربوط را دارد. خروجی امضاشدهٔ ریشه را به‌عنوان ورودی ساخت بعدی تغییر نده. نسخهٔ بعدی را از سورس بساز و رفتار هر دو مسیر ورود را روی همان خروجی بررسی کن.

بستهٔ ۵.۲.۳ با ابزارهای خط فرمان Android شامل aapt2، ECJ، d8، zipalign و apksigner ساخته شد. مسیر زیر برای ساخت بعدی با Gradle پیشنهاد می‌شود. از یک پوشهٔ خروجی خالی استفاده کن. اگر ساخت قبلاً امضاشده است، قبل از هر اقدامی گواهی را بررسی کن. فایل امضاشده را دوباره فشرده یا دست‌کاری نکن.

</div>

```bash
# Bash, Android SDK Build Tools 35.0.0. Set KEYSTORE to a private path outside Git.
(
  set -euo pipefail
  : "${KEYSTORE:?Set KEYSTORE to the original private keystore path}"
  tools="$ANDROID_HOME/build-tools/35.0.0"
  gradle :app:assembleRelease
  mkdir dist
  "$tools/zipalign" -f 4 app/build/outputs/apk/release/app-release-unsigned.apk dist/aligned.apk
  "$tools/apksigner" sign --ks "$KEYSTORE" --ks-key-alias navachin --out dist/NavaChin.apk dist/aligned.apk
  "$tools/apksigner" verify --verbose --print-certs dist/NavaChin.apk
  "$tools/aapt" dump badging dist/NavaChin.apk | sed -n '1p'
)
```

<div dir="rtl">

اثر انگشت SHA-256 گواهی امضاکننده باید با [گواهی پروژه](../signing/README.md) مطابقت داشته باشد. مقدار تأییدشده برای ۶.۰.۱۲ در زیر آمده است.

</div>

```text
2d659a8de7dcb7e99918e3c9fe4858ef91bda0827806a536796104031d60c296
```

<div dir="rtl">

این مقدار برای تشخیص امضاکننده است. هش خود APK با هر ساخت ممکن است تغییر کند. برای دریافت رمز از ورودی تعاملی استفاده کن. فایل خصوصی، رمز، پشتیبان کلید، فایل‌های فونت دارای مجوز و گزارش‌های حاوی اطلاعات کاربران نباید وارد مخزن، پیوست ریلیز یا پیام دستیار شوند. در صورت نبود کلید اصلی، خروجی عمومی جدید نساز.

## انتشار در گیت‌هاب

بعد از تأیید امضا، شناسه و نسخه و ثبت وضعیت آزمون ارتقا، ZIP را فقط از APK نهایی بساز. مقدار `TAG` تگ مورد تأیید همان انتشار است. برای مثال، در ۶۴۵ مقدار `v6.0.12-build645` فایل داخلی `NavaChin-6.0.12-build645.apk` را تعیین می‌کند. آرشیو هر بار باید تازه ساخته شود.

</div>

```bash
(
  set -euo pipefail
  cd dist
  test ! -e NavaChin.zip
  : "${TAG:?Set TAG for the approved release}"
  entry="NavaChin-${TAG#v}.apk"
  test ! -e "$entry"
  cp NavaChin.apk "$entry"
  zip -q NavaChin.zip "$entry"
  test "$(unzip -Z1 NavaChin.zip)" = "$entry"
  unzip -p NavaChin.zip "$entry" | cmp - NavaChin.apk
  sha256sum NavaChin.apk NavaChin.zip > SHA256SUMS
  sha256sum -c SHA256SUMS
)
```

<div dir="rtl">

۱. تغییرات سورس را بازبینی کن. سه فایل `NavaChin.apk`، `NavaChin.zip` و `SHA256SUMS` را پس از تأیید مالک در ریشهٔ مخزن به‌روز کن. README هم صفحهٔ بازار و هم آخرین APK رسمی GitHub را معرفی می‌کند. شمارهٔ نسخه و تاریخچهٔ تغییرات را در یادداشت انتشار و این راهنما ثبت کن. از `git add .` استفاده نکن. با `git diff --cached --stat` فهرست دقیق فایل‌ها را ببین.

۲. در [android.yml](../.github/workflows/android.yml) انتشار ۶.۰.۱۲ فقط برای push روی `main` با `github.event.before` برابر `f6b2ffeb0915b61a096cc1aae46de2e9b3754a7e` مجاز است. این شناسه سر قبلی شاخه است و ممکن است والد مستقیم کامیت نهایی نباشد. شناسهٔ درخت `app` و فایل `settings.gradle`، هش‌ها، گواهی، تراز، شناسه، نسخه، فایل داخلی ZIP، تگ و دانلودهای نهایی کنترل می‌شوند. این شرط مخصوص یک انتشار است. اجرای دستی این گردش‌کار انتشار نمی‌سازد. برای انتشار بعدی تمام مقدارهای وابسته به نسخه، یادداشت، تگ، نقش آزمون‌ها و شرط روی شاخه را بازبینی کن.

۳. برای نسخهٔ بعدی یک روش انتشار انتخاب کن. روش ساده‌تر پس از تأیید تست‌ها، ساخت Release از کامیت نهایی با GitHub CLI است. اگر همان روش Actions را ادامه می‌دهی، شرط کامیت قبلی، دو هش، متن، تگ و بررسی نهایی را یکجا بازبینی کن. دسترسی نوشتن را به مرحلهٔ انتشار محدود کن. این دو مسیر را هم‌زمان اجرا نکن.

</div>

```bash
# Only after approval, from the repository root with GitHub CLI authenticated.
# Set TAG to a new version, COMMIT to its full reviewed SHA and NOTES to a release notes file.
(
  set -euo pipefail
  : "${TAG:?}" "${COMMIT:?}" "${NOTES:?}"
  git fetch origin --tags
  test "$(git rev-parse HEAD)" = "$COMMIT"
  test "$(git rev-parse origin/main)" = "$COMMIT"
  test -z "$(git status --porcelain -- NavaChin.apk NavaChin.zip SHA256SUMS)"
  if git show-ref --verify --quiet "refs/tags/$TAG"; then exit 1; fi
  sha256sum -c SHA256SUMS
  gh release create "$TAG" NavaChin.apk NavaChin.zip SHA256SUMS --target "$COMMIT" --title "NavaChin $TAG" --notes-file "$NOTES"
  gh release view "$TAG" --json url,isDraft,isPrerelease,assets
  verify_dir=$(mktemp -d)
  gh release download "$TAG" --dir "$verify_dir"
  cmp SHA256SUMS "$verify_dir/SHA256SUMS"
  (cd "$verify_dir" && sha256sum -c SHA256SUMS)
)
```

<div dir="rtl">

۴. تگ منتشرشده را جابه‌جا نکن و فایل‌های ریلیز قبلی را بازنویسی نکن. از لینک نسخه‌دار برای ثبت سوابق استفاده کن. نمونهٔ مبنا [APK نسخهٔ ۶.۰.۱۲](https://github.com/MehdiEslami1221/NavaChin/releases/download/v6.0.12-build645/NavaChin.apk) و [هش‌های همان نسخه](https://github.com/MehdiEslami1221/NavaChin/releases/download/v6.0.12-build645/SHA256SUMS) است.

## تحویل به کافه‌بازار

ارسال در پیشخان با مالک است. انتشار گیت‌هاب به‌صورت خودکار برنامه را به بازار نمی‌فرستد.

- از صفحهٔ همان برنامه در پیشخان، نسخهٔ فعال، بسته‌های در حال بررسی و بالاترین کد بارگذاری‌شده را ثبت کن. فایل امضاشدهٔ تأییدشده را با نام بسته، نام نمایشی و آیکون داخل آن تطبیق بده.
- [متن‌های فارسی و انگلیسی، آیکون ۵۱۲ و تصاویر](bazaar/README.md) را با رابط فعلی مقایسه کن. تصاویر را جداگانه بارگذاری کن. قابلیت‌های منتشرنشده، تضمین یافتن تمام آهنگ‌ها و مشوق امتیازدهی را به متن اضافه نکن. مجوز استفاده از محتوا و شرایط جاری بازار را پیش از ارسال بررسی کن.
- از تنظیمات و معرفی سازنده به «امتیاز و نظر در بازار» برو. با نصب بازار، بدون آن و در نبود مرورگر تست کن. مسیر فعلی ابتدا ثبت نظر، سپس صفحهٔ جزئیات و در نهایت [نشانی وب](https://cafebazaar.ir/app/ir.mehdieslami.navachin) را امتحان می‌کند. برای آزمون نیازی به ثبت نظر نیست.
- برای بررسی‌کننده توضیح بده که ورود به حساب لازم نیست. `RECORD_AUDIO` برای Visualizer متصل به نشست پخش خود برنامه استفاده می‌شود. برای دیدن آن «هماهنگی جلوه‌ها با موسیقی» را روشن و آهنگی پخش کند. تشخیص گفتار پس از لمس کاربر با سرویس گوشی انجام می‌شود و ممکن است آنلاین باشد. جست‌وجوی آنلاین هم عبارت را برای منابع بیرونی می‌فرستد.
- پس از ارسال، وضعیت «ارسال شد»، «در بررسی»، «رد شد» یا «منتشر شد» را با تاریخ و کد نسخه ثبت کن. فقط پس از تأیید و بررسی صفحهٔ عمومی، وضعیت را منتشرشده اعلام کن. شناسه‌های خصوصی پیشخان و ایمیل‌ها را منتشر نکن.

## اگر نسخهٔ تازه ایراد داشت

توزیع بعدی را متوقف کن و ابتدا نسخهٔ خراب، دستگاه، مسیر بازتولید و تأثیر بر داده را ثبت کن. در صورت امکان از امکانات پیشخان برای توقف انتشار استفاده کن. اصلاح را روی شاخهٔ تازه انجام بده. بازگرداندن کد قبلی در گیت، دادهٔ مهاجرت‌کردهٔ کاربر را برنمی‌گرداند. برای کاربران ارتقایافته، نسخهٔ اصلاحی با کد بالاتر و همان امضا بساز. ارتقا به آن را هم از نسخهٔ سالم و هم از نسخهٔ مشکل‌دار تست کن. اگر تغییر قالب داده برگشت‌پذیر نیست، اول خواندن هر دو قالب را پیاده کن.

## متن آماده برای دستیار بعدی

متن قابل کپی در انتهای [راهنمای تحویل](AI-HANDOFF.fa.md) قرار دارد. درخواست جدید را در خط آخر آن بنویس. اگر مربوط به خطای یک نسخه است، شمارهٔ برنامه، شمارهٔ دانش، مراحل تکرار، نتیجهٔ فعلی و نتیجهٔ مورد انتظار را جدا بنویس. فایل خصوصی یا رمز را در گزارش نگذار.

### سوابق انتشار

| نسخه و کد | کامیت و تغییرات | تغییر داده و آزمون ارتقا | خروجی گیت‌هاب | وضعیت بازار |
| --- | --- | --- | --- | --- |
| ۶.۰.۲۶ / ۶۵۹ | [v6.0.26-build659](releases/v6.0.26-build659.md) · [کامیت](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.26-build659) · ادامهٔ صفحه، گرما و گرافیت | دو ترجیح محلی جدید، حفظ پایگاه و تم انتخابی. ارتقا روی دستگاه اجرا نشد. | APK امضاشده، ZIP و [هش‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.26-build659/SHA256SUMS) | ارسال نشده |
| ۶.۰.۲۵ / ۶۵۸ | [v6.0.25-build658](releases/v6.0.25-build658.md) · نمایش کامل صفحهٔ شروع | بازگشت به برنامه و کنترل گرما، با حفظ داده‌ها. ارتقا روی دستگاه اجرا نشد. | APK امضاشده، ZIP و [هش‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.25-build658/SHA256SUMS) | ارسال نشده |
| ۶.۰.۲۴ / ۶۵۷ | [v6.0.24-build657](releases/v6.0.24-build657.md) · نمایش کامل صفحهٔ شروع | حذف وابستگی به سابقهٔ اجرا، با حفظ داده‌ها. ارتقا روی دستگاه اجرا نشد. | APK امضاشده، ZIP و [هش‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.24-build657/SHA256SUMS) | ارسال نشده |
| ۶.۰.۲۳ / ۶۵۶ | [v6.0.23-build656](releases/v6.0.23-build656.md) · ورود متحرک | ثبت محلی نمایش نخست و ترجیحات ورود. ارتقا روی دستگاه اجرا نشد. | APK امضاشده، ZIP و [هش‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.23-build656/SHA256SUMS) | ارسال نشده |
| ۶.۰.۲۰ / ۶۵۳ | [v6.0.20-build653](releases/v6.0.20-build653.md) · کادرهای متن آهنگ | ساختار داده‌ها ثابت است. ارتقا روی دستگاه اجرا نشد. | APK امضاشده، ZIP و [هش‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.20-build653/SHA256SUMS) | ارسال نشده |
| ۶.۰.۱۹ / ۶۵۲ | [v6.0.19-build652](releases/v6.0.19-build652.md) · سربرگ و حباب متن | قالب داده‌ها حفظ شد. ارتقا روی دستگاه اجرا نشد. | APK امضاشده، ZIP و [هش‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.19-build652/SHA256SUMS) | ارسال نشده |
| ۶.۰.۱۸ / ۶۵۱ | [v6.0.18-build651](releases/v6.0.18-build651.md) · متن آهنگ | خواندن حافظهٔ قبلی حفظ شده. ارتقا روی دستگاه اجرا نشد. | APK امضاشده، ZIP و [هش‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.18-build651/SHA256SUMS) | ارسال نشده |
| ۶.۰.۱۲ / ۶۴۵ | [v6.0.12-build645](releases/v6.0.12-build645.md) · رادار جست‌وجو | قالب داده و مجوزها ثابت‌اند. آزمون ارتقا روی دستگاه اجرا نشد. | APK امضاشده، ZIP و [هش‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.12-build645/SHA256SUMS) | متن آماده شد. ارسال انجام نشد. |
| ۶.۰.۱۱ / ۶۴۴ | [v6.0.11-build644](releases/v6.0.11-build644.md) · رابط و فهرست‌ها | قالب داده و مجوزها ثابت‌اند. آزمون ارتقا روی دستگاه اجرا نشد. | APK امضاشده، ZIP و [آزمون‌ها](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52266895308) | متن آماده شد. ارسال انجام نشد. |
| ۶.۰.۱۰ / ۶۴۳ | [v6.0.10-build643](releases/v6.0.10-build643.md) · جست‌وجوی فارسی و انگلیسی | شناسه، گواهی و داده‌ها حفظ شده‌اند. ارتقا روی دستگاه آزمایش نشده است. | APK امضاشده، ZIP و [تطبیق دانلودها](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52225207814) | متن آماده شد. ارسال انجام نشد. |
| ۶.۰.۹ / ۶۴۲ | [v6.0.9-build642](releases/v6.0.9-build642.md) · جست‌وجوی فینگلیش روی گوشی | بدون تغییر قالب داده و مجوزها، ارتقا روی دستگاه اجرا نشد. | APK امضاشده و ZIP، ۱۶ مجموعهٔ آزمون میزبان و [تطبیق دانلودها](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52170324489) | متن آماده شد. ارسال انجام نشد. |
| ۶.۰.۸ / ۶۴۱ | [v6.0.8-build641](releases/v6.0.8-build641.md) · `0b752e2` · دانش V5، یادگیری محلی و گزارش‌های اختیاری | پایگاه جدا و پشتیبان انتخابی، آزمون ارتقای واقعی اجرا نشد. | APK امضاشده و ZIP، تطبیق دانلودها | متن آماده شد. ارسال انجام نشد. |
| ۶.۰.۷ / ۶۴۰ | [v6.0.7-build640](releases/v6.0.7-build640.md) · پوشه‌ها، حرکت، زمان پخش، ویجت‌ها و کنترل گرما | ساختار داده ثابت ماند. آزمون ارتقای نهایی انجام نشد. | APK امضاشده، ZIP و تطبیق هش دانلودها | متن آماده شد. ارسال انجام نشد. |
| ۶.۰.۶ / ۶۳۹ | [v6.0.6-build639](releases/v6.0.6-build639.md) | بازگشت پلیر، لمس سه‌ثانیه‌ای کاور، یکسان‌سازی هدر و فهرست‌ها | APK و ZIP | وضعیت پیشخان بررسی نشده |
| ۶.۰.۵ / ۶۳۸ | [v6.0.5-build638](releases/v6.0.5-build638.md) | موسیقی گوشی، ادامهٔ شنیدن، پلی‌لیست هوشمند، تم‌های محرم و رمضان | APK و ZIP | وضعیت پیشخان بررسی نشده |
| ۶.۰.۴ / ۶۳۷ | [v6.0.4-build637](releases/v6.0.4-build637.md) | جست‌وجو، پشتیبان، ویبره و تنظیمات نمایش | APK و ZIP | ارسال بازار با مالک |
| ۶.۰.۳ / ۶۳۶ | [v6.0.3-build636](releases/v6.0.3-build636.md) | پخش‌کننده، اعلان، ویجت و پشتیبان انتخابی | APK و ZIP | ارسال بازار با مالک |
| ۶.۰.۲ / ۶۳۵ | [v6.0.2-build635](releases/v6.0.2-build635.md) | اندازهٔ آیکن‌ها و دامنهٔ منبع در فهرست‌ها | APK و ZIP | آمادهٔ بارگذاری |
| ۶.۰.۲ / ۶۳۴ | [v6.0.2-build634](releases/v6.0.2-build634.md) | پلیر، واکنش کاور و منبع آهنگ | APK و ZIP | آمادهٔ بارگذاری |
| ۶.۰.۲ / ۶۳۳ | [v6.0.2-build633](releases/v6.0.2-build633.md) | متن زمان‌دار و هدر | APK و ZIP | آمادهٔ بارگذاری |
| ۶.۰.۲ / ۶۳۲ | [v6.0.2-build632](releases/v6.0.2-build632.md) | اسکرول پلی‌لیست، دکمه‌ها و لوگوی هدر | APK و ZIP | آمادهٔ بارگذاری |
| ۶.۰.۲ / ۶۳۱ | [v6.0.2-build631](releases/v6.0.2-build631.md) | هماهنگی کاور با صدا، بهبود شروع و رنگ اعلان | APK و ZIP | آمادهٔ بارگذاری |
| ۶.۰.۲ / ۶۳۰ | [v6.0.2-build630](releases/v6.0.2-build630.md) | تغییر ظاهری، بدون تغییر داده | APK و ZIP | آمادهٔ بارگذاری |
| ۶.۰.۳ / ۶۲۹ | [v6.0.3](releases/v6.0.3.md) | کلید اختیاری hideCover، حفظ شمارهٔ پس‌زمینه‌های قبلی | APK و ZIP | آمادهٔ بارگذاری |
| ۶.۰.۲ / ۶۲۸ | [v6.0.2](releases/v6.0.2.md) | کلیدهای جدید تم و پس‌زمینه، آزمون ارتقا در گردش‌کار اندروید | APK و ZIP امضاشده با هش‌های ثابت | آمادهٔ بارگذاری |
| ۶.۰.۱ / ۶۲۳ | `417c165`، [شرح امکانات](releases/v6.0.1.md) | ادامهٔ پخش و حریم خصوصی، نصب ارتقایی هنوز تأیید نشده | ریلیز و ساخت موفق، آزمون دستگاه لغو شد | تأیید نشده |
| ۵.۲.۳ / ۵۲۳ | `72ef1eb`، اتصال به بازار | تست ارتقای واقعی مستند نشده | ریلیز عمومی، ساخت موفق، دستگاه لغوشده | نیازمند تأیید مالک از پیشخان |

## یادداشت‌های تاریخی ساخت‌های ۶۳۶ تا ۶۳۸

شمارهٔ پیش‌نمایش‌ها در این بخش به دورهٔ ۶.۰.۳ مربوط است. گزارش‌های آزمایشی بعدی با شمارهٔ مشابه، مبنا و خروجی جدا دارند.

### بازبینی Preview 5، بدون تغییر نسخهٔ اصلی

- پنجرهٔ ابزارهای پخش در app.js مبدأ و حالت پلیر را تا پایان مسیر تو‌در‌تو نگه می‌دارد. دکمهٔ بستن و Back همان پنجره را بازسازی می‌کنند. افزودن به پلی‌لیست همچنان از accessDialog استفاده می‌کند. خروج به خانه، تغییر تب و توقف باید مبدأ را پاک کنند.
- قاب پلیر در themes.css و style.css ثابت است. تصویر محو پس‌زمینه نباید با inset منفی محدودهٔ اسکرول بسازد. افکت دور کاور ماشین مستقل از دو نمودار کناری حذف‌شده است. حرکت دستگیره و لوگوی سربرگ در حالت کم‌مصرف و کاهش حرکت غیرفعال است.
- مینی‌پلیر از ورودی زمان مشترک بدون canvas استفاده می‌کند. ویجت Deck در Widgets.java و widget_deck.xml با همان بازهٔ به‌روزرسانی قبلی و همان نواحی لمس، رنگ‌های playerPalette و موقعیت واقعی را می‌گیرد. MainActivity هنگام تغییر پالت ویجت را تازه می‌کند. اعلان از مسیر موجود Themes.syncNotice، Player، Exit و MediaSession استفاده می‌کند. ظاهر نهایی نوار سیستم در اختیار اندروید است.
- آزمون normal_player_test.py با NAVA_ASSETS روی assets استخراج‌شده از APK هم قابل اجراست. مسیر صف به تایمر، بستن پلی‌لیست، بازگشت در هر دو حالت، ثبات قاب با کاور و فصل پاییز و حذف نمودارهای جانبی را بررسی کنید. رنگ و لمس ویجت، اعلان و TalkBack روی دستگاه واقعی نیاز به بررسی دارند.

### Preview 6 — پشتیبان انتخابی و جزئیات پلیر

- فایل backup.js در فهرست مجاز MainActivity و در index.html پیش از app.js بارگذاری می‌شود. فایل JSON نسخهٔ NavaChin/2 شامل parts با ۱۷ بخش مستقل است. خواندن NavaChin/1 ادامه دارد. هنگام افزودن یک گزینه، snapshot و entries و برچسب دو زبانه و آزمون رفت‌وبرگشت را با هم به‌روز کنید.
- فقط گزینه‌های ذخیره‌شده صادر می‌شوند. بخش‌های انتخاب‌نشده در زمان بازیابی نوشته نمی‌شوند. لینک‌ها بدون query و fragment صادر می‌شوند. ظرفیت ۳۰ لینک و ۲۰ دامنهٔ سفارشی کنترل می‌شود. سایت‌های سفارشی فعلی که در پشتیبان حذف نشده‌اند حفظ می‌شوند. فهرست‌ها بر اساس نام و شناسه، علاقه‌مندی‌ها و فهرست آنلاین ادغام می‌شوند. فایل موسیقی، مجوز، کش متن، آمار شنیدن، صف و دانلود منتقل نمی‌شوند. دسترسی فایل محلی وابسته به دستگاه است. لینک‌های موقت ممکن است پس از انتقال معتبر نباشند.
- فایل پشتیبان رمزگذاری ندارد. عکس فعال شخصی و گروه‌های خصوصی را آگاهانه انتخاب کنید. سقف فایل ۱۲ MiB است. تصویر شخصی در لایهٔ اندروید بررسی و در کش آماده می‌شود و تنها با تأیید کاربر به جای فایل قبلی می‌رود. ذخیره در localStorage پیش از اعمال تغییرات در حافظه انجام می‌شود. در صورت خطا مقادیر قبلی برگردانده می‌شوند.
- در هر دو پلیر، نور برگشت فرزند مستقیم پنجره و روی لبهٔ پایین است. روشنایی خود دستگیره از آن مستقل است. عرض حباب زمان با متن تعیین می‌شود. برای ویجت Deck اندازهٔ ریل بر اساس گزینه‌های هر نمونه محاسبه می‌شود و fitCenter نسبت شکل نشانگر را حفظ می‌کند. ردیف‌ها متناسب با ارتفاع موجود فاصله می‌گیرند.
- scripts/preview6_test.py و scripts/normal_player_test.py با NAVA_ASSETS روی محتوای استخراج‌شدهٔ APK اجرا می‌شوند. scripts/backup_test.py تست سازگاری موجود است. انتخاب فایل، انتقال عکس، صدا و چند اندازهٔ ویجت روی لانچر واقعی به بررسی دستی نیاز دارند.

### Preview 8 — جلوه‌های پخش

- زمان نگه‌داشتن جست‌وجوی اخیر و تأیید حذف تغییری نکرده است. رنگ بازخورد از تم می‌آید. ردیف‌های معمولی و مجازی و صف از current16، paused16 و levels16 استفاده می‌کنند. در حالت مکث، دو خط ثابت جای نوارهای متحرک را می‌گیرند.
- در drawCover630 برای comets هر سه زاویه با زمان افزایش می‌یابند و دُم در جهت مخالف حرکت رسم می‌شود. در eclipse هلال خارج از شعاع تصویر با درخشش متغیر رسم می‌شود. کلید جلوه‌های قبلی و مسیر سیگنال صدا ثابت مانده‌اند.
- برف نزدیک صفحه در همان حلقهٔ animateSeason اجرا می‌شود و در حالت اقتصادی، کاهش حرکت و پیش‌نمایش کوچک خاموش است. scripts/preview8_test.py را با NAVA_ASSETS روی دارایی‌های استخراج‌شده از APK هم می‌توان اجرا کرد.

### Preview 9 — جست‌وجو، ناوبری و تنظیمات کاور

- بازخورد نگه‌داشتن فقط روی متن جست‌وجو اجرا می‌شود. در تغییر تب، دکمه‌های منو تا زمان تغییر زبان حفظ می‌شوند تا نشانگر بتواند از موقعیت فعلی به مقصد جدید حرکت کند.
- چهار کنترل کاور در هر دو زبان از ستون‌های یکسان استفاده می‌کنند. مقدار و رنگ نوار در رویداد input به‌روز می‌شوند. همگام‌سازی با صدا از تنظیمات کاور نیز در دسترس است.
- scripts/preview9_test.py را با CHROME و در صورت نیاز NAVA_ASSETS اجرا کنید. آزمون شامل لمس، تغییر سریع تب، چهار عرض، ذخیرهٔ مقادیر و کاهش حرکت است.

### ۶.۰.۳ · v6.0.3-build636

مبنای تغییرات 37d2cc4 و پیش‌نمایش‌های بالا است. انتخاب قبلی skin حفظ می‌شود و در نبود آن هر دو حالت از plain استفاده می‌کنند. دسترسی فایل بازشده از بیرون موقت است و دکمهٔ افزودن کاربر را برای وارد کردن فایل راهنمایی می‌کند. Player برای اعلان و جلسهٔ رسانه از همان کاور یا پس‌زمینهٔ رنگی استفاده می‌کند. MainActivity فقط هنگام تغییر وضعیت قفل بازخورد لمسی سیستم را فراخوانی می‌کند.

ساخت debug و release، امضای اصلی، تطبیق ZIP و تست‌های release603، normal_player، preview6، preview8 و preview9 روی دارایی‌های خروجی با پل شبیه‌سازی‌شده بررسی شدند. [گزارش ارتقا](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51769674768/job/160043767064) نصب و شروع موفق را ثبت کرد. ادامهٔ آزمون پخش و اشتراک باید روی دستگاه بررسی شود. ویبره، اعلان سازندگان و ارتقای واقعی بازار محلی آزمایش نشدند.

</div>

    9385eb0831fad65f1ef7ffb68cd630f964bce00d5dcfc44816c5ab9bd14babd6  NavaChin.apk
    b579e99d4e2a6500a540a8328e050e45b7414b29995798500cf68484fafd6a31  NavaChin.zip

<div dir="rtl">

### ۶.۰.۴ · v6.0.4-build637

[ساخت از سورس و آزمون‌های Node](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51808679573) برای کد 2a2be10 انجام شد. پس از تراز و امضا، محتوای همهٔ ورودی‌ها با APK بدون امضا تطبیق داده شد. کد انتشار ۶۳۷ است. وضعیت ارتقای ۶۳۶ به ۶۳۷ را در اجرای Android همین انتشار بررسی کنید. لرزش واقعی دستگاه هنوز تأیید نشده است.

در app.js و backup.js مقدار پیش‌فرض mini15 و showSources خاموش است. مقدار صریح قبلی حفظ می‌شود. در backup.js انتقال داده به SQLite در WebView و بازیابی انتخابی پیاده شده است. آزمون‌های storage5، storage5_boot، lock8، freshness، genre_search و song_retrieval موفق بودند. MainActivity هنگام تغییر وضعیت قفل یک پالس ۹۰ میلی‌ثانیه‌ای درخواست می‌کند.

</div>

```text
c57bbcceabd3c4daee92c17a0cd9155e2bab101ee8861a2686a5973eb8ff3d54  NavaChin.apk
d4a82144b805c9ca9f009c89c5d70e5b4d07ba4aa9e03dabac5a97d78dca1896  NavaChin.zip
```

<div dir="rtl">

### ۶.۰.۵ · v6.0.5-build638

[ساخت از سورس](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51848855591) و هفت آزمون Node موفق بودند. تراز، امضای v2، برابری ورودی‌های APK و تطبیق ZIP محلی بررسی شدند. [انتشار رسمی و بازخوانی فایل‌های دانلودی](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51849223612/job/160298249989) موفق بود. هر دو هش تأیید شدند. [گزارش ارتقای اندروید ۱۴](https://github.com/MehdiEslami1221/NavaChin/actions/runs/51849223612/job/160297871325) نصب ۶۳۷، ارتقا با adb install -r به ۶۳۸، اجرای سرد و تأیید درخت رابط خانه را نشان می‌دهد. پس از ارسال ACTION_SEND ارتباط adb با شبیه‌ساز قطع و زمان اجرای کار تمام شد. نتیجهٔ اشتراک‌گذاری و آزمون صوتی این بسته تأیید نشده است. هنگام پیگیری، ابتدا وضعیت شبیه‌ساز و مسیر ACTION_SEND را جداگانه بررسی کن. این گزارش به تنهایی علت قطع ارتباط را مشخص نمی‌کند. [جزئیات توسعه](OFFLINE-605.fa.md)

</div>

```text
c5bf0b66acd6cf0bd895c6e4fee891a32a11328122bf7677fca23c6caf36c779  NavaChin.apk
b27a9e7b9603d0918f0d2b325bffd7d3bfa54553fbc75bc839b7adb428ad10b5  NavaChin.zip
```
