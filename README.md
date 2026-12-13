# DOROVA — Next.js starter

این پوشه نسخه‌ی شروع مهاجرت DOROVA از HTML مستقل به Next.js است. ظاهر اصلی (پس‌زمینه تیره، صورتی/یاسی، سبز نعنایی، فونت Vazirmatn و چیدمان راست‌چین) حفظ شده و فرم تولید محتوا برای اتصال واقعی به Hugging Face آماده شده است.

## پیش‌نیاز
- Node.js نسخه 20 یا بالاتر
- حساب GitHub
- حساب Vercel
- حساب Hugging Face با دسترسی به Inference Providers
- پروژه Supabase (برای ورود و ذخیره ابری)

## اجرای محلی
1. این پوشه را دانلود و از حالت ZIP خارج کن.
2. در ترمینال همین پوشه اجرا کن:
   ```bash
   npm install
   ```
3. فایل `.env.example` را کپی کن و نام کپی را `.env.local` بگذار.
4. مقادیر زیر را در `.env.local` وارد کن:
   - `HF_TOKEN`: توکن Hugging Face با دسترسی لازم برای Inference Providers
   - `HF_MODEL_ID`: شناسه مدلی که در Hugging Face و در بخش Inference Providers برای حسابت در دسترس است
   - `NEXT_PUBLIC_SUPABASE_URL`: آدرس پروژه Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: کلید publishable/anon پروژه Supabase
5. اجرا:
   ```bash
   npm run dev
   ```
6. مرورگر را در `http://localhost:3000` باز کن.

## تنظیم Hugging Face
این نسخه از مسیر OpenAI-compatible در `https://router.huggingface.co/v1/chat/completions` استفاده می‌کند. مدل باید واقعاً از طریق Inference Providers برای حساب تو قابل اجرا باشد. شناسه مدل و دسترسی ارائه‌دهنده‌ها ممکن است تغییر کند؛ در Hugging Face بخش Inference Providers یک مدل فعال انتخاب کن و همان شناسه را در `HF_MODEL_ID` قرار بده.

**رایگان بودن تضمین‌شده یا نامحدود نیست.** دسترسی، سهمیه، صف، سرعت و هزینه احتمالی به حساب، مدل و ارائه‌دهنده وابسته است. اگر خطای 401/403 دیدی توکن و دسترسی را بررسی کن؛ خطای 404/400 معمولاً می‌تواند به شناسه یا سازگاری مدل مربوط باشد؛ خطای 429 یعنی محدودیت یا سهمیه.

## تنظیم Supabase
1. در Supabase یک پروژه بساز.
2. از Project Settings > API آدرس پروژه و کلید public/anon را بردار.
3. مقادیر را در `.env.local` قرار بده.
4. محتوای `supabase/schema.sql` را در SQL Editor اجرا کن.
5. در Authentication > URL Configuration آدرس لوکال و دامنه Vercel را به Redirect URLs اضافه کن.
6. برای تست ثبت‌نام، تنظیم تأیید ایمیل Supabase را مطابق نیازت تنظیم کن.

## انتشار در GitHub و Vercel
1. یک Repository جدید در GitHub بساز.
2. فایل‌های این پوشه را در ریشه Repository قرار بده و commit/push کن.
3. در Vercel گزینه Add New > Project را بزن و Repository را Import کن.
4. در تنظیمات پروژه Vercel، Environment Variables را برای Production (و در صورت نیاز Preview) اضافه کن:
   - `HF_TOKEN`
   - `HF_MODEL_ID`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Deploy را اجرا کن. بعد از هر تغییر در GitHub، Vercel می‌تواند به‌صورت خودکار Deploy جدید انجام دهد.

## امنیت و وضعیت فعلی
- `HF_TOKEN` فقط در Route سمت سرور استفاده می‌شود و نباید با پیشوند `NEXT_PUBLIC_` تعریف شود.
- کلید Supabase استفاده‌شده در مرورگر باید کلید public/anon یا publishable باشد؛ هرگز `service_role` را در متغیر `NEXT_PUBLIC_` قرار نده.
- جدول ایده‌ها با RLS محدود شده تا کاربر فقط ردیف‌های متعلق به خودش را بخواند و حذف کند.
- این نسخه یک نقطه شروع اجرایی است، نه محصول آماده‌ی انتشار عمومی در مقیاس بالا. برای انتشار عمومی باید Rate Limit پایدار سمت سرور (مثلاً با Upstash Redis)، کپچا/ضدبات، پایش خطا، سیاست حریم خصوصی، شرایط استفاده، کنترل هزینه و تست واقعی مدل اضافه شود.
- ورود و ذخیره ابری پس از تنظیم Supabase فعال می‌شوند؛ تولید هوش مصنوعی پس از تنظیم Hugging Face فعال می‌شود.
- امکانات ترند زنده، PDF، مدیریت چندپروژه‌ای و ایمیل بازیابی رمز در این نسخه هنوز پیاده‌سازی نشده‌اند و باید در فاز بعدی توسعه داده شوند.

## ساختار
```text
app/
  api/generate/route.ts   # API امن سمت سرور برای Hugging Face
  globals.css             # ظاهر اصلی DOROVA
  layout.tsx
  page.tsx                # فرم، خروجی، ورود و ذخیره ایده‌ها
lib/
  supabase.ts
supabase/
  schema.sql
```
