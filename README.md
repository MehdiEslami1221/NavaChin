![NavaChin](docs/banner.svg)

<div dir="rtl">

# نواچین 🎧

برای پر کردن یه فلش موسیقی، چرا باید صد بار روی «دانلود» بزنی؟ لینک صفحه رو به نواچین بده، آهنگ‌هایی که دوست داری انتخاب کن و بقیه‌ش رو بسپار به صف دانلود اندروید.

**[دانلود مستقیم APK](https://raw.githubusercontent.com/MehdiEslami1221/NavaChin/main/NavaChin.apk)** · [نسخه‌ها](https://github.com/MehdiEslami1221/NavaChin/releases) · [گزارش مشکل](https://github.com/MehdiEslami1221/NavaChin/issues)

نسخه آزمایشی ۰٫۱٫۰ برای اندروید ۱۰ به بالا با WebView به‌روز. روی گوشی واقعی هنوز تست نشده. برای شروع با چند آهنگ امتحانش کن.

<img src="docs/home.png" width="290" alt="خانه نواچین">

### از کجا شروع کنم؟

۱. توی «منابع» لینک یه صفحه عمومی HTTPS رو وارد کن. از مرورگر هم می‌تونی لینک رو برای نواچین بفرستی.

۲. توی «کتابخانه» روی اسم آهنگ بزن تا لینک‌هاش رو ببینی یا دسته‌ش رو عوض کنی. با «انتخاب گروهی» تعداد دلخواهت رو مشخص کن. آهنگ‌هایی که تاریخ دارن اول میان.

۳. توی «برای فلش ماشین» کیفیت، پوشه و شماره‌گذاری رو تنظیم کن. تا وقتی فایل‌ها به صف اندروید سپرده بشن برنامه رو باز نگه دار. بعداً از پوشه Music/NavaChin روی فلش کپی‌شون کن.

### جستجو چطور کار می‌کنه؟

اسم خواننده به Apple و Internet Archive فرستاده می‌شه. لینک‌های Apple برای دیدن آلبوم هستن. از آرشیو، حداکثر ۱۲ نتیجه با مجوز کریتیو کامنز یا مالکیت عمومی بررسی می‌شن. اگه نتیجه کم بود، املای انگلیسی اسم یا جستجو در مرورگر رو امتحان کن. مجوز هر اثر رو در صفحه منبع بخون.

برای هر سایت تا ۱۵ صفحه و لینک‌های مستقیم صوتی بررسی می‌شن. صفحه‌های نیازمند ورود یا اجرای جاوااسکریپت ممکنه نتیجه ندن. دسته و کیفیت از عنوان، متن و نشانی حدس زده می‌شن. تشخیص تکراری‌ها بر اساس لینک یا مشخصات آهنگه. مشکل اتصال همیشه به معنی فیلتر بودن نیست.

برنامه حساب کاربری یا سرور اختصاصی نداره. اطلاعات کتابخانه و صف محلی‌ان. آدرس‌ها و عبارت جستجو به سرویس مربوط می‌رسن. لینک خصوصی یا دارای رمز رو وارد نکن. گزینه وای‌فای برای انتقال فایل در دانلود منیجره. جستجو و بررسی اولیه فایل ممکنه اینترنت سیم‌کارت مصرف کنن.

اگه نواچین به کارت اومد، یه ستاره به پروژه بده تا بدونم ادامه‌ش بدم. 💜

**مهدی اسلامی** · [وب‌سایت](https://mehdieslami.ir) · [اینستاگرام](https://instagram.com/mage.code)

</div>

## English

NavaChin is a Persian Android music organizer. Scan public HTTPS music pages, discover albums via Apple, find openly licensed recordings via Internet Archive, group tracks and queue permitted files with Android DownloadManager. The web search button opens your browser. A USB export is a manual copy from Music/NavaChin.

### Build and verify

Use Android Studio with JDK 17, Android SDK 35 and Gradle 8.9. Run `gradle :app:assembleDebug` from the repository root. Output is under `app/build/outputs/apk/debug/`. The debug certificate differs from the distributed APK. The signed preview was packaged locally using Android SDK 34 tools. Run `sha256sum -c SHA256SUMS` and `apksigner verify --print-certs NavaChin.apk` to check the packaged file. Keep release keys outside this repository.

The Java activity hosts bundled HTML/CSS/JS at a locally intercepted origin. Remote pages are parsed as inert HTML. Only use sources that allow automated access and downloads. No access controls are bypassed. Scan depth, metadata accuracy, service availability, and format detection are limited. Playback uses external apps. Device testing is pending.

[MIT license](LICENSE) · [Mehdi Eslami](https://mehdieslami.ir)
