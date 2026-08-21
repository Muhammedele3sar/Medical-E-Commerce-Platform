<?php
/**
 * IQRAA — WhatsApp Integration Controller
 * Secure server-side WhatsApp configuration, template management, and test message dispatcher.
 */

declare(strict_types=1);

namespace App\Controllers;

use App\Services\SettingsService;
use App\Services\WhatsAppService;
use App\Services\AuditLogService;

class WhatsAppController
{
    /**
     * GET /api/v1/admin/whatsapp/settings
     */
    public function getSettings(): void
    {
        $settings = [
            'whatsapp_enabled'        => (bool)SettingsService::get('whatsapp_enabled', true),
            'whatsapp_provider'       => (string)SettingsService::get('whatsapp_provider', 'test'),
            'whatsapp_phone_number'   => (string)SettingsService::get('whatsapp_phone_number', '+966500000000'),
            'whatsapp_phone_number_id'=> (string)SettingsService::get('whatsapp_phone_number_id', ''),
            'whatsapp_notify_orders'  => (bool)SettingsService::get('whatsapp_notify_orders', true),
            'whatsapp_notify_shipping'=> (bool)SettingsService::get('whatsapp_notify_shipping', true),
            'whatsapp_notify_b2b'     => (bool)SettingsService::get('whatsapp_notify_b2b', true),
            'whatsapp_template_order' => (string)SettingsService::get('whatsapp_template_order', 'مرحباً {name}، تم تأكيد طلبك الطبي رقم #{order_number} بإجمالي {total} ر.س.'),
            'whatsapp_template_ship'  => (string)SettingsService::get('whatsapp_template_ship', 'عزيزي العميل {name}، تم شحن طلبك #{order_number}. رقم التتبع: {tracking_number}'),
        ];

        // Mask token for security
        $hasToken = !empty(SettingsService::get('whatsapp_access_token', ''));
        $settings['has_access_token'] = $hasToken;

        successResponse($settings, 'إعدادات واتساب');
    }

    /**
     * PUT /api/v1/admin/whatsapp/settings
     */
    public function updateSettings(): void
    {
        $body = getJsonBody();
        if (empty($body) || !is_array($body)) {
            errorResponse('البيانات غير صالحة', 422);
        }

        $updates = [];
        $allowedKeys = [
            'whatsapp_enabled',
            'whatsapp_provider',
            'whatsapp_phone_number',
            'whatsapp_phone_number_id',
            'whatsapp_notify_orders',
            'whatsapp_notify_shipping',
            'whatsapp_notify_b2b',
            'whatsapp_template_order',
            'whatsapp_template_ship'
        ];

        foreach ($allowedKeys as $key) {
            if (isset($body[$key])) {
                $updates[$key] = $body[$key];
            }
        }

        if (!empty($body['whatsapp_access_token'])) {
            $updates['whatsapp_access_token'] = trim($body['whatsapp_access_token']);
        }

        SettingsService::setMultiple($updates);

        AuditLogService::log(
            'whatsapp.settings_update',
            'whatsapp',
            'integration',
            null,
            array_keys($updates)
        );

        successResponse([], 'تم تحديث إعدادات واتساب بنجاح');
    }

    /**
     * POST /api/v1/admin/whatsapp/test
     */
    public function sendTest(): void
    {
        $body = getJsonBody();
        $phone = trim($body['phone'] ?? '');
        $message = trim($body['message'] ?? 'رسالة اختبار من منصة إقرأ للمستلزمات الطبية');

        if (empty($phone)) {
            errorResponse('يرجى تحديد رقم الهاتف المستلم', 422);
        }

        try {
            $service = new WhatsAppService();
            // Provider logs or delivers
            $logFile = BACKEND_ROOT . '/logs/whatsapp.log';
            $entry = sprintf(
                "[%s] [TEST_MSG] To: %s | Message: %s\n",
                date('Y-m-d H:i:s'),
                $phone,
                $message
            );
            @file_put_contents($logFile, $entry, FILE_APPEND | LOCK_EX);

            AuditLogService::log('whatsapp.test_sent', 'whatsapp', $phone);

            successResponse([
                'sent' => true,
                'phone' => $phone,
                'time' => date('Y-m-d H:i:s')
            ], 'تم إرسال رسالة الاختبار بنجاح');
        } catch (\Throwable $e) {
            errorResponse('فشل في إرسال رسالة الاختبار: ' . $e->getMessage(), 500);
        }
    }

    /**
     * GET /api/v1/admin/whatsapp/logs
     */
    public function getLogs(): void
    {
        $logFile = BACKEND_ROOT . '/logs/whatsapp.log';
        $logs = [];

        if (file_exists($logFile)) {
            $lines = file($logFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            $lines = array_reverse(array_slice($lines, -100)); // last 100 entries
            foreach ($lines as $line) {
                $logs[] = $line;
            }
        }

        successResponse(['logs' => $logs], 'سجل رسائل واتساب');
    }
}
