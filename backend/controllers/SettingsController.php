<?php
/**
 * IQRAA — Settings Controller
 * Handles administrative configuration and public storefront settings.
 */

declare(strict_types=1);

namespace App\Controllers;

use App\Services\SettingsService;
use App\Validators\Validator;

class SettingsController
{
    /**
     * GET /api/v1/admin/settings
     * Retrieve all system settings (Super Admin / Admin only)
     */
    public function index(): void
    {
        $all = SettingsService::loadAll();
        successResponse($all, 'تم جلب إعدادات المتجر بنجاح');
    }

    /**
     * PUT /api/v1/admin/settings
     * Update system settings in batch
     */
    public function update(): void
    {
        $input = getJsonBody();
        if (empty($input) || !is_array($input)) {
            errorResponse('البيانات المرسلة غير صحيحة', 422);
        }

        try {
            SettingsService::setMultiple($input);
            successResponse(SettingsService::loadAll(), 'تم حفظ إعدادات النظام وتطبيقها بنجاح');
        } catch (\Throwable $e) {
            errorResponse('فشل في حفظ الإعدادات: ' . $e->getMessage(), 500);
        }
    }

    /**
     * GET /api/v1/settings/public
     * Public settings for React storefront
     */
    public function publicSettings(): void
    {
        $pub = SettingsService::getPublicSettings();
        successResponse($pub, 'إعدادات الواجهة العامة');
    }
}
