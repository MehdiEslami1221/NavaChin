<div dir="rtl">

# نواچین | تحویل به دستیار بعدی

## نسخهٔ ۶.۹.۲ · ساخت ۷۰۹

[انتشار v6.9.2-build709](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.9.2-build709) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.9.2-build709) · [مبنای ۶.۹.۱ در main](https://github.com/MehdiEslami1221/NavaChin/commit/97ddb80bf39a6c56dd826fec1939ceb38f839252) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53203393811)

از دارایی‌های برنامه فقط `ramadanCrescent.webp` حذف شد. مجوز خواندن همان فایل از فهرست داخلی WebView در `MainActivity.java` کنار رفت. طرح هلال فعلی را `assets/ramadan.js` و `assets/ramadan.css` می‌سازند. تابع `coverSkin` در `ui/library/tracks.js` همچنان نام طرح‌های بازنشسته را هنگام نمایش و بازیابی به `plain` تبدیل می‌کند.

از کد جست‌وجو، توابع قدیمی `rjArtist` و `rjParse`، مقدار بی‌مصرف `r.direct`، شاخه‌های وابسته به مجموعهٔ همیشه خالی `r.collection` و ثابت محلی `zarb` حذف شدند. استخراج عنوان عمومی در `publicQuery`، شناخت آلبوم، فهرست منابع و دانش جست‌وجو حفظ شدند. `sourceOrder13` در آزمون‌های ذخیره‌سازی و تاریخ استفاده می‌شود.

توابع `metaLine`، `row`، `erase`، `coverTip15`، `filterStrip`، `scrollFilter` و `switchFilter` و استایل‌های وابسته به چیدمان‌های قدیمی حذف شدند. کلاس‌های پویای کارت‌های سبک، حالت فشردهٔ آهنگ‌ها، پلی‌لیست و کلید اول صف را حفظ کنید. تغییری در داده‌های کاربر، پل جاوااسکریپت، مجوزهای اندروید یا قرارداد سرور اعمال نشد.

## نسخهٔ ۶.۹.۱ · ساخت ۷۰۸

[انتشار v6.9.1-build708](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.9.1-build708) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.9.1-build708) · [مبنای ۶.۹.۰ در main](https://github.com/MehdiEslami1221/NavaChin/commit/4c07492acae0aa29a9d1d5f6a3d7e27f8f356fe6) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53190980842)

از کارت‌های خانه در `app/src/main/ui/library/tracks.js`، رویداد `discover11` در `library/deviceActions.js` عبارت را به `begin` می‌فرستد. جست‌وجوی فارسی به ترتیب کارت‌ها «پاپ»، «بی کلام»، «محلی»، «سنتی»، «ریمیکس» و «نوحه» است. در انگلیسی، Pop و Traditional به سبک‌های پاپ و سنتی می‌روند. عنوان کارت ششم مداحی یا Maddahi است و برای جست‌وجو نوحه یا Nohe فرستاده می‌شود. در `assets/discovery.js` برای درخواست مستقل نوحه، `musicPlan` واژهٔ مداحی را بین عبارت‌های جایگزین نگه می‌دارد. نام‌های دیگر، شناسهٔ ذخیره‌شدهٔ سبک ۵، سوابق قبلی و قرارداد سرور حفظ شده‌اند.

در `ui/player/timeline.js`، `paintHomeTime` موقعیت میلی‌ثانیه‌ای را از `paintClock` می‌گیرد و نوشته‌ها را فقط با تغییر ثانیه یا مدت قطعه عوض می‌کند. عرض دو زمان از طول کل آهنگ تعیین می‌شود. در `ui/styles/home.css` جلوهٔ نوار به پخش و تم وابسته است. از حرکت دادن شمارنده پرهیز کنید تا زمان با تغییر تعداد رقم هم ثابت بماند. آزمون‌های مرورگر از داده و پل شبیه‌سازی‌شده استفاده می‌کنند. نصب و ارتقا روی گوشی بررسی نشده است.

## نسخهٔ ۶.۹.۰ · ساخت ۷۰۷

[انتشار v6.9.0-build707](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.9.0-build707) · [مبنای اندروید](https://github.com/MehdiEslami1221/NavaChin/commit/c3df265e6291ec39452b4a6c999a2aa0265d9b6f) · [استقرار سرور](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53175523964)

مسیر /share در Manifest فقط روی دامنهٔ navachin.mehdieslami.ir ثبت شده است. پیوند از منوی آهنگ آنلاین در library/details.js به library/trackLinks.js، پل MainActivity و TrackLink.java می‌رسد. برای باز کردن، shared و receive در شروع و ورود دوباره اجرا می‌شوند. پیش از تغییر صف، بررسی فایل صوتی با منبع اصلی انجام می‌شود. در تغییر این بخش، باز شدن فایل محلی، اشتراک‌گذاری خود برنامه، تنظیمات، پخش و قرارداد همگام‌سازی را مستقل نگه دارید.

## نسخهٔ ۶.۸.۶ · ساخت ۷۰۶

[انتشار v6.8.6-build706](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.6-build706) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.8.6-build706) · [مبنای ۶.۸.۵ روی main](https://github.com/MehdiEslami1221/NavaChin/commit/f8d3ef00231550bd46d297f8ad74d2300657a2bf)

در `app/src/main/ui`، تابع `playerExtras` در `player/voice.js` سربرگ و فهرست صف را می‌سازد. `currentJump` باید خارج از عنوان بماند. دکمهٔ بستن از مسیر بازگشت پلیر استفاده می‌کند. نشان‌گذاری از `playerPosition()` و کلید قبلی `nova6.cues` استفاده می‌کند. فیلترهای `library/shelf.js` و `library/shelfActions.js` از همان پنل کتابخانه استفاده می‌کنند و با تغییر فیلتر، متن جست‌وجو و ترتیب انتخابی حفظ می‌شوند. کد پل اندروید و قرارداد داده‌ها تغییر نکرده‌اند.

## نسخهٔ ۶.۸.۵ · ساخت ۷۰۵

[انتشار v6.8.5-build705](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.5-build705) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.8.5-build705) · [مبنای ۶.۸.۴ روی main](https://github.com/MehdiEslami1221/NavaChin/commit/c94c3fae689c53939f78e83607c9a0bd7a997dd7)

در `app/src/main/ui`، `styles/feedback.css` و `ui/feedback.js` کل `.phoneTile` را هدف می‌گیرند. دکمهٔ سه‌نقطه همچنان مستقل است و لمس آن متن را جابه‌جا نمی‌کند. هالهٔ معمولی در بالا و پایین ۵ و در طرفین ۴ پیکسل فاصله دارد. در حالت فشرده، شبکه و انتخاب گروهی، فاصله ۳ پیکسل است. رنگ از تم می‌آید و شدت نشانگر و لمس به‌ترتیب ۳ و ۴٫۵ درصد است. هنگام تغییر ظاهر، ارتفاع ردیف‌های مجازی را حفظ کنید و در هر دو جهت رابط فاصلهٔ لبه تا کاور و منو را بسنجید.

## نسخهٔ ۶.۸.۴ · ساخت ۷۰۴

[انتشار v6.8.4-build704](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.4-build704) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.8.4-build704) · [مبنای ۶.۸.۳ روی main](https://github.com/MehdiEslami1221/NavaChin/commit/d36f7153c227327ec3da72f0445f5c570a0d7675)

در `library/device.js` تابع `phonePrefs` برای تنظیمات خالی یا نامعتبر نمای فهرستی برمی‌گرداند. `core/launch.js` ذره‌بین را بدون کلاس اصلی دکمه می‌سازد و `styles/fields.css` رنگ آن را از تم می‌گیرد.

در `ui/feedback.js` تابع `pressTitle` عنوان اصلی ردیف را پیدا می‌کند. `textPressed` با پایان لمس، لغو، حرکت یا پیمایش پاک می‌شود. در `styles/feedback.css` فاصلهٔ ۳ پیکسل تابع جهت رابط است. تأخیر ۹۰ میلی‌ثانیه‌ای از حرکت متن در لمس‌های سریع جلوگیری می‌کند. گزینه‌های صرفه‌جویی و کاهش حرکت رعایت می‌شوند. دکمه‌های جانبی، نمایش شبکه‌ای، کارت افقی، پلیر، صف پخش و متن آهنگ نباید این حرکت را بگیرند.

## نسخهٔ ۶.۸.۳ · ساخت ۷۰۳

[انتشار v6.8.3-build703](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.3-build703) · [کامیت نسخه](https://github.com/MehdiEslami1221/NavaChin/commit/v6.8.3-build703) · [مبنای ۶.۸.۲ روی main](https://github.com/MehdiEslami1221/NavaChin/commit/10afc36b5c5875c31d47ad7e2a0d599ae454f791)

در `app/src/main/ui` تابع `horizon` در `library/tracks.js` کارت پخش را می‌سازد. `mount` تغییر خواننده را هم بررسی می‌کند. `paintHomeTime` زمان‌های کارت را در هر تغییر ثانیه به‌روز می‌کند. نمایش زمان نامعلوم، مکث و گزینهٔ کاهش حرکت را حفظ کنید. جست‌وجوی خانه و جست‌وجوی اصلی از `searchBar` مشترک و عنوان کتابخانه از سبک `findHead` استفاده می‌کنند.

تنظیمات برای متن از `prefPressed` استفاده می‌کند. حرکت انگشت و لغو لمس آن را پاک می‌کنند. در `library/device.js`، `folderSort` و `folderReverse` در اولین خواندن تنظیمات قبلی از ترتیب سازگار آهنگ‌ها مقدار می‌گیرند. تغییر حالت نمایش پوشه‌ها فقط کش ردیف‌های پوشه را بازسازی می‌کند. `assets/backup.js` فیلدهای جدید و یک تا سه ستون را اعتبارسنجی می‌کند.

## نسخهٔ ۶.۸.۲ · ساخت ۷۰۲

[انتشار v6.8.2-build702](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.2-build702)

مبنای این اصلاح در شاخهٔ `main`، [نسخهٔ ۶.۸.۱ با ساخت ۶۹۷](https://github.com/MehdiEslami1221/NavaChin/commit/31b3fab424fbeba02d64011ba70d3232224e070b) است. برای جلوگیری از تکرار کد ساخت نسخه‌های کنارگذاشته‌شده، `versionCode=702` انتخاب شد.

کلاس `held675` فقط روی ردیف مجاز قرار می‌گیرد. در `app/src/main/ui/ui/feedback.js` رویدادهای ردیف‌های پویا با `closest` تشخیص داده می‌شوند. در `styles/feedback.css` فقط ردیف‌ها لایهٔ رنگی دارند. دکمهٔ داخل ردیف آهنگ لایهٔ دوم ندارد. ردیف‌های تنظیمات با کلاس `pref`، تب‌ها و کنترل‌های مستقل از این قاعده خارج‌اند. وضعیت انتخاب، نشان پخش و تمرکز صفحه‌کلید مستقل‌اند.

در `styles/layout.css` و `assets/themes.css` هالهٔ اضافی هنگام کشیدن نوار پخش و تنظیم شدت جلوه‌ها حذف شده است. در `styles/collections.css` لایهٔ انتخاب تب‌های فهرست پخش حفظ شده است. [آزمون رابط](../scripts/feedback697_test.py) موقعیت‌های گزارش‌شده را با لمس و ماوس بررسی می‌کند. داده‌ها، پل جاوا و قرارداد سرور تغییری ندارند. نصب و ارتقا روی گوشی بررسی نشد.

## نسخهٔ ۶.۸.۱ · ساخت ۶۹۷

[انتشار v6.8.1-build697](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.8.1-build697) · [ساخت اندروید](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53086681797/job/164388580674) · [بررسی بستهٔ امضاشده](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53087195001)

کد رابط در `app/src/main/ui` است. `styles/feedback.css` در `order.txt` بعد از `collections.css` و پیش از `fields.css` قرار دارد. رنگ لمس ردیف‌ها از `--purple` تم می‌آید. `--nc-row-inset` فاصلهٔ ۴ پیکسل در بالا و پایین و ۲ پیکسل از طرفین را برای ردیف‌های معمولی تعیین می‌کند. کادر رنگی درون ردیف است و ارتفاع مورد استفاده در `windowRows` را تغییر نمی‌دهد. نشان فیلترِ فعال در `.filterDot` مستقل از رنگ لمس است.

در `ui/feedback.js` با شروع پیمایش، لغو لمس یا حرکت بیش از ۹ پیکسل، کلاس `held675` پاک می‌شود. در فهرست طولانی، آزمون [پیمایش](../scripts/playlist_scroll_test.py) پیش از لمس منو منتظر `scrollend` می‌ماند. [آزمون رنگ و فاصله](../scripts/feedback697_test.py) هنگام اندازه‌گیری تا پایان حرکت پنجره صبر می‌کند.

در `library/playlists.js` دکمهٔ مشترک `collectionPlay` با رویداد `playList` به ترتیب قبلی از اولین آهنگ شروع می‌کند. [آزمون پلی‌لیست](../scripts/playlists_test.py) ترتیب آهنگ آنلاین و دانلودشده در درخواست پخش را کنترل می‌کند. ساختار ذخیره‌سازی، کد جاوا، سرویس جست‌وجو و داده‌های کاربر تغییری نکرده‌اند. نصب و ارتقا روی گوشی بررسی نشده‌اند.

## نسخهٔ ۶.۸.۰ · ساخت ۶۹۶

مبنا [۶.۷.۰ با کد ۶۹۵](https://github.com/MehdiEslami1221/NavaChin/commit/dc9efaff6509b32c3ec603788d40f60fe867d63d) روی شاخهٔ `main` است. درخت `app` این ساخت `d8bbb14001ea5aa5b4d20d48bb6485caa009adbe` و تگ انتشار آن `v6.8.0-build696` است. پیش از اعلام انتشار، مطابقت تگ با کامیت، شناسهٔ درخت و هش فایل‌های [GitHub Releases](https://github.com/MehdiEslami1221/NavaChin/releases) را بررسی کنید.

مسیرهای زیر نسبت به `app/src/main` هستند.

- در `ui/styles/collections.css` سطح رنگی «منابع» ۳۲ پیکسل و محدودهٔ لمس آن دست‌کم ۴۴ پیکسل است. فاصله از عنوان و تب‌ها در حالت عمودی و افقی جداگانه تنظیم می‌شود.
- در `ui/styles/fields.css` حاشیهٔ ورودی متنی یک پیکسل است. میزان رنگ تم در حالت عادی ۱۷٪ و هنگام تمرکز ۳۸٪ است. حالت کنتراست بالا و رنگ‌های اجباری سیستم مستقل‌اند. `assets/themes.js` برای WebView قدیمی از همان رنگ پردازش‌شدهٔ تم استفاده می‌کند.
- در `ui/library/playlists.js` و `playlistsActions.js`، بخش ساخت برای فهرست خالی باز است و نام تکراری یا خالی در همان کادر خطا می‌گیرد. جست‌وجو در نمای اصلی از پنج پلی‌لیست و در انتخاب مقصد از اولین پلی‌لیست در دسترس است. پلی‌لیست‌های قبلی با همان آرایهٔ `{name, keys}` خوانده می‌شوند. انتخاب از پلیر در `#playerList16` می‌ماند. `ui/core/widgets.js` هنگام پایان دانلود فقط برچسب وضعیت را تغییر می‌دهد تا نام هنرمند حفظ شود.
- `ui/downloads/manager.js` و `queueActions.js` برای وضعیت و تعداد دانلود هم‌زمان از پنجره‌های مشترک استفاده می‌کنند. شمارنده‌های باز هنگام تغییر صف درجا به‌روز می‌شوند. برای جلوگیری از عبور نشانگر از روی فیلترهای دیگر، فقط ردیف‌های نتیجه با `revealPanel` ظاهر می‌شوند. انیمیشن تک‌ردیفی دیگر بخش‌ها در `ui/library/device.js` باقی است. `qSetMode` همچنان مقدار ۰ برای حالت هوشمند و ۱ تا ۵ برای حالت دستی را به `Nava.downloadMode` می‌دهد.
- تغییری در پل جاوا، مجوزها، الگوریتم دریافت، همگام‌سازی سرور، کلیدهای ذخیره‌سازی یا قالب پشتیبان ایجاد نشده است. طراحی هر دو جهت متن و صف‌های بزرگ با دادهٔ ساختگی بررسی شد. نصب ارتقایی، لمس روی دستگاه و انتقال واقعی فایل در این نوبت اجرا نشدند. [روش بررسی](MAINTENANCE.fa.md) و [تغییرات کاربری](releases/v6.8.0-build696.md) را ببینید.

## نسخهٔ ۶.۷.۰ · ساخت ۶۹۵

[انتشار v6.7.0-build695](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.7.0-build695) · [کامیت انتشار در main](https://github.com/MehdiEslami1221/NavaChin/commit/v6.7.0-build695) · [ساخت اندروید](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53037720878/job/164229337074) · [آزمون بستهٔ امضاشده](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53038247512)

مبنا [۶.۶.۰ با کد ۶۹۴](https://github.com/MehdiEslami1221/NavaChin/commit/54a1befe0baf65219602d99f4c1495e932640277) است. درخت `app` با شناسهٔ `a1581ec88952265f125931e488b08fa25c62eafd` در [ساخت آزمایشی](https://github.com/MehdiEslami1221/NavaChin/commit/72c3229a1c1ccb9e3bb6f8d0056715bd101411f5) و نسخهٔ رسمی یکسان است.

شاخهٔ مرجع `main` و نسخهٔ رسمی `versionName=6.7.0` با `versionCode=695` است. در شاخهٔ `verify/filters-layouts-695` خروجی و آزمون‌های پیش از انتشار نگهداری شده‌اند. نسخهٔ آزمایشی جداگانه برای نصب عمومی منتشر نشد.

- جست‌وجو در `ui/search/modes.js` و `ui/styles/collections.css` برای برچسب‌های بلند و صفحهٔ افقی تنظیم شد. `filterPanel` و `sourcePanel` در `assets/nova.js` از پنل مشترک و دکمه‌های ثابت استفاده می‌کنند. پاک کردن فیلتر، عبارت جست‌وجو را نگه می‌دارد.
- در `ui/core/navigation.js` پنجره‌های معمولی با `pop` و صفحه‌های مستقل با `pagePop` ساخته می‌شوند. `detailsPanel` برای پنجرهٔ روی صفحهٔ گوشی از همان `formSheet` استفاده می‌کند. کنترل بستن و کشیدن پنل در `ui/ui/sheets.js` قرار دارد. صفحه‌های اختصاصی پلیر و تأییدهای دسترسی روند خود را دارند.
- `phoneFilters` در `ui/library/collections.js` سه نمای فهرستی، جدولی و فشرده دارد. تغییر نما در `ui/library/device.js` آهنگ ابتدای قسمت قابل‌مشاهده را مبنا قرار می‌دهد. ترتیب و انتخاب‌ها مستقل از تعداد ستون‌های جدول هستند. پشتیبان‌های قبلی بدون فیلد `layout` به نمای فهرستی برمی‌گردند.
- در `ui/downloads/manager.js` هر شش وضعیت حتی وقتی شمارنده صفر است نمایش داده می‌شوند. چیدمان در `ui/styles/queue.css` و `ui/styles/dialogs.css` تعریف شده است. در حالت افقی کوتاه، انتخاب گروهی و کنترل دانلود هم‌زمان در ستون خلاصه قرار می‌گیرند.

مسیرها نسبت به `app/src/main` هستند. رابط جاوا، قرارداد سرور، مجوزهای اندروید و منطق دریافت آهنگ تغییری نکرده‌اند. بررسی روی دستگاه واقعی و نصب روی نسخهٔ قبلی انجام نشد. [یادداشت انتشار](releases/v6.7.0-build695.md) و [دستور آزمون](MAINTENANCE.fa.md) جزئیات را دارند.

## نسخهٔ ۶.۶.۰ · ساخت ۶۹۴

[انتشار v6.6.0-build694](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.6.0-build694) · [کامیت انتشار](https://github.com/MehdiEslami1221/NavaChin/commit/v6.6.0-build694) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/53022712608)

مبنای این نسخه [۶.۵.۰ با کد ۶۹۳](https://github.com/MehdiEslami1221/NavaChin/commit/639657c6a02ab83e571ee1da4a955eb3fb592590) است. شناسهٔ درخت `app` در [کامیت آزمون](https://github.com/MehdiEslami1221/NavaChin/commit/7181edb290423981f7dad627c6da10be26bf4eab) و نسخهٔ رسمی `69aff2b8ae1705460948438b4379833007fbea0f` است.

برای بازتولید مسئلهٔ عنوان، داده‌های آزمون `scripts/recordings694_test.py` یک قطعه با دو کیفیت، پیشنهادهای جانبی و یک صف سراسری ۲۰تایی می‌سازند. قبل از اصلاح، ۲۲ ردیف به دست می‌آمد. اکنون یک ردیف با دو کیفیت برمی‌گردد. در فهرست چندقطعه‌ای، نام و خوانندهٔ هر ضبط باید جدا بمانند. برچسب عمومی صفحه و اشارهٔ صرف به پیانو دلیل کافی برای بی‌کلام بودن هر ردیف نیستند. عنوان‌هایی که کاربر قبلاً در کتابخانه یا دانلودها نگه داشته است بازنویسی نمی‌شوند.

در هر دو تب جست‌وجو، مدیریت منابع در سربرگ است. فیلترهای نتایج از تنظیمات منابع جدا هستند. دکمهٔ تعداد آهنگ‌ها، ترتیب را تغییر می‌دهد. در فهرست پخش‌کننده، `shelf.js` و `shelfActions.js` جست‌وجو، پنج فیلتر و گزینه‌های گروهی را مدیریت می‌کنند. عملکرد پخش تمام‌صفحه و ماشین را از صفحهٔ فهرست جدا نگه دارید.

در محرم، میان‌برهای خانه، نشان پخش و میکروفون از رنگ اصلی تم استفاده می‌کنند. رنگ تزئینات و تصویر اصلی کاور مستقل است. برای بررسی تم‌ها، فارسی و انگلیسی، فیلتر ترکیبی، انتخاب و کار در عرض کم، `scripts/collections694_test.py` را اجرا کنید. در [راهنمای نگهداری](MAINTENANCE.fa.md) روش اجرای آزمون‌ها و مشخصات نسخه آمده است.

## نسخهٔ ۶.۵.۰ · ساخت ۶۹۳

[انتشار v6.5.0-build693](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.5.0-build693) · [کامیت انتشار در main](https://github.com/MehdiEslami1221/NavaChin/commit/v6.5.0-build693) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52995301910)

مبنای این نسخه [۶.۴.۲ با کد ۶۹۲](https://github.com/MehdiEslami1221/NavaChin/commit/488571fe5135bf4fdaafaa8a297226a81f6f7320) است. درخت `app` در نسخهٔ رسمی و [کامیت آزمون](https://github.com/MehdiEslami1221/NavaChin/commit/7ec023adf0cc0f7ac6b6359651f3b2453477db81) یکسان است و شناسهٔ آن `6feb9d058e9feebae3de8816995a94d49fd6fdcc` است.

- مسیر `phoneMusic` از خانه و `openDeviceTab` به صفحهٔ غیرمودال گوشی می‌رسند. `syncPhoneNav` همان نوار پایین را نگه می‌دارد. مسیر انتخاب پلی‌لیست را هنگام بازگشت از پلیر بررسی کنید. در جست‌وجو تغییر تب با لمس عنوان و صفحه‌کلید انجام می‌شود.
- در `app/src/main/ui/library/device.js` کنترل پخش و تصادفی بالای ردیف‌ها هستند. انتخاب چند آهنگ، سربرگ را به شمارندهٔ انتخاب و عملیات گروهی تغییر می‌دهد. تنظیم مدت و حجم و گروه‌بندی از دکمهٔ کنار جست‌وجو باز می‌شود. کاهش ارتفاع فهرست با افزودن نوار ثابت پایین، ردیف‌های قابل مشاهده را کم می‌کند.
- در `library/collections.js` و `library/collectionsActions.js` جست‌وجو، فیلترها، مرتب‌سازی و عملیات گروهی ساخته و اجرا می‌شوند. `search/results.js` فقط در مسیر ۴ نوار فشردهٔ کتابخانه را می‌سازد. `search/filters.js` سبک را با سایر فیلترها ترکیب می‌کند و `library/shelfActions.js` انتخاب خواننده را بدون پاک کردن جست‌وجو و آلبوم عوض می‌کند. در `app/src/main/assets/nova.js` فیلتر کتابخانه جدا از پیکربندی منابع جست‌وجو اعمال می‌شود. `libraryGenre` وضعیت موقت رابط است و در `core/navigation.js` پاک می‌شود.
- ظاهر مشترک در `styles/collections.css` و ترتیب بارگیری در `order.txt` است. رابط از رنگ‌ها، ابعاد و فونت داخلی برنامه استفاده می‌کند. داده، مجوز، جست‌وجوی آنلاین و پروتکل V5 تغییری ندارند. برای جزئیات آزمون و محدودیت‌ها [راهنمای نگهداری](MAINTENANCE.fa.md) را ببینید.

## نسخهٔ ۶.۲.۱ · ساخت ۶۸۷

[انتشار v6.2.1-build687](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.2.1-build687) · [کد نسخه](https://github.com/MehdiEslami1221/NavaChin/tree/v6.2.1-build687) · [راهنمای رمضان](RAMADAN.fa.md) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52956410442)

مرجع اندروید `main` است. این تغییر بر اساس `v6.2.0-build686` در `544b91b534fb3ffd4d13268591413ec52a7aa9aa` انجام شد. [کد ساخت](https://github.com/MehdiEslami1221/NavaChin/commit/5babe4336f627b8e16fe34a786334a429d8585bb) در شاخهٔ `preview/ramadan-visual-687` همان درخت برنامهٔ نسخهٔ نهایی را دارد. خروجی امضاشده در تگ انتشار است.

- در ساخت ۶۸۶، مسیر انتخاب گزینه در `ui/sheets.js` هنگام باز بودن پنجرهٔ تم متوقف می‌شد. مالک خواست کل قابلیت اوقات شرعی حذف شود. تغییر آزمایشی انتخاب شهر وارد نسخهٔ نهایی نشد و مسیر عمومی فهرست‌ها حفظ شده است.
- کارت زمان و انتخاب شهر و اصلاح تاریخ، شمارش معکوس، هشدارها، دسترسی اجرای پس از راه‌اندازی گوشی، مکث در `Player` و چهار متد پل جاوا حذف شدند. کلاس‌های `RamadanClock` و `RamadanAlarms` و آزمون محاسبهٔ اوقات حذف شدند.
- در `app/src/main/assets/ramadan.js` و `ramadan.css` جلوهٔ خودکار با ساعت گوشی و تقویم قمری محلی و چهار نمای دستی باقی مانده‌اند. طرح غروب همان شناسهٔ قدیمی را دارد. `themes.js` تنها انتخاب‌های بصری رمضان را به پشتیبان می‌دهد.
- `app/src/main/ui/core/launch.js` سه فیلد قدیمی را حذف می‌کند. `library/tracks.js` کارت اضافی نمی‌سازد. `settings/access.js` به اعلان مناسبتی دسترسی ندارد. `MainActivity.retireReminders686` توکن قبلی را فقط با `FLAG_NO_CREATE` جست‌وجو و لغو می‌کند.
- تنظیمات پخش، فایل‌های صوتی، تایمر خواب، اعلان رسانه و دانلود، جست‌وجو و قرارداد V5 حفظ شده‌اند. نصب و ارتقا روی اندروید و پاک‌سازی یادآور روی گوشی بررسی نشده‌اند.

## نسخهٔ ۶.۲.۰ · ساخت ۶۸۶

[انتشار v6.2.0-build686](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.2.0-build686) · [کد نسخه](https://github.com/MehdiEslami1221/NavaChin/tree/v6.2.0-build686) · [راهنمای رمضان](RAMADAN.fa.md) · [ساخت و آزمون](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52951839546)

مبنای این تغییر، نسخهٔ ۶.۱.۲ روی `main` در کامیت `ba754ad163c48df2f1f46cecd1edf181c0a749a2` است. شاخهٔ `preview/ramadan-686` در کامیت `70e2978af87ee47fd798d9891852fdbd8aa8d7cd` کد برنامه را برای ساخت و آزمون نگه می‌دارد. برای دریافت بستهٔ امضاشده از تگ انتشار استفاده کنید. در پیش‌نمایش، APK ریشه مربوط به نسخهٔ مبناست.

- با انتخاب تم رمضان، صحنهٔ خودکار با ساعت و تقویم قمری شهر عوض می‌شود. پیش‌فرض تهران است. انتخاب دستی چهار صحنه، تاریخ و زمان را تغییر نمی‌دهد.
- `themes.js` انتخاب‌های موقت را تا اعمال نهایی حفظ می‌کند. `ramadan.js` پیش‌نمایش، کارت اوقات اختیاری و قاب پلیر را مدیریت می‌کند. رنگ و حرکت در `ramadan.css` از حالت روشن و تیره، کاهش حرکت، گرمای گوشی و حالت ماشین پیروی می‌کنند.
- `RamadanClock` و `RamadanAlarms` از راه چهار متد جدید `MainActivity.Bridge` به صفحهٔ داخلی متصل‌اند. دریافت مختصات از گوشی یا سرور لازم نیست. `Player.pulse` با تنظیم جداگانه فقط پخش نواچین را مکث می‌کند.
- تنظیمات قدیمی ظاهر قابل خواندن‌اند. کلیدهای تازهٔ `ramadanCity`، `ramadanScene`، `ramadanShift` و `ramadanTimes` همراه تم ذخیره می‌شوند. اعلان سحر، اعلان افطار و مکث به‌طور پیش‌فرض خاموش‌اند و برای هر نصب جدا می‌مانند. منطق جست‌وجو، بانک موسیقی و قرارداد V5 تغییری ندارند.

ساخت Gradle و آزمون‌های بدون دستگاه موفق بودند. آزمون مرورگر با فایل‌های خروجی Release و پل شبیه‌سازی‌شده انجام شد. تحویل اعلان، مکث واقعی، نصب و ارتقا روی اندروید و وضعیت بازار بررسی نشدند.

## نسخهٔ ۶.۱.۰ · ساخت ۶۸۳

[راهنمای ماژول‌ها](UI-MODULES.fa.md) · [انتشار v6.1.0-build683](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.1.0-build683)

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

## نسخهٔ ۶.۰.۴۵ با کد ساخت ۶۷۸ در شاخهٔ اصلی

[ریلیز v6.0.45-build678](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.45-build678) · [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.45-build678) · [هش فایل‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.45-build678/SHA256SUMS)

مبنای تغییرات تگ `v6.0.44-build677` در کامیت `04a59e3deb383a4429ce60c958f266ffa61879f0` است. [آزمون‌ها و راهنمای ساخت](SEARCH-678.fa.md) را همراه [تغییرات کاربر](releases/v6.0.45-build678.md) و [جزئیات فنی](MAINTENANCE.fa.md) ببین. شناسه‌های منابع، تنظیمات و شناسهٔ برنامه حفظ شده‌اند. عبارت جست‌وجوی آنلاین به منابع انتخاب‌شده ارسال می‌شود. جست‌وجو، همگام‌سازی V5 را فراخوانی نمی‌کند. نصب و ارتقا روی دستگاه آزمایش نشده‌اند.

## مبنای توسعه

**از آخرین `main` شروع کن.** برای بازتولید ایراد گزارش‌شده در فایل منتشرشده، از تگ همان فایل در یک مسیر جدا استفاده کن. هر دو مرحلهٔ جست‌وجو و یادگیری V5 در نسخهٔ اصلی وجود دارند. شروع دوباره از شاخهٔ پیش‌نمایش، بخشی از کد منتشرشده را کنار می‌گذارد.

[مخزن اصلی](https://github.com/MehdiEslami1221/NavaChin) · [دستورهای مخزن](../AGENTS.md) · [راهنمای نگهداری](MAINTENANCE.fa.md) · [جست‌وجو و ارتباط V5](ANDROID-V5-641.fa.md) · [موسیقی گوشی](OFFLINE-605.fa.md)

در ساخت ۶۷۵ بازخورد لمس گزینه‌های دانلود و آهنگ، کارت‌های افقی خانه و جستجو و فیلترها در app.js و style.css تغییر کرد. کلاس held675 با رها شدن انگشت، لغو لمس یا شروع پیمایش پاک می‌شود. داده‌ها و تنظیمات تغییری نکردند.

در ساخت ۶۷۴ حالت بهار با springScene در Themes.clean برای تنظیمات و پشتیبان ذخیره می‌شود. مقادیر clock، blossom، meadow و sunset معتبرند. تنظیمات قدیمی از ساعت گوشی استفاده می‌کنند. در themes.js رسم شکوفه، گلبرگ و پروانه در warmSeason انجام می‌شود و رنگ‌ها در themes.css قرار دارند.

در ساخت ۶۷۳ حالت پاییز با autumnScene در Themes.clean برای تنظیمات و پشتیبان ذخیره می‌شود. مقادیر clock، golden، rainy و night معتبرند. تنظیمات قدیمی از ساعت گوشی استفاده می‌کنند. در themes.js رسم بخار و برگ‌ها روی بوم موجود انجام می‌شود و رنگ‌ها در themes.css قرار دارند.

در ساخت ۶۷۲ رنگ‌های تابستان نارنجی و لیمویی و رنگ‌های بهار سبز و صورتی شدند. در themes.css رنگ‌های پنج بازهٔ روز و نمونهٔ انتخاب فصل تغییر کردند. در themes.js جلوه‌های پلیر و پیش‌نمایش از همان رنگ‌ها استفاده می‌کنند. تنظیمات و داده‌ها تغییر نکردند.

در ساخت ۶۷۱ رنگ و حرکت بهار و تابستان در themes.js و themes.css تغییر کردند. summerScene در Themes.clean برای تنظیمات و پشتیبان اعتبارسنجی می‌شود. گزینه‌های قدیمی به ساعت گوشی برمی‌گردند. [آزمون فصل‌ها](../scripts/seasons671_test.html) را همراه آزمون زمستان اجرا کن.

در ساخت ۶۷۰ جلوه‌های زمستان در themes.js و themes.css تغییر کردند. پردازش بارش در animateSeason انجام می‌شود. در حالت کم‌مصرف حسگر تکان، مه و یخ گوشه‌ها خاموش‌اند. داده‌ها و تنظیمات کاربر تغییر نکردند.

در ساخت ۶۶۹ [اعلان پخش](PLAYER-NOTIFICATION.fa.md) جهت هر سطر را جدا تعیین می‌کند. نام برنامه جای خواننده نمی‌آید. فقط نسخهٔ محو کاور به پنل رسانه می‌رسد.

**در ساخت ۶۶۶** [تصویر اعلان](PLAYER-NOTIFICATION.fa.md) در نشست، تصویر بزرگ اعلان و سربرگ دستگاه‌های قدیمی عرضه می‌شود. برای کارت‌های افقی، `row13` و `pickLabels` در app.js و قواعد `.pickCopy` در style.css را با [آزمون کارت‌ها](../scripts/pick_labels_test.js) بخوان. فعال کردن نمایش منابع، زیرنویس این کارت‌ها را تغییر نمی‌دهد.

**در ساخت ۶۶۵** [اعلان](PLAYER-NOTIFICATION.fa.md)، [متن آهنگ](LYRICS.fa.md) و [پیشرفت دانلود](DOWNLOADS.fa.md) به‌روز شدند. جهت رابط برنامه و جهت پنل سامسونگ ممکن است متفاوت باشند. برای پاک‌سازی داده‌های نمایشی مسیرهای `NoticeLabels.clean`، `clean15`، `firstLabel`، `lyricQuery` و `rankLyrics` را با هم بررسی کن. فعالیت جدید، مجوز یا جریان صوتی دیگری برای اعلان ایجاد نشده است.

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

آخرین بررسی این سند در ۳۰ دسامبر ۲۰۲۶ انجام شد. اگر تگ یا کد جدیدتری می‌بینی، ابتدا اختلاف را بخوان. شناسهٔ کامیت مستندات می‌تواند از تگ انتشار جلوتر باشد.

| مرجع | وضعیت ثبت‌شده |
| --- | --- |
| نسخهٔ رسمی GitHub | [۶.۰.۴۱ با کد ساخت ۶۷۴](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.41-build674) و [کامیت تگ](https://github.com/MehdiEslami1221/NavaChin/commit/v6.0.41-build674) |
| مبنای ادغام | ساخت ۶۷۳، درخت app ساخت ۶۷۴ برابر 3f00c99de655ad59a49303612f888716d338f67c است. |
| خروجی و شواهد | [یادداشت نسخه](releases/v6.0.41-build674.md) · [هش‌ها](https://github.com/MehdiEslami1221/NavaChin/blob/v6.0.41-build674/SHA256SUMS) · [ساخت Debug و Release](https://github.com/MehdiEslami1221/NavaChin/actions/runs/52745038132) · [گردش‌کار انتشار](https://github.com/MehdiEslami1221/NavaChin/actions) |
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
git diff --stat v6.0.41-build674 origin/main
git log --oneline v6.0.41-build674..origin/main
git ls-remote origin refs/heads/main refs/heads/experimental/navachin-cloud-sync
cat app/build.gradle
sha256sum -c SHA256SUMS
```

<div dir="rtl">

بررسی هش فقط سلامت APK و ZIP ریشه را نسبت به فایل هش می‌سنجد. برای اثبات ارتباط با انتشار، تگ، فایل هش همان تگ، شناسه و گواهی را هم بررسی کن. برای مطالعهٔ سرور، پس از واکشی شاخهٔ مربوط از `git show origin/experimental/navachin-cloud-sync:cloudflare/v5.mjs` استفاده کن. شاخهٔ کاری اندروید را به شاخهٔ سرور تغییر نده.

## ۲. کدام نسخه را ادامه بدهم؟

| خروجی | مرجع و کاربرد |
| --- | --- |
| اصلی قبلی | [ساخت ۶۷۳](releases/v6.0.40-build673.md) |
| پیش‌نمایش نخست و دوم | شاخهٔ [experimental/android-v5-local-search](https://github.com/MehdiEslami1221/NavaChin/tree/experimental/android-v5-local-search) تا `1952936` شامل [اتصال نخست](ANDROID-V5.fa.md) و [آزمون منابع در ساخت دوم](ANDROID-V5-FIELD.fa.md) است. نسخهٔ دانش ۶ و ۳۵ میزبان در گزارش دوم، مشاهدهٔ همان آزمون‌اند. |
| پیش‌نمایش فاز دوم | [گزارش P2](ANDROID-V5-PHASE2.fa.md) دربارهٔ فایل debug با نام NavaChin · V5 P2 است. `experimental/android-v5-page-health` نام شاخهٔ محلی بود. [کد d33bf59](https://github.com/MehdiEslami1221/NavaChin/commit/d33bf59aa716199859236eb535de9a9bddc7b85a) و [سند 71217aa](https://github.com/MehdiEslami1221/NavaChin/commit/71217aa2b7b26b660bbb70c0bdd161651ade4684) در GitHub همان محتوای کامیت‌های محلی `d498b87` و `f014af1` را دارند. |
| پیش‌نمایش فینگلیش | `feature/finglish-search` شاخهٔ محلی بود. APK آزمایشی ۶.۰.۸ با پسوند `.finglish` و برچسب NavaChin · Finglish دادهٔ مستقل دارد. نصب نسخهٔ رسمی آن را جایگزین نمی‌کند. |
| پیش‌نمایش Search | [شاخهٔ جست‌وجو](https://github.com/MehdiEslami1221/NavaChin/tree/feature/offline-music-intent) با برچسب NavaChin · Search و پسوند `.searchpreview` برای آزمایش مستقل ساخته شد. بستهٔ رسمی داده‌های آن را وارد نمی‌کند. |
| پیش‌نمایش رابط | [NavaChin · UI](UI-PREVIEW-643.fa.md) با پسوند `.uipreview` نصب مجزایی است. |
| پیش‌نمایش اعلان | `ir.mehdieslami.navachin.noticepreview` نصب جداگانه داشت. نسخهٔ رسمی، جهت و اندازهٔ کاور سامسونگ، پاک‌سازی متن، وزن نوشته‌های پلیر و نوار دانلود را بعد از بازخورد اصلاح کرد. |
| نسخهٔ جاری | [۶.۰.۴۱، ساخت ۶۷۴](https://github.com/MehdiEslami1221/NavaChin/releases/tag/v6.0.41-build674) با [باغ بهاری](releases/v6.0.41-build674.md) |

با `git diff v6.0.41-build674..origin/main -- app NavaChin.apk NavaChin.zip SHA256SUMS` برابری بسته و کد را بررسی کن. برای توسعهٔ جدید از شاخهٔ اصلی به‌روز شاخه بگیر. اگر تغییرات کاربر از قبل روی شاخه‌ای در حال توسعه است همان کار را حفظ کن. برای خطای نسخهٔ منتشرشده، نسخهٔ برنامه، شمارهٔ دانش، مدل گوشی، Android و مسیر بازتولید را جدا ثبت کن. از کاربر تاریخچهٔ شنیدن، فایل کلید یا متن خصوصی جست‌وجو نخواه.

برای جزئیات قدیمی‌تر، [سابقهٔ ۶.۰.۷ و پیش‌نمایش‌های رابط ۸ و ۹](https://github.com/MehdiEslami1221/NavaChin/blob/b777562dfe5973fbe6d42be5a1b09a9f8ad708ff/docs/AI-HANDOFF.fa.md) و بخش‌های تاریخی راهنمای نگهداری را ببین.

## ۳. نقشهٔ برنامه

برنامه یک ماژول اندرویدی با Java و WebView محلی دارد. در [AndroidManifest.xml](../app/src/main/AndroidManifest.xml) ورودی‌ها، سرویس‌ها، مجوزها و ویجت‌ها و در [MainActivity.java](../app/src/main/java/ir/mehdieslami/navachin/MainActivity.java) راه‌اندازی، پل `Nava` و فهرست مجاز دارایی‌ها را ببین.

در [index.html](../app/src/main/assets/index.html) ترتیب بارگذاری از `discovery.js` به `finglish-data.js`، `finglish.js`، `pulse.js`، `nova.js`، `finder.js`، `reader.js`، `knowledge.js`، `ramadan.js`، `themes.js` و `backup.js` می‌رسد. `app.js` از قبل دریافت می‌شود، اما اجرای آن را `backup.js` پس از تلاش برای آماده‌سازی ذخیره‌سازی آغاز می‌کند. آن را دوباره با تگ اسکریپت وارد نکن. دارایی جدید باید از مسیر محدود WebView در دسترس باشد.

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
| ظاهر و ویجت | [themes.js](../app/src/main/assets/themes.js)، [ramadan.js](../app/src/main/assets/ramadan.js)، `ramadan.css`، `themes.css`، `style.css` و `Artwork` برای ظاهر. `Widgets`، `Exit`، `CarLibrary` و [res/xml](../app/src/main/res/xml) برای ورودی‌ها و کنترل‌های بیرون برنامه. از `L`، `num`، `translateNumbers` و اجزای فعلی استفاده کن. |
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

ساخت رسمی ۶۷۴ با JDK 17، Gradle 8.9، Android Gradle Plugin 8.7.3 و Android SDK 35 انجام شد. دستورات زیر برای ریشهٔ کلون سالم با فایل‌های تأییدشدهٔ همان انتشار است. در صورت داشتن مجوز فونت و نبود نسخهٔ محلی، آن را فقط در محیط ساخت از APK تأییدشده استخراج کن. فونت مستقل را به Git اضافه نکن.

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
| فایل رسمی ۶۷۴ | ساخت Debug و Release، امضا و بررسی فونت | آزمون دستگاه و ارتقا اجرا نشد. |
| فایل رسمی ۶۶۵ | ساخت Debug و Release، امضای همسان با ۶۶۴، تراز، مجوزها، فونت و دارایی‌ها، برابری ZIP، آزمون جاوا برای نام و زمان و آزمون جست‌وجوی متن با دادهٔ ساختگی | بررسی نصب، ارتقا، ظاهر اعلان در پنل و قفل گوشی، بلوتوث و کنترل‌های پخش روی دستگاه انجام نشد. |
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

فقط در صورت درخواست انتشار، [مراحل ساخت رسمی](MAINTENANCE.fa.md) را اجرا کن. گردش‌کار فعلی برای push عادی روی `main` کارهای ساخت و شبیه‌ساز دارد. اگر فقط فایل‌های راهنما را منتشر می‌کنی و آزمون دستگاه درخواست نشده، مانند کامیت مستندات `b777562` می‌توانی از `[skip ci]` در پیام همان کامیت استفاده کنی. در گردش‌کار ۶۷۴ شرط `github.event.before` روی سر قبلی main یعنی `497df25` تنظیم شده است. این شناسه لزوماً والد مستقیم کامیت انتشار نیست. اجرای دستی این گردش‌کار ریلیز نمی‌سازد. هیچ‌وقت کلید، رمز، فایل پشتیبان کاربر یا متن گزارش واقعی را به Git، Actions یا مدارک عمومی وارد نکن.

## متن آماده برای گفت‌وگوی بعدی

> توسعهٔ NavaChin را از آخرین وضعیت واقعی مخزن MehdiEslami1221/NavaChin ادامه بده. ابتدا AGENTS.md، docs/AI-HANDOFF.fa.md و بخش مرتبط docs/MAINTENANCE.fa.md را بخوان. برای جست‌وجو، docs/FINGLISH.fa.md و docs/ANDROID-V5-641.fa.md را بخوان. اگر تغییر به قرارداد سرور مربوط است کد همان شاخه را هم بررسی کن. وضعیت main، تگ رسمی، تفاوت سورس و خروجی، شاخهٔ در حال کار و تغییرات محلی را قبل از ویرایش مشخص کن. داده‌ها، شناسه، امضا و عملکرد بخش‌های دیگر را حفظ کن. اگر کد را تغییر دادی، برنامه را بساز و آزمون‌های مرتبط را بدون گوشی اجرا کن. تست گوشی و شبیه‌ساز با خودم است. گزارش‌های آزمایشی را فقط در محیط ساختگی اجرا کن. تغییر نسخه و انتشار فقط با درخواست صریح من باشد. در پایان نتیجه، محدودیت‌ها و تغییر مستندات را گزارش کن.
>
> درخواست این نوبت من …

</div>
