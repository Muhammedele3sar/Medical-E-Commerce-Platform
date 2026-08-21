<?php
/**
 * IQRAA — Storefront & CMS Controller
 * Allows store owner to dynamically customize homepage banners, trust badges, promotional sections, and featured items without touching code.
 */

declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Services\SettingsService;
use App\Services\AuditLogService;

class StorefrontController
{
    /**
     * Default storefront content configuration
     */
    private static function getDefaultSections(): array
    {
        return [
            'hero_slides' => [
                [
                    'id'          => 'slide-1',
                    'title'       => 'أكبر منصة للتجهيزات والمستلزمات الطبية المعتمدة',
                    'subtitle'    => 'نوفر للمستشفيات، العيادات، والأطباء أفضل الأجهزة والمستهلكات الطبية المعتمدة من هيئة الغذاء والدواء SFDA',
                    'image'       => 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80',
                    'button_text' => 'استكشف الكتالوج الطبي',
                    'button_link' => '/products',
                    'badge'       => 'توريد معتمد 100%',
                    'is_active'   => true,
                ],
                [
                    'id'          => 'slide-2',
                    'title'       => 'حلول التوريد المؤسسي للمستشفيات والمجمعات الطبية B2B',
                    'subtitle'    => 'تسهيلات ائتمانية مرنة، عروض أسعار فورية، وربط إلكتروني متكامل للتجهيز الطبي الشامل',
                    'image'       => 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1200&q=80',
                    'button_text' => 'بوابة التوريد للمستشفيات',
                    'button_link' => '/b2b',
                    'badge'       => 'خدمات المستشفيات B2B',
                    'is_active'   => true,
                ]
            ],
            'trust_badges' => [
                [
                    'id' => 'tb-1',
                    'icon' => 'ShieldCheck',
                    'title' => 'معتمد من SFDA',
                    'description' => 'جميع المنتجات مرخصة ومطابقة للمواصفات القياسية الطبية'
                ],
                [
                    'id' => 'tb-2',
                    'icon' => 'Truck',
                    'title' => 'شحن طبي مبرد ومعقم',
                    'description' => 'توصيل مبرد وفق درجات الحرارة المعتمدة للأدوية والمستلزمات'
                ],
                [
                    'id' => 'tb-3',
                    'icon' => 'CreditCard',
                    'title' => 'دفع إلكتروني وائتمان B2B',
                    'description' => 'خيارات دفع مرنة للمستشفيات، العيادات، والأفراد'
                ],
                [
                    'id' => 'tb-4',
                    'icon' => 'Headphones',
                    'title' => 'دعم فني واستشاري طبي',
                    'description' => 'فريق هندسة طبية متخصص لمساعدتك على مدار الساعة'
                ]
            ],
            'promotional_banners' => [
                [
                    'id' => 'promo-1',
                    'title' => 'عروض الأجهزة التشخيصية وغرف العمليات',
                    'subtitle' => 'خصومات حصرية تصل إلى 25% على أجهزة الموجات فوق الصوتية والمراقبة الحيوية',
                    'image' => 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
                    'link' => '/products?category=diagnostic-equipment',
                    'button_text' => 'تسوق العروض الطبية',
                    'is_active' => true
                ]
            ],
            'featured_categories' => ['cat-1', 'cat-2', 'cat-3', 'cat-4'],
            'announcement' => [
                'enabled' => true,
                'text' => '🚚 شحن طبي مبرد ومجاني للطلبات الطبية فوق 500 ريال لكافة مدن المملكة!',
                'link' => '/products',
                'variant' => 'brand'
            ]
        ];
    }

    /**
     * GET /api/v1/admin/storefront
     */
    public function getStorefront(): void
    {
        $raw = SettingsService::get('storefront_layout_sections', null);
        $sections = is_array($raw) ? $raw : self::getDefaultSections();
        successResponse($sections, 'محتوى الواجهة الرئيسية');
    }

    /**
     * PUT /api/v1/admin/storefront
     */
    public function updateStorefront(): void
    {
        $body = getJsonBody();
        if (empty($body) || !is_array($body)) {
            errorResponse('البيانات غير صالحة', 422);
        }

        try {
            SettingsService::setMultiple([
                'storefront_layout_sections' => $body
            ]);

            AuditLogService::log(
                'storefront.update',
                'storefront',
                'layout_sections',
                null,
                $body
            );

            successResponse($body, 'تم تحديث واجهة المتجر بنجاح');
        } catch (\Throwable $e) {
            errorResponse('فشل في حفظ الواجهة: ' . $e->getMessage(), 500);
        }
    }

    /**
     * GET /api/v1/storefront/home
     * Public endpoint for HomePage to load dynamic banners & CMS layout
     */
    public function publicHome(): void
    {
        $raw = SettingsService::get('storefront_layout_sections', null);
        $sections = is_array($raw) ? $raw : self::getDefaultSections();

        // Also fetch active featured products and categories
        $db = Database::getInstance();
        $catsStmt = $db->query('SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, name ASC LIMIT 12');
        $categories = $catsStmt->fetchAll();

        $prodsStmt = $db->query('
            SELECT p.*, c.name AS category_name, c.slug AS category_slug,
                   (SELECT url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, sort_order ASC LIMIT 1) AS primary_image
            FROM products p
            JOIN categories c ON c.id = p.category_id
            WHERE p.status = "active"
            ORDER BY p.is_featured DESC, p.created_at DESC
            LIMIT 12
        ');
        $products = $prodsStmt->fetchAll();

        successResponse([
            'sections'   => $sections,
            'categories' => $categories,
            'products'   => $products,
        ], 'بيانات الصفحة الرئيسية');
    }
}
