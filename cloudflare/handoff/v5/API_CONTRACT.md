# قرارداد نواچین V5

POST https://navachin.mehdieslami.ir/v5/sync بدون پارامتر، Content-Type برابر application/json، حداکثر ۴۰۹۶ بایت UTF-8. سه درخواست جایگزین در زیر آمده‌اند. عدد window نمونه است و باید از آخرین پاسخ و بازهٔ جاری گرفته شود. هرگز items و event را مخلوط نکن.

```json
{"version":0}
```
```json
{"version":2,"consent":true,"window":1486,"key":"0123456789abcdef0123456789abcdef","event":{"host":"gisomusic.com","kind":"structure","attempts":4}}
```
```json
{"version":2,"consent":true,"window":1486,"key":"0123456789abcdef0123456789abcdef","items":[{"host":"gisomusic.com","genre":"pop","hits":15,"trials":18}]}
```

version شمارهٔ دانش اعمال‌شدهٔ V5 است. اولین اتصال و درخواست بازسازی کامل مقدار صفر دارند. نسخهٔ V4 محلی را گزارش نکن. key عدد تصادفی رمزنگارانهٔ ۱۶ بایتی با ۳۲ رقم hex کوچک، مشترک در یک بازه و تعویض در بازهٔ بعد است. window برابر floor(unixSeconds/1209600) است.

- 200 با بدنهٔ {kid,algorithm,payload,signature} مطابق SECURITY.md. دادهٔ امضاشده کامل یا تغییرات است. نمونهٔ ساختاری تغییرات پس از بررسی امضا برابر {"schema":5,"version":3,"base":2,"changes":{"ageDays":14}} است.
- 204 بدون بدنه یعنی همین نسخه جاری است. 409 یعنی نسخهٔ دستگاه جلوتر است، نسخه را پایین نیاور. 400/405/415 درخواست را اصلاح کن. 503 یا اختلال شبکه دانش سالم را حفظ کند.
- X-Knowledge-Version و X-Feedback-Window برای هماهنگی هستند. X-Report-Status مستقل از نتیجهٔ دریافت است. none یعنی گزارشی نبود، received و duplicate صف همان دسته را می‌بندند. paused ارسال را متوقف می‌کند. limited و retry به تعویق می‌اندازند. refresh یعنی فقط دادهٔ معتبر جاری را پس از تطبیق نسخه و بازه دوباره جمع‌بندی کن. دادهٔ قدیمی را به عنوان آزمون نسخهٔ تازه نفرست.
- items یک تا هشت ردیف متمایز دارد. trials بین ۱۲ تا ۱۰۰۰ و hits از صفر تا trials صحیح است. برای هر host فعال حداکثر یکی از genre و metric در هر ردیف وجود دارد. یک بستهٔ آماری برای هر کلید در بازهٔ ۱۴ روزه پذیرفته می‌شود.
- event فقط host فعال، kind و attempts صحیح ۳ تا ۱۰۰۰ می‌گیرد. انواع structure، empty، timeout، dns، restricted، rate، server، recovered، regression و دو نوع redirect و discover مجازند. فقط برای دو نوع آخر candidate لازم است، فقط نام دامنهٔ جدید کوچک و بدون مسیر. یک رخداد برای هر کلید و منبع در روز UTC ثبت می‌شود. کل سامانه حداکثر ۲۰۰ رخداد روزانه می‌پذیرد. هیچ متنی از کاربر ارسال نشود.

## گزارش ساختاری اختیاری

قرارداد کامل POST /v5/structure و نمونهٔ JSON در [راهنمای گزارش ساختاری](ANDROID_STRUCTURE_PROMPT.fa.md) آمده است. سقف سرور روزانه ۱۰۰ گزارش در مجموع و یک گزارش برای هر کلید، منبع و نوع در روز UTC است. این مسیر جدا از sync است و روی سازگاری نسخه‌های قبلی اثر ندارد.
