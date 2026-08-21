<?php
/**
 * IQRAA — Admin Payment Controller
 * Allows store owner to view all transactions, manage active payment gateways, and process refunds.
 */

declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Services\SettingsService;
use App\Services\AuditLogService;

class AdminPaymentController
{
    /**
     * GET /api/v1/admin/payments
     */
    public function index(): void
    {
        $db = Database::getInstance();
        $params = [];
        $where = ['1=1'];

        $status = trim($_GET['status'] ?? '');
        if (!empty($status)) {
            $where[] = 'p.status = ?';
            $params[] = $status;
        }

        $method = trim($_GET['method'] ?? '');
        if (!empty($method)) {
            $where[] = 'p.method = ?';
            $params[] = $method;
        }

        $search = trim($_GET['search'] ?? '');
        if (!empty($search)) {
            $where[] = '(o.order_number LIKE ? OR o.customer_name LIKE ? OR p.provider_ref LIKE ?)';
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
        }

        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = min(100, max(10, (int)($_GET['limit'] ?? 20)));
        $offset = ($page - 1) * $limit;

        $whereSql = implode(' AND ', $where);

        // Count
        $countStmt = $db->prepare("
            SELECT COUNT(*) 
            FROM payments p 
            JOIN orders o ON o.id = p.order_id 
            WHERE {$whereSql}
        ");
        $countStmt->execute($params);
        $total = (int)$countStmt->fetchColumn();

        // Fetch
        $stmt = $db->prepare("
            SELECT 
                p.id,
                p.order_id,
                o.order_number,
                o.customer_name,
                o.customer_email,
                o.customer_phone,
                p.provider,
                p.provider_ref,
                p.method,
                p.amount,
                p.currency,
                p.status,
                p.gateway_response,
                p.paid_at,
                p.created_at,
                p.updated_at
            FROM payments p
            JOIN orders o ON o.id = p.order_id
            WHERE {$whereSql}
            ORDER BY p.id DESC
            LIMIT {$limit} OFFSET {$offset}
        ");
        $stmt->execute($params);
        $items = $stmt->fetchAll();

        foreach ($items as &$item) {
            $item['gateway_response'] = $item['gateway_response'] ? json_decode($item['gateway_response'], true) : null;
        }

        successResponse([
            'items' => $items,
            'total' => $total,
            'page' => $page,
            'limit' => $limit,
            'total_pages' => ceil($total / $limit)
        ], 'تم جلب سجل المدفوعات');
    }

    /**
     * POST /api/v1/admin/payments/{id}/refund
     */
    public function refund(array $vars): void
    {
        $id = (int)($vars['id'] ?? 0);
        $db = Database::getInstance();

        $stmt = $db->prepare('SELECT * FROM payments WHERE id = ?');
        $stmt->execute([$id]);
        $payment = $stmt->fetch();

        if (!$payment) {
            errorResponse('عملية الدفع غير موجودة', 404);
        }

        if ($payment['status'] === 'refunded') {
            errorResponse('تم استرداد هذا المبلغ مسبقاً', 422);
        }

        $db->beginTransaction();
        try {
            // Update payment status
            $upPay = $db->prepare('UPDATE payments SET status = "refunded", updated_at = CURRENT_TIMESTAMP WHERE id = ?');
            $upPay->execute([$id]);

            // Update order payment_status
            $upOrd = $db->prepare('UPDATE orders SET payment_status = "refunded", updated_at = CURRENT_TIMESTAMP WHERE id = ?');
            $upOrd->execute([$payment['order_id']]);

            AuditLogService::log(
                'payment.refund',
                'payments',
                (string)$id,
                ['status' => $payment['status']],
                ['status' => 'refunded', 'amount' => $payment['amount']]
            );

            $db->commit();
            successResponse(['id' => $id, 'status' => 'refunded'], 'تم معالجة استرداد المبلغ بنجاح');
        } catch (\Throwable $e) {
            $db->rollBack();
            errorResponse('فشل في تنفيذ الاسترداد: ' . $e->getMessage(), 500);
        }
    }

    /**
     * GET /api/v1/admin/payments/gateways
     */
    public function getGateways(): void
    {
        $defaultGateways = [
            'cod' => [
                'id' => 'cod',
                'name_ar' => 'الدفع عند الاستلام (COD)',
                'name_en' => 'Cash On Delivery',
                'enabled' => true,
                'description' => 'دفع نقدي أو عبر نقاط البيع المتنقلة عند تسليم الشحنة الطبية',
                'fee' => 0,
            ],
            'credit_card' => [
                'id' => 'credit_card',
                'name_ar' => 'البطاقات الائتمانية (Visa / Mastercard / Mada)',
                'name_en' => 'Credit / Debit Cards',
                'enabled' => true,
                'description' => 'بوابة دفع إلكتروني فورية مشفرة بالكامل',
                'fee' => 0,
            ],
            'bank_transfer' => [
                'id' => 'bank_transfer',
                'name_ar' => 'التحويل البنكي المباشر (IBAN)',
                'name_en' => 'Bank Wire Transfer',
                'enabled' => true,
                'description' => 'تحويل رسمي لحساب المنصة مع رفع إشعار التحويل',
                'fee' => 0,
            ],
            'org_credit' => [
                'id' => 'org_credit',
                'name_ar' => 'الائتمان المؤسسي للمستشفيات (B2B Credit)',
                'name_en' => 'B2B Institutional Credit',
                'enabled' => true,
                'description' => 'خصم مباشر من الحد الائتماني المعتمد للمستشفى أو المركز الطبي',
                'fee' => 0,
            ],
        ];

        $saved = SettingsService::get('payment_gateways_config', null);
        $gateways = is_array($saved) ? $saved : $defaultGateways;

        successResponse($gateways, 'بوابات وطرق الدفع');
    }

    /**
     * PUT /api/v1/admin/payments/gateways
     */
    public function updateGateways(): void
    {
        $body = getJsonBody();
        if (empty($body) || !is_array($body)) {
            errorResponse('البيانات غير صالحة', 422);
        }

        SettingsService::setMultiple([
            'payment_gateways_config' => $body
        ]);

        AuditLogService::log(
            'payment.gateways_update',
            'payments',
            'gateways_config',
            null,
            $body
        );

        successResponse($body, 'تم تحديث إعدادات بوابات الدفع بنجاح');
    }
}
