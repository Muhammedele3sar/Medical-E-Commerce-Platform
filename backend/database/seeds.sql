-- ============================================================
-- IQRAA Medical E-Commerce Platform — Seed Data
-- Matches src/services/mockData.ts exactly
-- Run AFTER schema.sql
-- ============================================================

USE `iqraa_medical`;

SET FOREIGN_KEY_CHECKS = 0;

-- ── ROLES ────────────────────────────────────────────────────
INSERT INTO `roles` (`id`,`name`,`slug`,`description`,`is_system`) VALUES
(1, 'Super Admin',    'super_admin', 'Full system access',                        1),
(2, 'Admin',          'admin',       'Platform administrator',                     1),
(3, 'Customer',       'customer',    'Regular B2C customer',                       1),
(4, 'B2B User',       'b2b_user',    'Organization member',                        1),
(5, 'Org Admin',      'org_admin',   'Organization administrator',                 1);

-- ── PERMISSIONS ──────────────────────────────────────────────
INSERT INTO `permissions` (`id`,`name`,`slug`,`group_name`) VALUES
-- Products
(1,  'View Products',      'products.view',     'products'),
(2,  'Create Products',    'products.create',   'products'),
(3,  'Edit Products',      'products.edit',     'products'),
(4,  'Delete Products',    'products.delete',   'products'),
-- Orders
(5,  'View Orders',        'orders.view',       'orders'),
(6,  'Edit Orders',        'orders.edit',       'orders'),
-- Inventory
(7,  'View Inventory',     'inventory.view',    'inventory'),
(8,  'Manage Inventory',   'inventory.manage',  'inventory'),
-- Organizations
(9,  'View Organizations', 'organizations.view',   'organizations'),
(10, 'Manage Organizations','organizations.manage','organizations'),
-- Reports
(11, 'View Reports',       'reports.view',      'reports'),
-- Settings
(12, 'Manage Settings',    'settings.manage',   'settings'),
-- Customers
(13, 'View Customers',     'customers.view',    'customers'),
(14, 'Manage Customers',   'customers.manage',  'customers'),
-- Coupons
(15, 'View Coupons',       'coupons.view',      'coupons'),
(16, 'Manage Coupons',     'coupons.manage',    'coupons');

-- ── ROLE → PERMISSIONS ──────────────────────────────────────
-- super_admin gets all
INSERT INTO `role_permissions` (`role_id`,`permission_id`)
SELECT 1, id FROM permissions;

-- admin gets most
INSERT INTO `role_permissions` (`role_id`,`permission_id`) VALUES
(2,1),(2,2),(2,3),(2,4),(2,5),(2,6),(2,7),(2,8),(2,9),(2,10),(2,11),(2,13),(2,14),(2,15),(2,16);

-- customer gets products.view, orders.view
INSERT INTO `role_permissions` (`role_id`,`permission_id`) VALUES
(3,1),(3,5);

-- b2b_user: view products + orders
INSERT INTO `role_permissions` (`role_id`,`permission_id`) VALUES
(4,1),(4,5);

-- org_admin: products + orders + org management
INSERT INTO `role_permissions` (`role_id`,`permission_id`) VALUES
(5,1),(5,5),(5,9),(5,10);

-- ── USERS ────────────────────────────────────────────────────
-- Passwords: bcrypt of 'Password123!'
INSERT INTO `users` (`id`,`name`,`email`,`phone`,`password_hash`,`role_id`,`avatar_url`,`is_verified`,`loyalty_points`,`status`) VALUES
(1,
 'المهندس عبد المهيمن الورفلي',
 'admin@iqraa-med.ly',
 '+218910001122',
 '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 1,
 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
 1,
 0,
 'active'),
(2,
 'د. عثمان مصطفى الزوي',
 'dr.othman.zway@gmail.com',
 '+218912345678',
 '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 3,
 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=200&q=80',
 1,
 520,
 'active'),
(3,
 'د. إيناس الطاهر القمودي',
 'procurement@alfirdous-clinic.ly',
 '+218925567890',
 '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 5,
 'https://images.unsplash.com/photo-1594824813566-78a9c372f88f?auto=format&fit=crop&w=200&q=80',
 1,
 2450,
 'active');

-- ── ORGANIZATION ─────────────────────────────────────────────
INSERT INTO `organizations` (`id`,`name`,`slug`,`tax_number`,`commercial_register`,`medical_license_no`,`contact_email`,`contact_phone`,`address`,`status`,`credit_limit`,`used_credit`) VALUES
(1,
 'مصحة الفردوس التخصصية - طرابلس',
 'alfirdous-clinic',
 'TAX-LY-300459871',
 'CR-TRIP-88412',
 'MOH-CLINIC-LY-99824',
 'procurement@alfirdous-clinic.ly',
 '+218213608890',
 'شارع الظفرة، حي دمشق، طرابلس - دولة ليبيا',
 'verified',
 250000.00,
 45000.00);

INSERT INTO `organization_users` (`organization_id`,`user_id`,`org_role`,`status`,`joined_at`) VALUES
(1, 3, 'admin', 'active', NOW());

-- ── CATEGORIES ───────────────────────────────────────────────
INSERT INTO `categories` (`id`,`name`,`slug`,`description`,`icon`,`image_url`,`sort_order`) VALUES
(1,'أجهزة التشخيص والمراقبة','diagnostic-devices','أجهزة قياس الضغط والسكر وتخطيط القلب والمراقبة الحيوية المتقدمة','Activity','https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',1),
(2,'المستلزمات المستهلكة والضمادات','medical-disposables','قفازات معقمة، سرنجات، قسطرات، ضمادات وخيوط جراحية','Stethoscope','https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',2),
(3,'أدوات الجراحة والتعقيم','surgical-instruments','أدوات الفولاذ المقاوم للصدأ ومعدات أوتوكلاف التعقيم','Scissors','https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=600&q=80',3),
(4,'تجهيزات العيادات والمستشفيات','hospital-furniture','أسرة المرضى، كراسي الفحص، مصابيح العمليات والعربات الطبية','Bed','https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80',4),
(5,'المستحضرات الدوائية والصيدلانية','pharmaceuticals','محلول ملحي، محاليل وريدية، ومستحضرات طبية متخصصة','Pill','https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=600&q=80',5),
(6,'الرعاية المنزلية والتأهيل','home-care','كراسي متحركة، أجهزة مولدات الأكسجين، ودعامات المفاصل','HeartPulse','https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=600&q=80',6);

-- ── PRODUCTS ─────────────────────────────────────────────────
INSERT INTO `products` (`id`,`category_id`,`sku`,`name`,`subtitle`,`slug`,`description`,`specifications`,`price`,`old_price`,`discount_percentage`,`min_order_quantity`,`is_featured`,`is_new`,`is_b2b_only`,`requires_prescription`,`medical_certifications`,`rating`,`review_count`,`status`) VALUES
(1,1,'IQR-DIAG-01',
 'جهاز مراقبة العلامات الحيوية المتقدم IQRAA PulsePro 12',
 'شاشة 12 بوصة عالية الدقة لمراقبة ECG والضغط ونسبة الأكسجين',
 'pulsepro-12-vital-signs-monitor',
 'جهاز طبي احترافي للمستشفيات وغرف العناية المركزة.',
 '{"الشاشة":"12.1 بوصة TFT Color LCD","بطارية العمل":"حتى 4 ساعات تشغيل متواصل","الضمان":"سنتان شامل القطع والصيانة","شهادات الجودة":"CE, ISO 13485, FDA Approved","الوزن":"3.8 كجم"}',
 4500.00,5200.00,13,1,1,1,1,0,'["CE","ISO13485","SFDA"]',4.90,38,'active'),

(2,2,'IQR-DISP-50',
 'قفازات طبية نيتريل خالية من البودرة (صندوق 100 قطعة)',
 'حماية فائقة ومقاومة للثقب مخصصة للاستخدام الطبي والجراحي',
 'nitrile-medical-gloves-powder-free',
 'قفازات نيتريل عالية الجودة، خالية تماماً من البودرة.',
 '{"الخامة":"100% نيتريل طبي","العدد":"100 قفاز في العبوة","اللون":"أزرق طبي","المعيار":"EN 455 Parts 1, 2, 3 & 4"}',
 35.00,45.00,22,5,1,0,0,0,NULL,4.80,142,'active'),

(3,3,'IQR-SURG-09',
 'مجموعة أدوات جراحة الفم والأسنان الألمانية SteriKit Pro',
 'طقم 15 قطعة مصنوع من الفولاذ الألماني مقاوم للصدأ',
 'dental-surgical-instrument-set',
 'مجموعة أدوات جراحية متكاملة لعيادات الأسنان.',
 '{"المعدن":"فولاذ ألماني مقاوم للصدأ 316L","قطع الطقم":"15 قطعة","قابليته للتعقيم":"حتى 134 درجة مئوية"}',
 1850.00,2200.00,16,1,1,1,1,0,NULL,5.00,19,'active'),

(4,4,'IQR-HOSP-04',
 'سرير مستشفى كهربائي 5 حركات مع مرتبة ضد التقرحات MedBed 500',
 'سرير عناية مركزة مزود بمحركات ليناك الدنماركية وشاشة تحكم رقمية',
 'electric-icu-hospital-bed-5-functions',
 'سرير استشفاء وعناية مركزة 5 حركات كهربائية.',
 '{"حمل الأمان":"حتى 250 كجم","المحركات":"Linak Denmark Heavy Duty","المرتبة":"مرتبة طبية ذات 4 طيات","العجلات":"4 عجلات مركزية الفرامل"}',
 8900.00,9800.00,9,1,1,0,1,0,NULL,4.90,12,'active'),

(5,5,'IQR-PHARM-12',
 'محلول ملحي طبي فسيولوجي (Normal Saline 0.9%) - كرتون 30 عبوة 500مل',
 'عبوات معقمة للاستخدام الوريدي والغسيل الطبي الجراحي',
 'normal-saline-0-9-percent-500ml-box',
 'محلول كلوريد الصوديوم 0.9% معقم وخالي من البايروجين.',
 '{"الحجم":"500 مل للعبوة","التعبئة":"30 عبوة في الكرتون","التركيز":"0.9% NaCl","الصلاحية":"36 شهراً"}',
 180.00,210.00,14,2,0,1,1,1,NULL,4.70,45,'active'),

(6,6,'IQR-HOME-03',
 'مولد الأكسجين الطبي المنزلي 10 لتر OxyFlow Pro',
 'نقاوة أكسجين تصل إلى 95% مع جهاز استنشاق ومقياس تدفق رقمي',
 'oxyflow-pro-10l-oxygen-concentrator',
 'جهاز توليد الأكسجين المنزلي عالي الكفاءة بقدرة 10 لتر/دقيقة.',
 '{"معدل التدفق":"0.5 - 10 لتر / دقيقة","تركيز الأكسجين":"93% ± 3%","مستوى الصوت":"< 45 ديسيبل","إنذارات الأمان":"انخفاض الضغط، انقطاع التيار"}',
 3200.00,3800.00,15,1,1,0,0,0,NULL,4.80,67,'active');

-- ── PRODUCT IMAGES ────────────────────────────────────────────
INSERT INTO `product_images` (`product_id`,`url`,`is_primary`,`sort_order`) VALUES
(1,'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',1,0),
(1,'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80',0,1),
(2,'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',1,0),
(3,'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',1,0),
(4,'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80',1,0),
(5,'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=800&q=80',1,0),
(6,'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=800&q=80',1,0);

-- ── PRODUCT VARIANTS ─────────────────────────────────────────
INSERT INTO `product_variants` (`id`,`product_id`,`sku`,`name`,`price`,`old_price`,`attributes`) VALUES
(1,1,'IQR-DIAG-01-STD','النسخة القياسية 12.1 بوصة',4500.00,5200.00,'{"النسخة":"قياسية"}'),
(2,1,'IQR-DIAG-01-ETCO2','نسخة متقدمة مع Capnography (EtCO2)',5800.00,6500.00,'{"النسخة":"متقدمة مع EtCO2"}'),
(3,2,'IQR-DISP-50-S','مقاس صغير (S)',35.00,NULL,'{"المقاس":"صغير (S)"}'),
(4,2,'IQR-DISP-50-M','مقاس متوسط (M)',35.00,NULL,'{"المقاس":"متوسط (M)"}'),
(5,2,'IQR-DISP-50-L','مقاس كبير (L)',35.00,NULL,'{"المقاس":"كبير (L)"}');

-- ── INVENTORY ─────────────────────────────────────────────────
INSERT INTO `inventory` (`product_id`,`variant_id`,`quantity`) VALUES
(1,NULL,18),
(1,1,12),
(1,2,6),
(2,NULL,450),
(2,3,120),
(2,4,200),
(2,5,130),
(3,NULL,25),
(4,NULL,7),
(5,NULL,120),
(6,NULL,14);

-- ── SHIPPING METHODS ─────────────────────────────────────────
INSERT INTO `shipping_methods` (`id`,`name`,`description`,`price`,`estimated_days`,`is_active`,`sort_order`) VALUES
(1,'الشحن الطبي السريع (مبرد/معقم)','التسليم خلال 24 - 48 ساعة في سيارات مجهزة هيدروليكياً ومبردة',150.00,'1-2 أيام',1,1),
(2,'شحن المعدات الثقيلة والتجهيزات','شحن مباشر مع فريق تركيب وفنيين معتمدين',600.00,'2-3 أيام',1,2),
(3,'الشحن العادي','شحن اقتصادي للمواد غير الحساسة',50.00,'3-5 أيام',1,3);

-- ── COUPONS ──────────────────────────────────────────────────
INSERT INTO `coupons` (`id`,`code`,`description`,`discount_type`,`discount_value`,`min_spend`,`valid_until`,`is_active`) VALUES
(1,'IQRAA10','خصم 10% على جميع المستلزمات الطبية','percentage',10.00,200.00,'2026-12-31 23:59:59',1),
(2,'MED100','خصم ثابت 100 ريال للطلبات الأكثر من 1000 ريال','fixed',100.00,1000.00,'2026-10-31 23:59:59',1),
(3,'B2BSPECIAL','خصم 15% حصري لطلبات المؤسسات والمستشفيات','percentage',15.00,5000.00,'2026-11-30 23:59:59',1);

-- ── LOYALTY ACCOUNTS ─────────────────────────────────────────
INSERT INTO `loyalty_accounts` (`user_id`,`points`,`lifetime_earned`,`lifetime_redeemed`) VALUES
(2,340,540,200),
(3,1250,1250,0);

-- ── LOYALTY TRANSACTIONS ─────────────────────────────────────
INSERT INTO `loyalty_transactions` (`user_id`,`type`,`points`,`description`,`balance_after`,`created_at`) VALUES
(2,'earn',150,'مكافأة التسجيل وتأكيد الحساب الطبي',150,'2026-01-10 00:00:00'),
(2,'earn',410,'نقاط مكتسبة عن طلب #IQR-2026-901',560,'2026-08-14 00:00:00'),
(2,'redeem',-200,'استبدال نقاط لقسيمة خصم MED100',340,'2026-08-14 00:00:00');

-- ── SETTINGS ─────────────────────────────────────────────────
INSERT INTO `settings` (`key`,`value`,`type`,`description`) VALUES
('tax_rate',           '0.15',  'float',   'VAT tax rate (15% Saudi Arabia)'),
('loyalty_per_sar',    '0.1',   'float',   'Loyalty points earned per 1 SAR spent'),
('loyalty_sar_per_pt', '0.1',   'float',   'SAR value of 1 loyalty point'),
('low_stock_threshold','10',    'integer', 'Inventory alert threshold'),
('order_prefix',       'IQR',   'string',  'Order number prefix'),
('invoice_prefix',     'INV',   'string',  'Invoice number prefix'),
('currency',           'SAR',   'string',  'Platform currency'),
('whatsapp_enabled',   '0',     'boolean', 'Enable WhatsApp notifications');

-- ── ADDRESSES ────────────────────────────────────────────────
INSERT INTO `addresses` (`id`,`user_id`,`title`,`recipient_name`,`phone`,`city`,`area`,`street`,`building`,`is_default`) VALUES
(1,2,'عيادة الدقي','د. أحمد محمود','+966501234567','الرياض','العليا','شارع التخصصي','برج الأطباء - الدور 4',1),
(2,3,'مستودع مستشفى الأمل','قسم المشتريات الطبية','+966114567890','الرياض','الصحافة','طريق الملك فهد','المبنى الرئيسي - بوابة الشحن',1);

SET FOREIGN_KEY_CHECKS = 1;
