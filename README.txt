در مخزن Drup-shop فایل موجود scripts/torob_price_monitor.py در مسیر اشتباه زیر قرار گرفته است:
.github/workflows/scripts/torob_price_monitor.py

این workflow طوری نوشته شده که فعلاً همان مسیر موجود را اجرا کند. فقط فایل torob-price-monitor.yml را در مسیر .github/workflows/ مخزن اضافه کنید.

دو GitHub Actions Secret لازم است:
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY

زمان‌بندی هر ۳۰ دقیقه است. اجرای دستی نیز فعال است.
