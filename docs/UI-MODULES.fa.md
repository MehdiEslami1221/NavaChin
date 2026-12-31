<div dir="rtl">

# ساختار رابط از نسخهٔ ۶.۱.۰

مسیر اصلی `app/src/main/ui/` است. برای یافتن محل تغییر، نام تابع یا مقدار `data-a` را در این پوشه جست‌وجو کنید.

| مسیر | مسئولیت |
|---|---|
| app.js | راه‌اندازی صفحه، زمان‌سنج‌های به‌روزرسانی و اعلام آمادگی به اندروید |
| core | وضعیت مشترک، ورودی‌ها، رویداد کلیک، مسیریابی و ارتباط با ویجت |
| settings | مجوزها، صفحه‌ها، جست‌وجوی تنظیمات و ذخیرهٔ ترجیحات |
| downloads | دریافت تغییرات از اندروید، صف، انتخاب گروهی و ثبت دانلود |
| library | موسیقی گوشی، پوشه‌ها، پلی‌لیست، سابقه، جزئیات و فهرست‌ها |
| search | منابع و فیلترها، نشست، رادار و نمایش نتیجه‌ها |
| player | پخش، خودرو، کاور، جلوه‌ها، ژست‌ها، صدا، زمان و همگام‌سازی |
| ui | باتم‌شیت، راهنما، کنترل‌ها، اسکرول و بازخورد لمس |
| styles | ترتیب قواعد پایه، اجزا و اصلاحات بعدی در order.txt |

## قرارداد اجرا

Gradle در `bundleUi` ورودی‌های `order.txt` را به ترتیب و بدون تبدیل متن در `app/build/generated/navachinAssets` می‌سازد. هر فایل js و css باید دقیقاً یک‌بار در فهرست باشد و با پایان خط تمام شود. دو خروجی app.js و style.css را در پوشهٔ assets دستی ایجاد نکنید. ترتیب شامل محل راه‌اندازی و تقدم قواعد CSS است. فایل‌های جدید منبع، نشانی تازه در WebView ندارند.

این فایل‌ها در یک اسکریپت کلاسیک اجرا می‌شوند. وضعیت سراسری و نام‌های مورد استفادهٔ اندروید مشترک مانده‌اند. تنظیمات ذخیره‌سازی در backup.js پیش از بارگذاری app.js آماده می‌شوند. برای افزودن فرمان، فایل مناسب Actions.js را تغییر دهید. core/click.js ابتدا منطق مشترک پنجره و پخش مجدد را اجرا می‌کند. فقط در صورت ناشناخته بودن فرمان مقدار false برگردانید تا نوبت به بخش بعدی برسد. هر فرمان یک مالک دارد.

کد اصلی موتور جست‌وجو، تم‌ها و ذخیره‌سازی در app/src/main/assets باقی مانده است. در جاوا SourceConnection مسئول اتصال، ClipboardLinks مسئول تشخیص لینک و MainActivity مسئول چرخهٔ عمر، مجوز دسترسی به کلیپ‌بورد و پل Nava است.

## بررسی

</div>

```bash
gradle :app:assembleDebug :app:assembleRelease
node scripts/verify-ui.cjs
# For tests against a packaged build
work=$(mktemp -d)
unzip -q NavaChin.apk 'assets/*' -d "$work"
export NAVA_ASSETS="$work/assets"
node scripts/verify-ui.cjs "$NAVA_ASSETS"
node scripts/search_radar_test.js "$NAVA_ASSETS/"
# Set CHROME to Chromium and install Playwright before running these tests
for test in modules683 settings681 settings682 search678 search_radar; do
  python3 "scripts/${test}_test.py" || exit 1
done
```
