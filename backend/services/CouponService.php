<?php
declare(strict_types=1);

namespace App\Services;

use App\Config\Database;
use App\Exceptions\ValidationException;

class CouponService
{
    private \PDO $db;

    public function __construct() { $this->db = Database::getInstance(); }

    public function validate(string $code, float $subtotal, ?array $user): array
    {
        $code = strtoupper(trim($code));

        $stmt = $this->db->prepare(
            'SELECT * FROM coupons WHERE code = ? AND is_active = 1'
        );
        $stmt->execute([$code]);
        $coupon = $stmt->fetch();

        if (!$coupon) {
            throw new ValidationException(['code' => ['رمز الخصم غير صالح أو غير موجود']]);
        }

        // Expiry
        if ($coupon['valid_until'] && strtotime($coupon['valid_until']) < time()) {
            throw new ValidationException(['code' => ['رمز الخصم منتهي الصلاحية']]);
        }

        // Valid from
        if ($coupon['valid_from'] && strtotime($coupon['valid_from']) > time()) {
            throw new ValidationException(['code' => ['رمز الخصم ليس صالحاً بعد']]);
        }

        // Global usage limit
        if ($coupon['usage_limit'] && (int)$coupon['times_used'] >= (int)$coupon['usage_limit']) {
            throw new ValidationException(['code' => ['تم استنفاد الحد الأقصى لاستخدامات هذا الرمز']]);
        }

        // Minimum spend
        if ($coupon['min_spend'] && $subtotal < (float)$coupon['min_spend']) {
            throw new ValidationException(['code' => [
                'الحد الأدنى للطلب لاستخدام هذا الرمز هو ' . number_format((float)$coupon['min_spend'], 2) . ' ريال'
            ]]);
        }

        // Per-user usage limit
        if ($user && $coupon['usage_per_user']) {
            $stmt = $this->db->prepare(
                'SELECT COUNT(*) FROM coupon_usage WHERE coupon_id = ? AND user_id = ?'
            );
            $stmt->execute([$coupon['id'], $user['id']]);
            if ((int)$stmt->fetchColumn() >= (int)$coupon['usage_per_user']) {
                throw new ValidationException(['code' => ['لقد استخدمت هذا الرمز الحد الأقصى المسموح به']]);
            }
        }

        // Calculate discount preview
        $discount = 0.0;
        if ($coupon['discount_type'] === 'percentage') {
            $discount = $subtotal * ($coupon['discount_value'] / 100);
            if ($coupon['max_discount']) $discount = min($discount, (float)$coupon['max_discount']);
        } else {
            $discount = (float)$coupon['discount_value'];
        }
        $discount = min($discount, $subtotal);

        return [
            'id'            => (string)$coupon['id'],
            'code'          => $coupon['code'],
            'description'   => $coupon['description'],
            'discountType'  => $coupon['discount_type'],
            'discountValue' => (float)$coupon['discount_value'],
            'calculatedDiscount' => round($discount, 2),
            'minSpend'      => $coupon['min_spend'] ? (float)$coupon['min_spend'] : null,
            'maxDiscount'   => $coupon['max_discount'] ? (float)$coupon['max_discount'] : null,
            'validUntil'    => $coupon['valid_until'],
            'isActive'      => (bool)$coupon['is_active'],
        ];
    }

    public function list(int $page, int $perPage): array
    {
        $total = (int)$this->db->query('SELECT COUNT(*) FROM coupons')->fetchColumn();
        $offset = ($page - 1) * $perPage;
        $stmt = $this->db->prepare('SELECT * FROM coupons ORDER BY created_at DESC LIMIT ? OFFSET ?');
        $stmt->execute([$perPage, $offset]);
        $rows = $stmt->fetchAll();
        return paginate(array_map(fn($r) => $this->format($r), $rows), $total, $page, $perPage);
    }

    public function create(array $data): array
    {
        $stmt = $this->db->prepare(
            'INSERT INTO coupons (code, description, discount_type, discount_value, min_spend, max_discount, usage_limit, usage_per_user, is_active, valid_from, valid_until)
             VALUES (?,?,?,?,?,?,?,?,?,?,?)'
        );
        $stmt->execute([
            strtoupper(sanitizeString($data['code'], 50)),
            sanitizeString($data['description'] ?? '', 500),
            in_array($data['discount_type'], ['percentage','fixed']) ? $data['discount_type'] : 'fixed',
            (float)$data['discount_value'],
            isset($data['min_spend']) ? (float)$data['min_spend'] : null,
            isset($data['max_discount']) ? (float)$data['max_discount'] : null,
            isset($data['usage_limit']) ? (int)$data['usage_limit'] : null,
            isset($data['usage_per_user']) ? (int)$data['usage_per_user'] : null,
            1,
            $data['valid_from'] ?? null,
            $data['valid_until'] ?? null,
        ]);
        $id = (int)$this->db->lastInsertId();
        AuditLogService::log('coupon.created', 'coupons', (string)$id, null, ['code' => $data['code']]);
        return $this->getById($id);
    }

    public function update(int $id, array $data): array
    {
        $fields = []; $binds = [];
        if (isset($data['description']))   { $fields[] = 'description = ?';   $binds[] = sanitizeString($data['description'], 500); }
        if (isset($data['discount_value'])) { $fields[] = 'discount_value = ?'; $binds[] = (float)$data['discount_value']; }
        if (isset($data['is_active']))     { $fields[] = 'is_active = ?';     $binds[] = (int)(bool)$data['is_active']; }
        if (isset($data['valid_until']))   { $fields[] = 'valid_until = ?';   $binds[] = $data['valid_until']; }
        if (isset($data['usage_limit']))   { $fields[] = 'usage_limit = ?';   $binds[] = (int)$data['usage_limit']; }
        if ($fields) {
            $binds[] = $id;
            $this->db->prepare('UPDATE coupons SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($binds);
        }
        AuditLogService::log('coupon.updated', 'coupons', (string)$id);
        return $this->getById($id);
    }

    public function delete(int $id): void
    {
        $this->db->prepare('DELETE FROM coupons WHERE id = ?')->execute([$id]);
        AuditLogService::log('coupon.deleted', 'coupons', (string)$id);
    }

    private function getById(int $id): array
    {
        $stmt = $this->db->prepare('SELECT * FROM coupons WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $this->format($row);
    }

    private function format(array $row): array
    {
        return [
            'id'            => (string)$row['id'],
            'code'          => $row['code'],
            'description'   => $row['description'],
            'discountType'  => $row['discount_type'],
            'discountValue' => (float)$row['discount_value'],
            'minSpend'      => $row['min_spend'] ? (float)$row['min_spend'] : null,
            'maxDiscount'   => $row['max_discount'] ? (float)$row['max_discount'] : null,
            'usageLimit'    => $row['usage_limit'] ? (int)$row['usage_limit'] : null,
            'timesUsed'     => (int)$row['times_used'],
            'isActive'      => (bool)$row['is_active'],
            'validFrom'     => $row['valid_from'],
            'validUntil'    => $row['valid_until'],
        ];
    }
}
