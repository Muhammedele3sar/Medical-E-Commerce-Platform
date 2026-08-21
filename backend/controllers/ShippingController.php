<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Services\SettingsService;
use App\Services\AuditLogService;

class ShippingController
{
    private \PDO $db;

    public function __construct() { $this->db = Database::getInstance(); }

    public function methods(array $params): void
    {
        $stmt = $this->db->query('SELECT * FROM shipping_methods WHERE is_active = 1 ORDER BY sort_order ASC');
        $rows = $stmt->fetchAll();
        $items = array_map(fn($r) => [
            'id'            => (string)$r['id'],
            'name'          => $r['name'],
            'description'   => $r['description'],
            'price'         => (float)$r['price'],
            'estimatedDays' => $r['estimated_days'],
            'provider'      => $r['provider'] ?? 'local',
            'isActive'      => (bool)$r['is_active'],
            'sortOrder'     => (int)$r['sort_order'],
        ], $rows);
        successResponse($items, 'تم جلب طرق الشحن المتاحة');
    }

    public function adminMethods(array $params): void
    {
        $stmt = $this->db->query('SELECT * FROM shipping_methods ORDER BY sort_order ASC, id ASC');
        $rows = $stmt->fetchAll();
        $items = array_map(fn($r) => [
            'id'            => (string)$r['id'],
            'name'          => $r['name'],
            'description'   => $r['description'],
            'price'         => (float)$r['price'],
            'estimatedDays' => $r['estimated_days'],
            'provider'      => $r['provider'] ?? 'local',
            'isActive'      => (bool)$r['is_active'],
            'sortOrder'     => (int)$r['sort_order'],
            'createdAt'     => $r['created_at'],
        ], $rows);
        successResponse($items, 'جميع طرق الشحن للإدارة');
    }

    public function createMethod(): void
    {
        $body = getJsonBody();
        $name = trim($body['name'] ?? '');
        $description = trim($body['description'] ?? '');
        $price = (float)($body['price'] ?? 0);
        $estimatedDays = trim($body['estimatedDays'] ?? $body['estimated_days'] ?? '1-3 أيام');
        $provider = trim($body['provider'] ?? 'local');
        $isActive = isset($body['isActive']) ? (int)(bool)$body['isActive'] : 1;
        $sortOrder = (int)($body['sortOrder'] ?? 0);

        if (empty($name)) {
            errorResponse('اسم طريقة الشحن مطلوب', 422);
        }

        $stmt = $this->db->prepare('
            INSERT INTO shipping_methods (name, description, price, estimated_days, provider, is_active, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ');
        $stmt->execute([$name, $description, $price, $estimatedDays, $provider, $isActive, $sortOrder]);
        $id = (int)$this->db->lastInsertId();

        AuditLogService::log('shipping.create', 'shipping_methods', (string)$id, null, $body);

        createdResponse(['id' => (string)$id, 'name' => $name, 'price' => $price], 'تم إنشاء طريقة الشحن بنجاح');
    }

    public function updateMethod(array $params): void
    {
        $id = (int)($params['id'] ?? 0);
        $body = getJsonBody();

        $stmt = $this->db->prepare('SELECT * FROM shipping_methods WHERE id = ?');
        $stmt->execute([$id]);
        $old = $stmt->fetch();
        if (!$old) {
            errorResponse('طريقة الشحن غير موجودة', 404);
        }

        $name = trim($body['name'] ?? $old['name']);
        $description = trim($body['description'] ?? $old['description']);
        $price = isset($body['price']) ? (float)$body['price'] : (float)$old['price'];
        $estimatedDays = trim($body['estimatedDays'] ?? $body['estimated_days'] ?? $old['estimated_days']);
        $provider = trim($body['provider'] ?? $old['provider']);
        $isActive = isset($body['isActive']) ? (int)(bool)$body['isActive'] : (isset($body['is_active']) ? (int)(bool)$body['is_active'] : (int)$old['is_active']);
        $sortOrder = isset($body['sortOrder']) ? (int)$body['sortOrder'] : (int)$old['sort_order'];

        $up = $this->db->prepare('
            UPDATE shipping_methods 
            SET name = ?, description = ?, price = ?, estimated_days = ?, provider = ?, is_active = ?, sort_order = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ');
        $up->execute([$name, $description, $price, $estimatedDays, $provider, $isActive, $sortOrder, $id]);

        AuditLogService::log('shipping.update', 'shipping_methods', (string)$id, $old, $body);

        successResponse(['id' => (string)$id, 'name' => $name, 'price' => $price], 'تم تحديث طريقة الشحن');
    }

    public function deleteMethod(array $params): void
    {
        $id = (int)($params['id'] ?? 0);
        $stmt = $this->db->prepare('SELECT * FROM shipping_methods WHERE id = ?');
        $stmt->execute([$id]);
        $old = $stmt->fetch();
        if (!$old) {
            errorResponse('طريقة الشحن غير موجودة', 404);
        }

        $del = $this->db->prepare('DELETE FROM shipping_methods WHERE id = ?');
        $del->execute([$id]);

        AuditLogService::log('shipping.delete', 'shipping_methods', (string)$id, $old);

        successResponse(['id' => (string)$id], 'تم حذف طريقة الشحن');
    }

    public function getZones(): void
    {
        $defaultZones = [
            [
                'id' => 'zone-riyadh',
                'name_ar' => 'منطقة الرياض والوسطى',
                'name_en' => 'Riyadh & Central Region',
                'cities' => ['الرياض', 'الخرج', 'الدرعية', 'المجمعة', 'الدوادمي'],
                'shipping_fee' => 35.0,
                'estimated_days' => '24-48 ساعة',
                'is_active' => true,
            ],
            [
                'id' => 'zone-western',
                'name_ar' => 'المنطقة الغربية (مكة وجدة والمدينة)',
                'name_en' => 'Western Region',
                'cities' => ['جدة', 'مكة المكرمة', 'المدينة المنورة', 'الطائف', 'ينبع'],
                'shipping_fee' => 45.0,
                'estimated_days' => '2-3 أيام',
                'is_active' => true,
            ],
            [
                'id' => 'zone-eastern',
                'name_ar' => 'المنطقة الشرقية',
                'name_en' => 'Eastern Region',
                'cities' => ['الدمام', 'الخبر', 'الظهران', 'الجبيل', 'الأحساء', 'القطيف'],
                'shipping_fee' => 45.0,
                'estimated_days' => '2-3 أيام',
                'is_active' => true,
            ],
            [
                'id' => 'zone-southern-northern',
                'name_ar' => 'المناطق الجنوبية والشمالية',
                'name_en' => 'Southern & Northern Regions',
                'cities' => ['أبها', 'خميس مشيط', 'جازان', 'تبوك', 'حائل', 'نجران', 'عرعر'],
                'shipping_fee' => 60.0,
                'estimated_days' => '3-5 أيام',
                'is_active' => true,
            ],
        ];

        $saved = SettingsService::get('shipping_zones_config', null);
        $zones = is_array($saved) ? $saved : $defaultZones;
        successResponse($zones, 'المناطق الجغرافية للشحن');
    }

    public function updateZones(): void
    {
        $body = getJsonBody();
        if (empty($body) || !is_array($body)) {
            errorResponse('البيانات غير صالحة', 422);
        }

        SettingsService::setMultiple([
            'shipping_zones_config' => $body
        ]);

        AuditLogService::log('shipping.zones_update', 'shipping_zones', 'config', null, $body);

        successResponse($body, 'تم تحديث مناطق الشحن والأسعار بنجاح');
    }

    public function calculate(array $params): void
    {
        $body     = getRequestBody();
        $methodId = (int)($body['shipping_method_id'] ?? 1);
        $stmt     = $this->db->prepare('SELECT * FROM shipping_methods WHERE id = ? AND is_active = 1');
        $stmt->execute([$methodId]);
        $method = $stmt->fetch();
        if (!$method) errorResponse('طريقة الشحن غير موجودة', 404);

        successResponse([
            'methodId'      => (string)$method['id'],
            'name'          => $method['name'],
            'fee'           => (float)$method['price'],
            'estimatedDays' => $method['estimated_days'],
        ], 'تم حساب تكلفة الشحن');
    }

    public function store(array $params): void
    {
        $body = getRequestBody();
        if (empty($body['order_id'])) errorResponse('order_id مطلوب', 400);

        $stmt = $this->db->prepare('SELECT * FROM shipments WHERE order_id = ?');
        $stmt->execute([(int)$body['order_id']]);
        $existing = $stmt->fetch();

        if ($existing) {
            successResponse($this->format($existing), 'الشحنة موجودة مسبقاً');
            return;
        }

        $tracking = 'TRK-IQRAA-' . strtoupper(bin2hex(random_bytes(4)));
        $this->db->prepare(
            'INSERT INTO shipments (order_id, tracking_number, status, estimated_delivery) VALUES (?, ?, "pending", ?)'
        )->execute([(int)$body['order_id'], $tracking, date('Y-m-d', strtotime('+3 days'))]);

        $id   = (int)$this->db->lastInsertId();
        $stmt = $this->db->prepare('SELECT * FROM shipments WHERE id = ?');
        $stmt->execute([$id]);
        createdResponse($this->format($stmt->fetch()), 'تم إنشاء الشحنة بنجاح');
    }

    public function show(array $params): void
    {
        $stmt = $this->db->prepare('SELECT * FROM shipments WHERE id = ?');
        $stmt->execute([(int)$params['id']]);
        $row = $stmt->fetch();
        if (!$row) errorResponse('الشحنة غير موجودة', 404);
        successResponse($this->format($row), 'تم جلب الشحنة');
    }

    public function tracking(array $params): void
    {
        $stmt = $this->db->prepare('SELECT * FROM shipment_tracking WHERE shipment_id = ? ORDER BY occurred_at ASC');
        $stmt->execute([(int)$params['id']]);
        $rows = $stmt->fetchAll();
        successResponse(array_map(fn($r) => [
            'status'      => $r['status'],
            'location'    => $r['location'],
            'description' => $r['description'],
            'time'        => $r['occurred_at'],
        ], $rows), 'تم جلب بيانات التتبع');
    }

    private function format(array $r): array
    {
        return [
            'id'               => (string)$r['id'],
            'orderId'          => (string)$r['order_id'],
            'trackingNumber'   => $r['tracking_number'],
            'status'           => $r['status'],
            'estimatedDelivery'=> $r['estimated_delivery'],
            'actualDelivery'   => $r['actual_delivery'],
        ];
    }
}
