<div dir="rtl">

# NavaChin — راهنمای شروع برای دستیار کدنویسی

## [نواچین ۶.۹.۴ · ساخت ۷۱۱](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.9.4-build711)

عنوان آهنگ و تب فعال در پلیر واضح‌تر شده‌اند. نوشته‌های جست‌وجو، فهرست آهنگ‌ها، دانلودها و تنظیمات خواناترند. در متن زمان‌بندی‌شده، خط جاری درشت‌تر و پررنگ‌تر است.

مبنای main برابر `72b246d7e222d2d3abfdba69492193a69480e6fe`، تگ `v6.9.4-build711` و درخت app برابر `c61247b34cdfe36e18063c5918e068f5809f50cb` است. در themes.css وزن ۵۰۰ از Regular با تأکید ملایم روی برچسب‌های کوتاه و وزن ۶۰۰ از Bold استفاده می‌کند. بستهٔ Eco وزن میانی مستقل ندارد. پیش از ساخت هر دو فایل `IRANSansX-Regular.ttf` و `IRANSansX-Bold.ttf` را از APK تأییدشده فقط در محیط خصوصی در `app/src/main/assets` بگذارید. فهرست مجاز MainActivity هر دو را می‌پذیرد. روی دارایی‌های استخراج‌شده با NAVA_ASSETS و CHROME آزمون‌های scripts/typography711_test.py و scripts/navigation_test.py را اجرا کنید. نصب روی گوشی واقعی بررسی نشده است.

## نسخهٔ ۶.۹.۳ · ساخت ۷۱۰

[انتشار v6.9.3-build710](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.9.3-build710) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.9.3-build710) · [مبنای ۶.۹.۲ در main](https://github.com/MehdiEslami1221/NavaChin/commit/e0f6794af8faaf662b87d0a4368e237a5ec553bb)

در `app/src/main/ui/player/dock.js`، جابه‌جایی حباب و باز کردن آن دو رفتار جدا دارند. با `pointerup` چیدمان را عوض نکنید. ممکن است WebView رویداد ماوس بعدی را به نوار زمان بفرستد. پس از تغییرات، `scripts/navigation_test.py` را با `NAVA_ASSETS` روی پوشهٔ دارایی‌های استخراج‌شده از APK اجرا کنید. در آزمون لمس، مقدار زمان، پیش‌نمایش، تعداد فرمان‌های ارسال‌شده به اندروید و جای نوار بعد از چرخش صفحه مهم‌اند.

## نسخهٔ ۶.۹.۲ · ساخت ۷۰۹

[انتشار v6.9.2-build709](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.9.2-build709) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.9.2-build709) · [مبنای ۶.۹.۱ در main](https://github.com/MehdiEslami1221/NavaChin/commit/97ddb80bf39a6c56dd826fec1939ceb38f839252) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53203393811)

برای بررسی فایل‌های بدون استفاده، ارجاع‌های جاوا، فراخوانی‌های WebView، نام‌های ساخته‌شده در زمان اجرا و بازیابی پشتیبان‌ها را با هم بررسی کنید. تم رمضان از `najaf.webp` و پس‌زمینهٔ انتخابی از `wall7.webp` استفاده می‌کنند. نام قدیمی `ramadanCrescent` در `coverSkin` برای پشتیبان‌ها باقی مانده است. جزئیات پاک‌سازی و آزمون‌ها در [راهنمای نگهداری](docs/MAINTENANCE.fa.md) آمده است.

## نسخهٔ ۶.۹.۱ · ساخت ۷۰۸

[انتشار v6.9.1-build708](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.9.1-build708) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.9.1-build708) · [مبنای ۶.۹.۰ در main](https://github.com/MehdiEslami1221/NavaChin/commit/4c07492acae0aa29a9d1d5f6a3d7e27f8f356fe6) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53190980842)

در خانه، عنوان کارت و عبارت جست‌وجو در `app/src/main/ui/library/tracks.js` تعیین می‌شوند. «مداحی» باید با «نوحه» جست‌وجو شود. عبارت اصلی و جایگزین‌ها را در `musicPlan` در `app/src/main/assets/discovery.js` و شناسهٔ سبک را با آزمون‌های `scripts/genres_test.py` و `scripts/music_intent_test.js` کنترل کنید. نوار پخش خانه از زمان‌سنج مشترک در `ui/player/timeline.js` استفاده می‌کند. در تغییر ظاهر، ثبات ارقام و گزینه‌های کاهش حرکت را با `scripts/home703_test.py` بسنجید.

## نسخهٔ ۶.۹.۰ · ساخت ۷۰۷

[انتشار v6.9.0-build707](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.9.0-build707) · [مبنای اندروید](https://github.com/MehdiEslami1221/NavaChin/commit/c3df265e6291ec39452b4a6c999a2aa0265d9b6f) · [استقرار سرور](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53175523964)

مسیر /share در Manifest فقط روی دامنهٔ navachin.mehdieslami.ir ثبت شده است. پیوند از منوی آهنگ آنلاین در library/details.js به library/trackLinks.js، پل MainActivity و TrackLink.java می‌رسد. برای باز کردن، shared و receive در شروع و ورود دوباره اجرا می‌شوند. پیش از تغییر صف، بررسی فایل صوتی با منبع اصلی انجام می‌شود. در تغییر این بخش، باز شدن فایل محلی، اشتراک‌گذاری خود برنامه، تنظیمات، پخش و قرارداد همگام‌سازی را مستقل نگه دارید.

## نسخهٔ ۶.۸.۶ · ساخت ۷۰۶

[انتشار v6.8.6-build706](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.6-build706) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.8.6-build706) · [مبنای ۶.۸.۵ روی main](https://github.com/MehdiEslami1221/NavaChin/commit/f8d3ef00231550bd46d297f8ad74d2300657a2bf)

در صف پخش، دکمهٔ پرش کنار عنوان است و نشان‌گذاری و حذف گروهی از منوی سربرگ باز می‌شوند. ارتفاع ردیف صف ۶۲ پیکسل است. پنج حالت پخش‌کننده از دکمهٔ فیلتر کنار میکروفون انتخاب می‌شوند. آزمون‌های `scripts/queue706_test.py` و `scripts/collections694_test.py` را روی دارایی‌های بسته اجرا کنید.

## نسخهٔ ۶.۸.۵ · ساخت ۷۰۵

[انتشار v6.8.5-build705](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.5-build705) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.8.5-build705) · [مبنای ۶.۸.۴ روی main](https://github.com/MehdiEslami1221/NavaChin/commit/c94c3fae689c53939f78e83607c9a0bd7a997dd7)

در تمام فهرست‌ها هالهٔ لمس و نشانگر باید کم‌رنگ، بدون خط دور و با فاصله از چهار لبه، کاور، آیکن، نوشته و جداکننده باشد. برای هر ردیف فقط یک لایه روی کل ردیف بکشید. کارت‌های افقی و دکمه‌ها هالهٔ مستقل ندارند. [آزمون فاصله و لمس](scripts/feedback697_test.py) را روی خروجی بسته اجرا کنید.

## نسخهٔ ۶.۸.۴ · ساخت ۷۰۴

[انتشار v6.8.4-build704](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.4-build704) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.8.4-build704) · [مبنای ۶.۸.۳ روی main](https://github.com/MehdiEslami1221/NavaChin/commit/d36f7153c227327ec3da72f0445f5c570a0d7675)

در موسیقی گوشی، پیش‌فرض‌ها `layout=list` و `columns=1` هستند. نمای ذخیره‌شده را بازنویسی نکنید. ذره‌بین جست‌وجو باید نام دسترس‌پذیر و ناحیهٔ لمس خود را حفظ کند. برای تغییر رفتار متن، `ui/feedback.js` و `styles/feedback.css` را در `app/src/main/ui` همراه [آزمون فهرست‌ها](scripts/lists704_test.py) بررسی کنید.

## نسخهٔ ۶.۸.۳ · ساخت ۷۰۳

[انتشار v6.8.3-build703](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.3-build703) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.8.3-build703) · [مبنای ۶.۸.۲ روی main](https://github.com/MehdiEslami1221/NavaChin/commit/10afc36b5c5875c31d47ad7e2a0d599ae454f791)

در کارت پخش خانه از زمان‌سنج مشترک در `ui/player/timeline.js` استفاده کنید. در `ui/ui/feedback.js` و `ui/styles/feedback.css` کارت‌های افقی `.pick9` را از ردیف‌های دارای هاله جدا نگه دارید. در موسیقی گوشی، جهت و معیار مرتب‌سازی پوشه‌ها مستقل از آهنگ‌هاست. [آزمون رابط](scripts/home703_test.py) را با فایل‌های استخراج‌شده از APK اجرا کنید.

## نسخهٔ ۶.۸.۲ · ساخت ۷۰۲

[انتشار v6.8.2-build702](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.2-build702)

مبنای این اصلاح در شاخهٔ `main`، [نسخهٔ ۶.۸.۱ با ساخت ۶۹۷](https://github.com/MehdiEslami1221/NavaChin/commit/31b3fab424fbeba02d64011ba70d3232224e070b) است. برای جلوگیری از تکرار کد ساخت نسخه‌های کنارگذاشته‌شده، `versionCode=702` انتخاب شد.

در `app/src/main/ui` فهرست ردیف‌های مجاز در `ui/feedback.js` و `styles/feedback.css` را هماهنگ نگه دارید. افزودن هاله به همهٔ دکمه‌ها یا برچسب‌ها باعث رنگی شدن تنظیمات، تب‌ها و نوار پایین می‌شود. آزمون [لمس و ماوس](scripts/feedback697_test.py) را با دارایی‌های بسته اجرا کنید. جزئیات در [راهنمای نگهداری](docs/MAINTENANCE.fa.md) آمده است.

## نسخهٔ ۶.۸.۱ · ساخت ۶۹۷

[انتشار v6.8.1-build697](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.1-build697) · [ساخت اندروید](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53086681797/job/164388580674) · [بررسی بستهٔ امضاشده](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53087195001)

مبنا [۶.۸.۰ با کد ۶۹۶](https://github.com/MehdiEslami1221/NavaChin/commit/5ca458477671ae5c4788f29788263252eaf76e99) است. درخت `app` این نسخه `7458a1352dc182ceb086ec829fcb6be78788e6c5` است. هنگام انتشار، شناسهٔ کامیت تگ و هش فایل‌های دریافتی را با مخزن مقایسه کنید.

برای یکسان ماندن رنگ لمس، [رفتار اشاره‌گر](app/src/main/ui/ui/feedback.js) و [سبک مشترک](app/src/main/ui/styles/feedback.css) را با هم بررسی کنید. در ردیف آهنگ، کل ردیف یک بار رنگ می‌گیرد. دکمهٔ سه‌نقطه عملکرد مستقل خود را دارد. دکمهٔ گرد پخش از تابع `collectionPlay` در `ui/library/collections.js` ساخته می‌شود. در پلی‌لیست، مقدار شروع پخش `"0"` است. [آزمون بازخورد](scripts/feedback697_test.py) و [راهنمای نگهداری](docs/MAINTENANCE.fa.md) جزئیات را دارند.

## نسخهٔ ۶.۸.۰ · ساخت ۶۹۶

مبنا [۶.۷.۰ با کد ۶۹۵](https://github.com/MehdiEslami1221/NavaChin/commit/dc9efaff6509b32c3ec603788d40f60fe867d63d) روی شاخهٔ `main` است. درخت `app` این ساخت `d8bbb14001ea5aa5b4d20d48bb6485caa009adbe` و تگ انتشار آن `v6.8.0-build696` است. پیش از اعلام انتشار، مطابقت تگ با کامیت، شناسهٔ درخت و هش فایل‌های [GitHub Releases](https://github.com/MehdiEslami1221/NavaChin/releases) را بررسی کنید.

برای انتخاب وضعیت دانلود از `queueStatusSheet` در `app/src/main/ui/downloads/manager.js` استفاده کنید. `#qFilters` فقط هنگام باز بودن پنجره وجود دارد و `managerFilter` وضعیت انتخاب‌شده را نگه می‌دارد. انتخاب هم‌زمانی از منوی سه‌نقطه به `parallelSheet` می‌رسد. آزمون تغییر سریع وضعیت و به‌روز شدن شمارنده‌ها در [آزمون دانلودها](scripts/downloads_test.py) است.

فهرست‌ها، انتخاب مقصد و صفحهٔ داخلی پلی‌لیست در `ui/library/playlists.js` پیاده شده‌اند. ارتفاع هر ردیف آهنگ با `windowRows` هماهنگ است. حاشیهٔ ورودی‌ها در `ui/styles/fields.css` و در انتهای ترتیب تجمیع CSS تعریف می‌شود. در ورودی مرکب، حاشیه را روی ظرف بیرونی نگه دارید. [آزمون ورودی‌ها](scripts/fields696_test.py)، [آزمون پلی‌لیست](scripts/playlists_test.py) و [راهنمای نگهداری](docs/MAINTENANCE.fa.md) را ببینید.

## نسخهٔ ۶.۷.۰ · ساخت ۶۹۵

[انتشار v6.7.0-build695](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.7.0-build695) · [کامیت انتشار در main](https://github.com/MehdiEslami1221/NavaChin/commit/v6.7.0-build695) · [ساخت اندروید](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53037720878/job/164229337074) · [آزمون بستهٔ امضاشده](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53038247512)

مبنا [۶.۶.۰ با کد ۶۹۴](https://github.com/MehdiEslami1221/NavaChin/commit/54a1befe0baf65219602d99f4c1495e932640277) است. درخت `app` با شناسهٔ `a1581ec88952265f125931e488b08fa25c62eafd` در [ساخت آزمایشی](https://github.com/MehdiEslami1221/NavaChin/commit/72c3229a1c1ccb9e3bb6f8d0056715bd101411f5) و نسخهٔ رسمی یکسان است.

در موسیقی گوشی، نمای آهنگ‌ها مستقل از تعداد ستون‌های پوشه‌هاست. `phonePrefs` و `setPhoneLayout` در `app/src/main/ui/library/device.js` و اعتبارسنجی `offline` در `app/src/main/assets/backup.js` را هم‌زمان بررسی کنید. اندیس پخش، منو و انتخاب باید به آرایهٔ آهنگ‌ها اشاره کند. در نمای جدولی هر ردیف ممکن است چند آهنگ داشته باشد.

برای فرم‌های عادی از `formSheet` در `ui/sheets.js` و برای صفحات مستقل از `pagePop` در `core/navigation.js` استفاده شده است. فیلترهای دانلود باید در هر جهت بدون اسکرول افقی در دسترس باشند. [آزمون چیدمان](scripts/layouts695_test.py) و [آزمون دانلود](scripts/downloads_test.py) را روی دارایی‌های تجمیع‌شده اجرا کنید. [راهنمای نگهداری](docs/MAINTENANCE.fa.md) جزئیات آزمون و امضا را دارد.

## نسخهٔ ۶.۶.۰ · ساخت ۶۹۴

[انتشار v6.6.0-build694](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.6.0-build694) · [کامیت انتشار](https://github.com/MehdiEslami1221/NavaChin/commit/v6.6.0-build694) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53022712608)

مبنای این نسخه [۶.۵.۰ با کد ۶۹۳](https://github.com/MehdiEslami1221/NavaChin/commit/639657c6a02ab83e571ee1da4a955eb3fb592590) است. شناسهٔ درخت `app` در [کامیت آزمون](https://github.com/MehdiEslami1221/NavaChin/commit/7181edb290423981f7dad627c6da10be26bf4eab) و نسخهٔ رسمی `69aff2b8ae1705460948438b4379833007fbea0f` است.

در `app/src/main/assets/discovery.js`، تابع `embeddedRecordings` اطلاعات ضبط را به نشانی صفحه یا فایل همان قطعه پیوند می‌دهد. صف سراسری سایت نباید عنوان صفحه را به ارث ببرد. پیش از تغییر تشخیص قطعه یا معیار بی‌کلام بودن، آزمون `scripts/recordings694_test.py` را روی دارایی‌های تجمیع‌شده اجرا کنید.

نوار ابزار جست‌وجو، فهرست پخش‌کننده، کتابخانه و موسیقی گوشی در `ui/library/collections.js` و `ui/styles/collections.css` مشترک است. انتخاب‌ها، ترتیب و منبع دادهٔ هر نما مستقل‌اند. رنگ کنترل‌ها در حالت روشن و تیره و تعامل‌های فهرست در `scripts/collections694_test.py` بررسی می‌شوند. [راهنمای نگهداری](docs/MAINTENANCE.fa.md) جزئیات ساخت و آزمون را دارد. قرارداد اندروید، پخش تمام‌صفحه، حالت ماشین و سرور تغییری نکرده‌اند.

## نسخهٔ ۶.۵.۰ · ساخت ۶۹۳

[انتشار v6.5.0-build693](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.5.0-build693) · [کامیت انتشار در main](https://github.com/MehdiEslami1221/NavaChin/commit/v6.5.0-build693) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52995301910)

مبنای این نسخه [۶.۴.۲ با کد ۶۹۲](https://github.com/MehdiEslami1221/NavaChin/commit/488571fe5135bf4fdaafaa8a297226a81f6f7320) است. درخت `app` در نسخهٔ رسمی و [کامیت آزمون](https://github.com/MehdiEslami1221/NavaChin/commit/7ec023adf0cc0f7ac6b6359651f3b2453477db81) یکسان است و شناسهٔ آن `6feb9d058e9feebae3de8816995a94d49fd6fdcc` است.

در `app/src/main/ui/library/deviceActions.js`، میان‌بر خانه و مقصد وسط نوار پایین، صفحهٔ گوشی را با همان نوار باز می‌کنند. هنگام افزودن آهنگ به پلی‌لیست یا کار با پلیر، پنجرهٔ انتخاب باید مستقل بماند. در `ui/swipeModes.js` کشیدن افقی تنها برای `#deviceModes` و `#phoneRows` فعال است. کارت‌های جست‌وجو باید بتوانند بدون تغییر تب افقی پیمایش شوند.

برای کنترل‌های مشترک از `library/collections.js`، `library/collectionsActions.js` و `styles/collections.css` استفاده کنید. منبع داده، انتخاب‌ها و صف هر فهرست را جدا نگه دارید. راهنمای اجرای آزمون لمسی و تأیید بسته در [نگهداری](docs/MAINTENANCE.fa.md) است. فونت بستهٔ قبلی با تطبیق هش فقط در مرحلهٔ ساخت اضافه شد. قرارداد اندروید، قالب ذخیره‌سازی و سرور تغییری ندارند.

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

[انتشار v6.2.1-build687](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.2.1-build687) · [کد نسخه](https://github.com/MehdiEslami1221/NavaChin/tree/v6.2.1-build687) · [راهنمای رمضان](docs/RAMADAN.fa.md) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52956410442)

تم رمضان از این نسخه فقط ظاهر برنامه را تغییر می‌دهد. بخش مربوط به ساخت ۶۸۶ در پایین، سابقهٔ تغییرات است. انتخاب شهر، اوقات شرعی، اعلان مناسبتی و مکث خودکار پخش حذف شده‌اند. `ramadan.js` با ساعت گوشی و تقویم قمری WebView طرح را انتخاب می‌کند. فایل‌های محلی و شناسه‌های پیشین طرح‌ها همچنان قابل استفاده‌اند.

در `MainActivity` مسیر `retireReminders686` مخصوص پاک‌سازی نسخهٔ قبلی است. شناسهٔ اعلان رسانه را تغییر ندهید. تنظیمات قدیمی ظاهر، موسیقی و دانلود باید در ارتقا حفظ شوند. در شاخهٔ اصلی از آزمون‌های به‌روز `scripts/ramadan686_test.cjs` و `scripts/ramadan686_test.py` استفاده کنید.

## نسخهٔ ۶.۲.۰ · ساخت ۶۸۶

[انتشار v6.2.0-build686](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.2.0-build686) · [کد نسخه](https://github.com/MehdiEslami1221/NavaChin/tree/v6.2.0-build686) · [راهنمای رمضان](docs/RAMADAN.fa.md) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52951839546)

تم رمضان در `app/src/main/assets/ramadan.js` و `ramadan.css` پیاده شده است. `najaf.webp` و هر دو فایل در فهرست مجاز WebView هستند. تاریخ قمری، ساعت شهر و موعد یادآوری را همگی از `RamadanClock.java` بگیرید. تنظیمات نمایش در `Themes.clean` حفظ می‌شود. یادآوری‌ها و مکث فقط با انتخاب صریح کاربر روی همان گوشی فعال می‌شوند و در نسخهٔ پشتیبان وارد نمی‌شوند.

مرجع اندروید شاخهٔ `main` است. در شاخهٔ `preview/ramadan-686` ساخت Debug و Release، آزمون ساعت و صحنه‌ها و بررسی رابط در مرورگر با پل ساختگی موفق بود. گردش‌کار آزمایشی به شاخهٔ اصلی منتقل نشده است. نصب و ارتقا روی گوشی و انتشار در بازار انجام نشد.

## نسخهٔ ۶.۱.۲ · ساخت ۶۸۵

[انتشار](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.1.2-build685) · [ساخت Gradle](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52931222572)

تم محرم در app/src/main/assets/themes.css تعریف شده است. نقش گنبد فایل محلی muharramDome.svg است و با خاموش شدن جلوه‌ها پنهان می‌شود. از نشانی data برای این تصویر استفاده نکنید چون سیاست بارگذاری تصویر فقط فایل محلی را مجاز می‌داند. رنگ نوشته و آیکن از پس‌زمینهٔ دکمهٔ پخش مستقل است. شاخهٔ ساخت فقط برای دریافت خروجی بدون امضا استفاده شد. نصب روی گوشی واقعی بررسی نشده است.

## نسخهٔ ۶.۱.۱ · ساخت ۶۸۴

[یادداشت انتشار](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.1.1-build684) · [ساخت Gradle](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52926775077)

رنگ‌های گرافیت در app/src/main/assets/themes.css با شناسهٔ carbon تعریف می‌شوند. هاله به جایگاه کاور در هر دو پلیر وابسته است و در حالت تصویر زمینهٔ شخصی یا کاور مخفی اعمال نمی‌شود. آزمون scripts/graphite_test.py اکنون از بخش ظاهر وارد انتخاب تم می‌شود. در Chromium با پل شبیه‌سازی‌شده و محتوای APK امضاشده در عرض‌های ۳۲۰، ۳۶۰ و ۳۹۰ اجرا شد. فونت از بستهٔ ۶۸۳ با همان هش اضافه شد. نصب و ارتقای این بسته روی گوشی واقعی بررسی نشده است.

## نسخهٔ ۶.۱.۰ · ساخت ۶۸۳

[راهنمای ماژول‌ها](docs/UI-MODULES.fa.md) · [انتشار v6.1.0-build683](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.1.0-build683)

از این نسخه فایل‌های منبع رابط را در app/src/main/ui و ترتیب را در order.txt ببینید. app.js و style.css داخل APK خروجی Gradle هستند. مسیرهای قدیمی در یادداشت نسخه‌های قبلی تاریخی‌اند. کلیدهای داده، رابط ۸۴ متد اندروید و قراردادهای سرور تغییر نکرده‌اند.

[ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52919850079) روی 35fdccdb5cf4c59de50694324473cdfa331176a9 موفق بود. ماژول‌ها، ۱۸۴ فرمان یکتا و تطابق CSS با ساخت ۶۸۲ بررسی شدند. فونت با هش قبلی از APK مبنا اضافه و بسته با گواهی اصلی امضا شد. آزمون‌های Chromium روی محتوای بستهٔ امضاشده شامل تنظیمات، جست‌وجو، رادار، پوشه‌ها، دانلود، بازگشت و دو حالت پلیر با پل ساختگی موفق بودند. نصب و ارتقا روی اندروید اجرا نشد. انتشار بازار جداگانه است.

## نسخهٔ ۶.۰.۴۹ · ساخت ۶۸۲

[انتشار v6.0.49-build682](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.49-build682)

در style.css برای prefHit از پس‌زمینهٔ موقت با رنگ بخش استفاده شده است. در app.js تابع clearPrefHit هنگام جابه‌جایی، زمان‌سنج قبلی را لغو می‌کند. مسیر جست‌وجو و داده‌های ذخیره‌شده تغییری ندارند.

آزمون‌های scripts/settings681_test.py و scripts/settings682_test.py با CHROME و NAVA_ASSETS روی محتوای APK امضاشده در Chromium اجرا شدند. مورد «جست‌وجوی خودکار وب»، تیره و روشن، فارسی و انگلیسی، بازگشت سریع، کاهش حرکت و ثابت ماندن ابعاد بررسی شد. ساخت Gradle محلی و نصب و ارتقا روی دستگاه انجام نشد. انتشار بازار جداگانه است.

## نسخهٔ ۶.۰.۴۸ · ساخت ۶۸۱

[انتشار v6.0.48-build681](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.48-build681)

در app.js اتصال مستقیم onclick به settings باعث می‌شد رویداد کلیک به‌جای نام بخش استفاده شود و تمام پنل‌ها مخفی بمانند. دکمهٔ info اکنون settings() را بدون آرگومان اجرا می‌کند و مسیر ناشناخته به home برمی‌گردد. برای آزمون ورود، حتماً خود دکمه را بزنید. فراخوانی مستقیم تابع این خطا را آشکار نمی‌کند.

آزمون scripts/settings681_test.py با CHROME و NAVA_ASSETS روی محتوای APK امضاشده در Chromium اجرا شد. مسیر دکمه در ۶۸۰ شکست خورد و در ۶۸۱ به فارسی و انگلیسی درست بود. سه لمس شبیه‌سازی‌شده در تم محرم تیره هم فهرست را باز کردند. ساخت Gradle محلی و نصب و ارتقا روی دستگاه انجام نشد. انتشار بازار جداگانه است.

## نسخهٔ ۶.۰.۴۷ · ساخت ۶۸۰

[انتشار v6.0.47-build680](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.47-build680)

در app.js تابع settings پیش از showModal عنوان و فهرست را نمایش می‌دهد. refreshPrefPage وضعیت‌های لازم را هنگام ورود به زیربخش‌ها به‌روز می‌کند. indexPrefRows هنگام اولین جست‌وجو اجرا می‌شود. در style.css شروع شفاف پنجره و فهرست حذف شد. مسیرها و داده‌های قبلی بدون تغییر هستند.

آزمون scripts/settings680_test.py با CHROME و NAVA_ASSETS روی محتوای APK امضاشده در Chromium اجرا شد. هنگام showModal در ۶۷۹ عنوان خالی و فهرست مخفی بود. در ۶۸۰ عنوان و هشت ردیف از ابتدا دیده شدند. جست‌وجوی فارسی و انگلیسی، بازگشت، ذخیره و عرض‌های ۳۲۰ و ۴۱۲ بررسی شد. ساخت Gradle محلی و نصب و ارتقا روی دستگاه انجام نشد. انتشار بازار جداگانه است.

## نسخهٔ ۶.۰.۴۶ · ساخت ۶۷۹

[انتشار v6.0.46-build679](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.46-build679) · [هش فایل‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.46-build679/SHA256SUMS)

در app.js مسیرهای settings، showPref، prefBack و savePreference و در style.css چیدمان تنظیمات را ببینید. فهرست هشت‌بخشی و جست‌وجوی آفلاین جایگزین فرم بلند شدند. کلیدهای ذخیره‌سازی تغییر نکرده‌اند. گزینه‌ها جداگانه ذخیره می‌شوند. برای پوشه، پایان ویرایش ملاک است. تغییر زبان رابط را بازسازی می‌کند. مسیر دسترسی از پلیر و بازگشت از جست‌وجو را حفظ کنید.

آزمون scripts/settings679_test.py از محیط آفلاین search678_test.py استفاده می‌کند. با CHROME و NAVA_ASSETS روی محتوای APK امضاشده در Chromium با عرض ۳۲۰ و ۴۱۲، فارسی و انگلیسی اجرا شد. نصب و ارتقا روی دستگاه و ساخت Gradle محلی انجام نشد. انتشار بازار جداگانه است.

## نسخهٔ قبلی ۶.۰.۴۵ با کد ساخت ۶۷۸

[ریلیز v6.0.45-build678](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.45-build678) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.45-build678) · [هش فایل‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.45-build678/SHA256SUMS)

برای ادامه، وضعیت `main` را با تگ بالا تطبیق بده. [یادداشت ساخت ۶۷۸](docs/releases/v6.0.45-build678.md)، [نتایج آزمون و بازسازی](docs/SEARCH-678.fa.md) و [راهنمای نگهداری](docs/MAINTENANCE.fa.md) را بخوان. تغییرات جست‌وجوی خواننده، آلبوم، عبارت‌های تکراری، رتبه‌بندی و انتخاب صوتی در `scripts/search678_test.py` و `scripts/search_rank_train.py` پوشش دارند. آزمون‌های مرورگر با پاسخ‌های ساختگی انجام شده‌اند.

پیش از تغییر مدیریت دانلود [راهنمای صف](docs/DOWNLOADS.fa.md) و [آزمون رابط](scripts/downloads_test.py) و [آزمون زمان‌بندی و سقف مصرف](scripts/downloads_native_test.py) را ببین. مقدار صفر در `parallel` حالت هوشمند است. انتخاب دستی و اطلاعات قبلی صف و دانلود نیمه‌کاره را حفظ کن. فونت رابط `IRANSansX-Regular.ttf` است و فقط در بسته قرار می‌گیرد.

## نسخهٔ قبلی ۶.۰.۴۴ با کد ساخت ۶۷۷

در ساخت ۶۷۷ مسیرهای نوا و واعظین در جست‌وجوی اصلی ادغام شدند. [راهنمای نگهداری](docs/MAINTENANCE.fa.md) و [آزمون مسیرها](scripts/routes677.cjs) را ببینید. نسخه‌های قبلی بستهٔ V5 و مسیرهای اختیاری امضاشده باید هر دو معتبر بمانند.

در ساخت ۶۷۶ تابع coverMiniature در app.js برای ۱۶ گزینهٔ کاور، SVG ثابت می‌سازد. سبک‌های قدیمی آیکن‌ها در style.css و themes.css حذف شدند. انیمیشن پلیر، شناسهٔ افکت‌ها و تنظیمات ذخیره‌شده تغییری نکردند. [آزمون آیکن‌ها](scripts/cover676.py)

در ساخت ۶۷۵ بازخورد لمس گزینه‌های دانلود و آهنگ، کارت‌های افقی خانه و جستجو و فیلترها در app.js و style.css تغییر کرد. کلاس held675 با رها شدن انگشت، لغو لمس یا شروع پیمایش پاک می‌شود. داده‌ها و تنظیمات تغییری نکردند.

در ساخت ۶۷۴ حالت بهار با springScene در Themes.clean برای تنظیمات و پشتیبان ذخیره می‌شود. مقادیر clock، blossom، meadow و sunset معتبرند. تنظیمات قدیمی از ساعت گوشی استفاده می‌کنند. در themes.js رسم شکوفه، گلبرگ و پروانه در warmSeason انجام می‌شود و رنگ‌ها در themes.css قرار دارند. [آزمون بهار](scripts/spring674_test.html)

در ساخت ۶۷۳ حالت پاییز با autumnScene در Themes.clean برای تنظیمات و پشتیبان ذخیره می‌شود. مقادیر clock، golden، rainy و night معتبرند. تنظیمات قدیمی از ساعت گوشی استفاده می‌کنند. در themes.js رسم بخار و برگ‌ها روی بوم موجود انجام می‌شود و رنگ‌ها در themes.css قرار دارند. [آزمون پاییز](scripts/autumn673_test.html)

در ساخت ۶۷۲ رنگ‌های تابستان نارنجی و لیمویی و رنگ‌های بهار سبز و صورتی شدند. در themes.css رنگ‌های پنج بازهٔ روز و نمونهٔ انتخاب فصل تغییر کردند. در themes.js جلوه‌های پلیر و پیش‌نمایش از همان رنگ‌ها استفاده می‌کنند. تنظیمات و داده‌ها تغییر نکردند. [آزمون کنتراست](scripts/season_colors_test.js)

در ساخت ۶۷۱ رنگ و حرکت بهار و تابستان در themes.js و themes.css تغییر کردند. summerScene در Themes.clean برای تنظیمات و پشتیبان اعتبارسنجی می‌شود. گزینه‌های قدیمی به ساعت گوشی برمی‌گردند. [آزمون فصل‌ها](scripts/seasons671_test.html) را همراه آزمون زمستان اجرا کن.

در ساخت ۶۷۰ جلوه‌های زمستان در themes.js و themes.css تغییر کردند. پردازش بارش در animateSeason انجام می‌شود. در حالت کم‌مصرف حسگر تکان، مه و یخ گوشه‌ها خاموش‌اند. داده‌ها و تنظیمات کاربر تغییر نکردند. [آزمون مرورگر](scripts/winter670_test.html)

در ساخت ۶۶۹ [اعلان پخش](docs/PLAYER-NOTIFICATION.fa.md) جهت هر سطر را جدا تعیین می‌کند. نام برنامه جای خواننده نمی‌آید. فقط نسخهٔ محو کاور به پنل رسانه می‌رسد.

در [ساخت ۶۶۶](docs/releases/v6.0.33-build666.md)، `NoticeArt` برای سامسونگ زمینهٔ مربع می‌سازد. `PlaybackNotice` تصویر کاور یا نشان نواچین را در فیلدهای استاندارد نشست و اعلان هم قرار می‌دهد. [راهنمای اعلان](docs/PLAYER-NOTIFICATION.fa.md) را ببین. عنوان و خوانندهٔ کارت‌های خانه و جست‌وجوی محلی در `pickLabels` آماده می‌شوند. در `row13` نشانی منبع اضافه نکن. برای بررسی مستقل، `node scripts/pick_labels_test.js` را اجرا کن.

در [ساخت ۶۶۵](docs/releases/v6.0.32-build665.md) توضیح [اعلان و محدودیت‌های اندروید](docs/PLAYER-NOTIFICATION.fa.md) را بخوان. برای فراداده، `NoticeLabels` را با `clean15` و `firstLabel` هماهنگ کن. آزمون‌های [اعلان](scripts/NoticeLabelsTest.java) و [جست‌وجوی متن](scripts/lyrics_lookup_test.js) دادهٔ ساختگی دارند. جهت کاور در زمینهٔ سامسونگ تابع جهت پنل سیستم است. برای جابه‌جایی زمان از نشست فعال استفاده کن.

برای [رفتار فهرست‌ها و پنل‌ها در ۶۶۴](docs/releases/v6.0.31-build664.md)، [آزمون بدون دستگاه](scripts/sheets664_test.py) را ببین. مسیر به‌روزرسانی پس‌زمینه `results(true)` است. در تغییر منوها، `sheetMotion`، `openPane`، `back` و حالت کاهش حرکت را یکجا بررسی کن. هنگام انتخاب ادامه یا شروع مجدد، `playCurrent` و `Player.onStartCommand` هویت آهنگ و جای آن در صف را کنترل می‌کنند.

برای صفحهٔ آغازین، [زمان‌بندی](app/src/main/java/ir/mehdieslami/navachin/LaunchMotion.java)، [ترسیم](app/src/main/java/ir/mehdieslami/navachin/LaunchArt.java)، `MainActivity.showHome` و `launchBrand` در app.js را با هم ببین. [آزمون زمان‌بندی](scripts/LaunchMotionTest.java) و [آزمون تحویل لوگو به سربرگ](scripts/launch_test.py) را اجرا کن. در ساخت ۶۵۹ فقط اجرای تازه از آیکن در `onCreate` انیمیشن اختصاصی دارد. هنگام بازیابی وضعیت، بازگشت از برنامه‌های اخیر، قفل و تغییر برنامه نباید دوباره `attachLaunch` را فراخوانی کرد. در `onStop` لایهٔ ناتمام آزاد می‌شود. تا وقتی فعالیت زنده است همان WebView و مسیر فعلی کاربر حفظ می‌شود. بازیابی کامل رابط پس از بسته شدن فرایند توسط سیستم تضمین نشده است.

`HeatState.conserve` و `refreshPower6` را هماهنگ نگه دار. بیت صفر گرما، دو بیت بعدی ذخیرهٔ باتری و حافظهٔ کم و بیت‌های بالاتر شمارهٔ دوره‌اند. تأیید خنک شدن ۲۰ ثانیه طول می‌کشد. انتخاب `limits6/heatLimit` روی گوشی ذخیره می‌شود. با خاموش شدن آن هیچ مسیر برنامه نباید فقط به خاطر گرما وارد حالت کم‌مصرف شود. تنظیم کاهش حرکت مستقل است. [آزمون رابط و حالت گرما](scripts/graphite_test.py) را ببین.

برای تغییرات متن آهنگ [مسیر جست‌وجو و ذخیره](docs/LYRICS.fa.md)، [بررسی محلی](scripts/lyrics_lookup_test.js) و [کادرهای ورودی و حباب متن](scripts/lyrics_notice_test.py) را ببین. اجازهٔ جست‌وجوی خودکار، حالت خصوصی و لغو مستقل درخواست متن را حفظ کن.

## مرجع رادار در ساخت ۶۴۵

برای بررسی نسخهٔ اولیهٔ رادار از [تگ v6.0.12-build645](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.12-build645)، [کامیت 4f7c77b](https://github.com/MehdiEslami1221/NavaChin/commit/4f7c77bfbba9ec40690c0a3c0aac030a22b983a2)، [انتشار و تطبیق دانلودها](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52320983725)، [یادداشت نسخه](docs/releases/v6.0.12-build645.md) و [هش‌های همان تگ](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.12-build645/SHA256SUMS) استفاده کن. [راهنمای رادار](docs/SEARCH-RADAR.fa.md)، [آزمون نشست](scripts/search_radar_test.js) و [آزمون رابط](scripts/search_radar_test.py) را ببین. ثبت وضعیت فقط در حافظهٔ نشست است. داده‌های V5، رتبه‌بندی و مسیر درخواست‌ها را از نمایش رادار جدا نگه دار.

[راهنمای جست‌وجو](docs/FINGLISH.fa.md)، [آزمون عبارت‌ها](scripts/music_intent_test.js) و [آزمون مرورگر](scripts/finglish_test.py) را ببین. مسیر خواننده و سبک در `focusSearch` و مسیر عنوان در `plan13` است. شکل‌های دارای فاصله، خط تیره و زیرخط تا ارسال درخواست جدا بمانند. تطبیق تقریبی، درخواست سبک و نام خواننده به‌تنهایی نباید در ویجت پخش خودکار را شروع کنند. برای انتشار `assembleRelease` با شناسهٔ `ir.mehdieslami.navachin` بساز.

## ترتیب مطالعه

1. [تحویل به دستیار بعدی](docs/AI-HANDOFF.fa.md) و [راهنمای نگهداری](docs/MAINTENANCE.fa.md) را برای تشخیص شاخه، انتشار، مسیرهای برنامه و تغییرات بعد از تگ بخوان. README معرفی برنامه برای کاربران است. جزئیات هر نسخه در [یادداشت‌های انتشار](docs/releases) می‌ماند.
2. برای جست‌وجو [قرارداد V5 در ۶۴۱](docs/ANDROID-V5-641.fa.md) را همراه [تغییرات ۶۴۲ و ۶۴۳](docs/FINGLISH.fa.md) بخوان. شاخهٔ `experimental/navachin-cloud-sync` مرجع مطالعهٔ قرارداد سرور است. آن را با اندروید ادغام نکن. [پیش‌نمایش نخست](docs/ANDROID-V5.fa.md)، [آزمون منابع](docs/ANDROID-V5-FIELD.fa.md) و [فاز دوم](docs/ANDROID-V5-PHASE2.fa.md) شواهد تاریخی‌اند. گزارش‌های آزمایشی را فقط با داده و شبکهٔ ساختگی بررسی کن.
3. برای موسیقی گوشی، [قراردادهای دادهٔ ۶۳۸](docs/OFFLINE-605.fa.md) را با تغییرات بعدی و کد فعلی تطبیق بده. خروجی پیش‌فرض debug پسوند `.v5preview` دارد. گزینه‌های `-Pv5Field`، `-Pv5Phase2`، `-PfinglishPreview`، `-PmusicIntentPreview` و `-PuiPolishPreview` فقط شناسه و برچسب آزمایشی را تعیین می‌کنند.
4. طبق ترجیح مالک، آزمون‌هایی را که روی گوشی خودش انجام می‌دهد، از جمله نصب، ارتقا و کار با برنامه، روی گوشی یا شبیه‌ساز اجرا نکن مگر این‌که بعداً بخواهد. آزمون‌های بدون دستگاه را جدا گزارش کن. در تغییر صرفاً مستندات، پیوندها، خوانایی، صحت نام‌ها و تطابق نسخه و هش‌ها را بررسی کن.

جست‌وجو و پخش نباید همگام‌سازی را فراخوانی کنند. ترتیب اعتبارسنجی امضا، جایگزینی کلیدهای سطح اول Delta، حفظ سقف نسخه، رضایت پیش‌فرض خاموش و جدایی آمار گوشی از بستهٔ عمومی را در آزمون نگه دار. فایل فونت مستقل، کلید خصوصی و خروجی ساخت را وارد مخزن نکن.

## از کجا ادامه بدهم؟

1. ابتدا شاخه، HEAD، تغییرات محلی و درخواست فعلی مالک را مشخص کن. برای توسعه، آخرین کد شاخهٔ هدف را مبنا بگیر. اگر در میانهٔ کار روی یک شاخه هستی، کامیت‌ها و تغییرات همان شاخه را حفظ کن. برای بررسی یک اشکال در نسخهٔ منتشرشده، تگ مربوط را در محیط جداگانه مقایسه کن.
2. از ریشهٔ مخزن این دستورهای خواندنی را اجرا کن. اگر تاریخچه ناقص است یا به ریموت دسترسی نداری، محدودیت را ثبت کن. نبود یک تگ در کلون محلی دلیل نبود انتشار نیست.

</div>

```bash
git status --short --branch
git log -5 --oneline --decorate
git tag --list 'v*' --sort=-version:refname | head
git diff --stat
git diff --cached --stat
cat app/build.gradle
```

<div dir="rtl">

3. نسخه را از Gradle و تگ، بستهٔ موجود را با SHA256SUMS و وضعیت انتشار را از Releases و Actions بررسی کن. نسخهٔ فعال کافه‌بازار را جداگانه تأیید کن. اگر خروجی مخزن با کد شاخه هم‌نسخه نیست، ابتدا اختلاف را مستند کن. برگرداندن کل پروژه به یک APK یا سورس قدیمی می‌تواند تغییرات بعدی را از بین ببرد.
4. رفتار فعلی و نتیجهٔ مورد انتظار را به یک آزمون قابل تکرار تبدیل کن. پیش از افزودن تابع جدید، مسیر موجود را از رویداد رابط تا اندروید و پاسخ برگشتی دنبال کن. فقط فایل‌های مرتبط را تغییر بده. تغییرات محلی دیگران، قالب‌بندی نامرتبط، ترتیب تب‌ها و تنظیمات کاربر را حفظ کن.

## مرزهای مهم

- **رابط** در `app/src/main/ui` و `app/src/main/assets` است. ترتیب اسکریپت‌ها را از `index.html` بخوان. فقط فایل تازه‌ای که مستقیماً در WebView بارگیری می‌شود باید در فهرست مجاز MainActivity هم قابل بارگیری باشد. متن‌ها دو زبانه‌اند. راست‌به‌چپ، چپ‌به‌راست، ارقام، دسترس‌پذیری و صفحهٔ کوچک را آزمایش کن.
- **اندروید** در `app/src/main/java/ir/mehdieslami/navachin` است. نام متدهای `@JavascriptInterface`، عملیات `Nava.music`، واحد زمان، نام فیلدهای JSON و مسیر callback را با مصرف‌کننده‌های JS تطبیق بده. دادهٔ وب را در WebView دارای دسترسی به پل جاوا اجرا نکن.
- **ارتقا** به شناسهٔ برنامه، گواهی اصلی، مبدأ WebView، کلیدهای ذخیره‌سازی و شناسهٔ آهنگ وابسته است. برای تغییر قالب، خواندن دادهٔ قدیمی، اجرای دوباره و قطع عملیات را تست کن. برای رفع خطای ارتقا داده‌های کاربر را پاک نکن.
- **انتشار** تغییر کد، انتشار در GitHub و ارسال به بازار سه کار جداگانه‌اند. برای اصلاح متن یا ویژگی، APK، ZIP، هش، تگ، گردش‌کار انتشار و شمارهٔ نسخه را خودکار عوض نکن. تغییر نسخه و انتشار را در محدودهٔ درخواست مالک انجام بده. هیچ کلید خصوصی، رمز، نسخهٔ پشتیبان کلید، فایل مستقل فونت دارای مجوز یا دادهٔ کاربر را وارد Git نکن.

## قبل از تحویل

- برای مستندات، پیوندها، مسیرها، نمایش فارسی و فهرست فایل‌های تغییرکرده را بررسی کن. برای کد، آزمون مرتبط و `gradle :app:assembleDebug` را اجرا کن. در صورت درخواست آزمون دستگاه، همان خروجی مورد بررسی را انتخاب کن. اسکریپت موجود به‌طور پیش‌فرض APK ریشه را نصب می‌کند.
- `git diff --check`، `git diff --cached --check` و تفاوت نهایی با کامیت مبنا را ببین. فقط مسیرهای موردنظر را stage کن. اگر HEAD ریموت تغییر کرد، اختلاف را دوباره بررسی کن و تاریخچه را با force push جایگزین نکن.
- برای نفر بعد ثبت کن چه رفتاری تغییر کرد، کدام فایل‌ها درگیر شدند، داده‌ها چطور حفظ شدند، چه آزمون‌هایی روی کدام خروجی اجرا شدند، کدام آزمون‌ها اجرا نشدند و چه کاری باقی است. برای انتشار، کد نسخه، تگ، هش و نتیجهٔ آزمون ارتقا را هم در راهنمای نگهداری به‌روز کن.

</div>
