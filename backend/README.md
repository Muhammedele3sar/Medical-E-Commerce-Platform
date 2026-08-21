# IQRAA Medical E-Commerce Platform — PHP 8.2 Backend & MySQL REST API

مرحباً بك في منصة **إقرأ (IQRAA)** للمستلزمات والأجهزة الطبية — الباكند المتكامل المبني بلغة **PHP 8.2+** وقواعد بيانات **MySQL 8+** بنظام Clean Architecture لخدمة تطبيق React Frontend.

---

## 🌟 الميزات الرئيسية

- **نظام مصادقة متكامل**: تسجيل، دخول، تحديث جلسة JWT Token، استعادة وتغيير كلمة المرور.
- **إدارة صلاحيات دقيقة (RBAC)**: أدوار وصلاحيات ديناميكية على مستوى النظام والمؤسسات.
- **بوابة المؤسسات الطبية (B2B)**: عزل كامل للبيانات (Tenant Isolation) وحماية IDOR وإدارة الأعضاء والائتمان المالي.
- **إدارة المنتجات والتصنيفات**: بحث متقدم (Full-text)، فلاتر الأسعار، التصنيفات، والمواصفات الطبية.
- **نظام المخزون والعمليات**: تسجيل دقيق لكل حركة مخزون مع منع التعارض والبيع الزائد (Concurrency-safe).
- **إنشاء الطلبات بمعاملة موحدة (Atomic Transaction)**: إعادة حساب الأسعار بالكامل في الباكند، التحقق من المخزون، تطبيق الكوبونات، الضرائب (15% VAT)، الشحن، إصدار الفاتورة والشحنة، واكتساب نقاط الولاء.
- **إشعارات وتكامل واتساب**: Meta WhatsApp Business Cloud API ومزود تجريبي للبيئات المحلية.
- **تقارير ولوحة تحكم للإدارة**: إحصائيات المبيعات، الإيرادات، والمنتجات الأكثر طلباً.
- **أمان عالي**: PDO Prepared Statements، Rate Limiting، حماية من CSRF/XSS/IDOR وتشفير كلمات المرور بـ Bcrypt.

---

## 📁 هيكل المشروع

```text
backend/
├── config/             # ملفات الإعدادات (قاعدة البيانات، JWT، CORS، التطبيق)
├── controllers/        # معالجات الطلبات HTTP
├── database/           # المخطط الكامل (schema.sql) والبيانات الأولية (seeds.sql)
├── exceptions/         # معالجة الاستثناءات المركزية
├── helpers/            # دوال المساعدة (Response Envelope, Pagination, Sanitizer, Upload)
├── interfaces/         # واجهات مزودي الخدمات (دفع، شحن، واتساب)
├── middleware/         # وسيطات الحماية (Auth, RBAC, RateLimit, CORS)
├── models/             # نماذج الكيانات
├── providers/          # محولات المزودين الخارجيين
├── public/             # نقطة الدخول العامة (.htaccess & index.php)
├── routes/             # الموجه وسجل المسارات (Router & api.php)
├── services/           # منطق الأعمال الحقيقي (Business Logic)
├── storage/            # التخزين المحلي للصور والمستندات
├── tests/              # اختبارات PHPUnit
├── Dockerfile          # حاوية التطبيق
├── docker-compose.yml  # تشغيل متكامل لـ PHP و MySQL
└── bootstrap.php       # إقلاع التطبيق وتحميل البيئة
```

---

## 🚀 التشغيل السريع

### الطريقة 1: عبر XAMPP المحلي
1. استورد قاعدة البيانات من `backend/database/schema.sql` ثم `backend/database/seeds.sql` في phpMyAdmin أو MySQL CLI.
2. أنشئ ملف `.env` في مجلد `backend` عبر نسخ `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. ثبّت الاعتماديات:
   ```bash
   cd backend
   composer install
   ```
4. شغّل خادم التطوير:
   ```bash
   php -S localhost:8000 -t public
   ```

### الطريقة 2: عبر Docker
```bash
cd backend
docker-compose up -d --build
```
سيعمل الباكند فوراً على الرابط: `http://localhost:8000/api/v1`

---

## 🔐 حسابات الدخول التجريبية المدمجة

| الدور | البريد الإلكتروني | كلمة المرور |
|---|---|---|
| **مدير النظام العام (Super Admin)** | `admin@iqraa-med.com` | `Password123!` |
| **طبيب / عميل (Customer)** | `doctor.ahmed@gmail.com` | `Password123!` |
| **مدير مستشفى (B2B Org Admin)** | `admin@alamal-hospital.com` | `Password123!` |
