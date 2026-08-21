<?php
/**
 * IQRAA — Settings Service
 * Centralized store configuration management with type casting, caching and audit logging.
 */

declare(strict_types=1);

namespace App\Services;

use App\Config\Database;
use App\Services\AuditLogService;

class SettingsService
{
    private static array $cache = [];
    private static bool $loaded = false;

    /**
     * Default platform settings initialized if not present in DB
     */
    private static array $defaults = [
        // General Store Identity
        'store_name_ar'          => ['value' => 'منصة إقرأ للمستلزمات الطبية', 'type' => 'string', 'group' => 'general'],
        'store_name_en'          => ['value' => 'IQRAA Medical Supplies Platform', 'type' => 'string', 'group' => 'general'],
        'store_tagline'          => ['value' => 'المنصة الرائدة للتجهيزات والمستلزمات الطبية المعتمدة', 'type' => 'string', 'group' => 'general'],
        'contact_email'          => ['value' => 'info@iqraa.med', 'type' => 'string', 'group' => 'general'],
        'contact_phone'          => ['value' => '+966112345678', 'type' => 'string', 'group' => 'general'],
        'store_address'          => ['value' => 'طريق الملك فهد، الرياض 12345، المملكة العربية السعودية', 'type' => 'string', 'group' => 'general'],
        'commercial_register'    => ['value' => '1010897654', 'type' => 'string', 'group' => 'general'],
        'tax_number'             => ['value' => '300987654300003', 'type' => 'string', 'group' => 'general'],
        'medical_license_no'     => ['value' => 'SFDA-MED-2026-9988', 'type' => 'string', 'group' => 'general'],
        'store_logo_url'         => ['value' => '', 'type' => 'string', 'group' => 'general'],
        'favicon_url'            => ['value' => '', 'type' => 'string', 'group' => 'general'],

        // Localization
        'default_currency'       => ['value' => 'SAR', 'type' => 'string', 'group' => 'localization'],
        'currency_symbol'        => ['value' => 'ر.س', 'type' => 'string', 'group' => 'localization'],
        'default_language'       => ['value' => 'ar', 'type' => 'string', 'group' => 'localization'],
        'timezone'               => ['value' => 'Asia/Riyadh', 'type' => 'string', 'group' => 'localization'],
        'date_format'            => ['value' => 'Y-m-d', 'type' => 'string', 'group' => 'localization'],

        // Tax Rules
        'enable_tax'             => ['value' => 'true', 'type' => 'boolean', 'group' => 'tax'],
        'tax_name'               => ['value' => 'ضريبة القيمة المضافة (VAT)', 'type' => 'string', 'group' => 'tax'],
        'tax_percentage'         => ['value' => '15.00', 'type' => 'float', 'group' => 'tax'],
        'prices_include_tax'     => ['value' => 'false', 'type' => 'boolean', 'group' => 'tax'],

        // Orders & Checkout Rules
        'order_number_prefix'    => ['value' => 'IQR-', 'type' => 'string', 'group' => 'orders'],
        'default_order_status'   => ['value' => 'pending', 'type' => 'string', 'group' => 'orders'],
        'enable_guest_checkout'  => ['value' => 'true', 'type' => 'boolean', 'group' => 'checkout'],
        'require_prescription'   => ['value' => 'true', 'type' => 'boolean', 'group' => 'checkout'],
        'min_order_amount'       => ['value' => '50.00', 'type' => 'float', 'group' => 'checkout'],
        'free_shipping_min'      => ['value' => '500.00', 'type' => 'float', 'group' => 'checkout'],

        // Inventory Rules
        'default_low_stock_threshold' => ['value' => '10', 'type' => 'integer', 'group' => 'inventory'],
        'allow_out_of_stock_orders'  => ['value' => 'false', 'type' => 'boolean', 'group' => 'inventory'],
        'reserve_stock_on_checkout'  => ['value' => 'true', 'type' => 'boolean', 'group' => 'inventory'],

        // Loyalty Program
        'loyalty_enabled'        => ['value' => 'true', 'type' => 'boolean', 'group' => 'loyalty'],
        'loyalty_earn_rate'      => ['value' => '10', 'type' => 'integer', 'group' => 'loyalty'], // 1 pt per 10 SAR spent
        'loyalty_redemption_rate'=> ['value' => '100', 'type' => 'integer', 'group' => 'loyalty'], // 100 pts = 10 SAR
        'loyalty_point_value'    => ['value' => '0.10', 'type' => 'float', 'group' => 'loyalty'], // 1 pt = 0.10 SAR
        'loyalty_min_redeem'     => ['value' => '50', 'type' => 'integer', 'group' => 'loyalty'],

        // WhatsApp Integration
        'whatsapp_enabled'       => ['value' => 'true', 'type' => 'boolean', 'group' => 'whatsapp'],
        'whatsapp_provider'      => ['value' => 'test', 'type' => 'string', 'group' => 'whatsapp'],
        'whatsapp_phone_number'  => ['value' => '+966500000000', 'type' => 'string', 'group' => 'whatsapp'],
        'whatsapp_notify_orders' => ['value' => 'true', 'type' => 'boolean', 'group' => 'whatsapp'],
        'whatsapp_notify_shipping'=>['value' => 'true', 'type' => 'boolean', 'group' => 'whatsapp'],

        // Maintenance Mode
        'maintenance_mode'       => ['value' => 'false', 'type' => 'boolean', 'group' => 'maintenance'],
        'maintenance_message'    => ['value' => 'المتجر تحت الصيانة المجدولة حالياً لتحسين الخدمات. سنعود قريباً!', 'type' => 'string', 'group' => 'maintenance'],

        // Storefront CMS defaults
        'storefront_announcement_enabled' => ['value' => 'true', 'type' => 'boolean', 'group' => 'storefront'],
        'storefront_announcement_text'    => ['value' => '🚚 شحن طبي مبرد ومجاني للطلبات الطبية فوق 500 ريال لكافة مدن المملكة!', 'type' => 'string', 'group' => 'storefront'],
        'storefront_hero_title'           => ['value' => 'أكبر منصة رقمية للتجهيزات والمستلزمات الطبية المعتمدة', 'type' => 'string', 'group' => 'storefront'],
        'storefront_hero_subtitle'        => ['value' => 'نوفر للمستشفيات، العيادات، والأطباء أفضل الأجهزة والمستهلكات الطبية بمعايير هيئة الغذاء والدواء SFDA', 'type' => 'string', 'group' => 'storefront'],
    ];

    /**
     * Load all settings from DB or seed defaults
     */
    public static function loadAll(): array
    {
        if (self::$loaded) {
            return self::$cache;
        }

        $db = Database::getInstance();
        $stmt = $db->query('SELECT `key`, `value`, `type` FROM `settings`');
        $rows = $stmt->fetchAll();

        $dbKeys = [];
        foreach ($rows as $row) {
            $key = $row['key'];
            $dbKeys[$key] = true;
            self::$cache[$key] = self::castValue($row['value'], $row['type']);
        }

        // Seed missing defaults into database
        foreach (self::$defaults as $key => $meta) {
            if (!isset($dbKeys[$key])) {
                try {
                    $insertStmt = $db->prepare('INSERT INTO `settings` (`key`, `value`, `type`, `description`) VALUES (?, ?, ?, ?)');
                    $insertStmt->execute([$key, (string)$meta['value'], $meta['type'], $meta['group']]);
                    self::$cache[$key] = self::castValue((string)$meta['value'], $meta['type']);
                } catch (\Throwable $e) {
                    // Ignore duplicate key collision in concurrent load
                }
            }
        }

        self::$loaded = true;
        return self::$cache;
    }

    /**
     * Get a setting by key
     */
    public static function get(string $key, mixed $default = null): mixed
    {
        $all = self::loadAll();
        return $all[$key] ?? $default;
    }

    /**
     * Update multiple settings and log the change in audit log
     */
    public static function setMultiple(array $settings): bool
    {
        $db = Database::getInstance();
        $db->beginTransaction();

        try {
            $oldValues = self::loadAll();
            $changed = [];

            $stmt = $db->prepare('
                INSERT INTO `settings` (`key`, `value`, `type`, `description`) 
                VALUES (?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE `value` = VALUES(`value`), `type` = VALUES(`type`), `updated_at` = CURRENT_TIMESTAMP
            ');

            foreach ($settings as $key => $val) {
                $type = 'string';
                $storedVal = '';

                if (is_bool($val)) {
                    $type = 'boolean';
                    $storedVal = $val ? 'true' : 'false';
                } elseif (is_int($val)) {
                    $type = 'integer';
                    $storedVal = (string)$val;
                } elseif (is_float($val)) {
                    $type = 'float';
                    $storedVal = (string)$val;
                } elseif (is_array($val)) {
                    $type = 'json';
                    $storedVal = json_encode($val, JSON_UNESCAPED_UNICODE);
                } else {
                    $storedVal = (string)$val;
                }

                $meta = self::$defaults[$key] ?? ['group' => 'custom'];
                $stmt->execute([$key, $storedVal, $type, $meta['group'] ?? 'custom']);

                $changed[$key] = $val;
                self::$cache[$key] = self::castValue($storedVal, $type);
            }

            AuditLogService::log(
                'settings.update',
                'settings',
                'store_settings',
                array_intersect_key($oldValues, $changed),
                $changed
            );

            $db->commit();
            self::$loaded = true;
            return true;
        } catch (\Throwable $e) {
            $db->rollBack();
            throw $e;
        }
    }

    /**
     * Return public settings for storefront
     */
    public static function getPublicSettings(): array
    {
        $all = self::loadAll();
        return [
            'store_name_ar'          => $all['store_name_ar'] ?? 'منصة إقرأ للمستلزمات الطبية',
            'store_name_en'          => $all['store_name_en'] ?? 'IQRAA Medical Supplies Platform',
            'store_tagline'          => $all['store_tagline'] ?? '',
            'contact_email'          => $all['contact_email'] ?? 'info@iqraa.med',
            'contact_phone'          => $all['contact_phone'] ?? '+966112345678',
            'store_address'          => $all['store_address'] ?? 'الرياض، المملكة العربية السعودية',
            'commercial_register'    => $all['commercial_register'] ?? '',
            'tax_number'             => $all['tax_number'] ?? '',
            'medical_license_no'     => $all['medical_license_no'] ?? '',
            'default_currency'       => $all['default_currency'] ?? 'SAR',
            'currency_symbol'        => $all['currency_symbol'] ?? 'ر.س',
            'enable_tax'             => (bool)($all['enable_tax'] ?? true),
            'tax_percentage'         => (float)($all['tax_percentage'] ?? 15.0),
            'prices_include_tax'     => (bool)($all['prices_include_tax'] ?? false),
            'free_shipping_min'      => (float)($all['free_shipping_min'] ?? 500.0),
            'loyalty_enabled'        => (bool)($all['loyalty_enabled'] ?? true),
            'maintenance_mode'       => (bool)($all['maintenance_mode'] ?? false),
            'maintenance_message'    => $all['maintenance_message'] ?? '',
            'storefront_announcement_enabled' => (bool)($all['storefront_announcement_enabled'] ?? true),
            'storefront_announcement_text'    => $all['storefront_announcement_text'] ?? '',
            'storefront_hero_title'           => $all['storefront_hero_title'] ?? '',
            'storefront_hero_subtitle'        => $all['storefront_hero_subtitle'] ?? '',
        ];
    }

    private static function castValue(string $val, string $type): mixed
    {
        return match ($type) {
            'boolean' => ($val === '1' || strtolower($val) === 'true'),
            'integer' => (int)$val,
            'float'   => (float)$val,
            'json'    => json_decode($val, true) ?? [],
            default   => $val,
        };
    }
}
