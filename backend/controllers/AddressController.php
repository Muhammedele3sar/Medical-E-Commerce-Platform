<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Middleware\AuthMiddleware;
use App\Exceptions\NotFoundException;
use App\Exceptions\ForbiddenException;
use App\Exceptions\ValidationException;

class AddressController
{
    private \PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function index(array $params): void
    {
        $user = AuthMiddleware::getUser();
        $stmt = $this->db->prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC');
        $stmt->execute([(int)$user['id']]);
        $rows = $stmt->fetchAll();

        $items = array_map(fn($r) => $this->format($r), $rows);
        successResponse($items, 'تم جلب العناوين بنجاح');
    }

    public function store(array $params): void
    {
        $user = AuthMiddleware::getUser();
        $body = getRequestBody();

        if (empty($body['recipientName']) || empty($body['phone']) || empty($body['city']) || empty($body['street'])) {
            throw new ValidationException(['error' => ['الاسم ورقم الهاتف والمدينة والشارع مطلوبة']]);
        }

        $isDefault = !empty($body['isDefault']) ? 1 : 0;
        if ($isDefault) {
            $this->db->prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?')->execute([(int)$user['id']]);
        }

        $this->db->prepare(
            'INSERT INTO addresses (user_id, title, recipient_name, phone, city, area, street, building, floor, apartment, notes, is_default)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )->execute([
            (int)$user['id'],
            sanitizeString($body['title'] ?? 'عنوان التوصيل', 200),
            sanitizeString($body['recipientName'], 200),
            sanitizeString($body['phone'], 30),
            sanitizeString($body['city'], 100),
            sanitizeString($body['area'] ?? '', 100) ?: null,
            sanitizeString($body['street'], 300),
            sanitizeString($body['building'] ?? '', 200) ?: null,
            sanitizeString($body['floor'] ?? '', 50) ?: null,
            sanitizeString($body['apartment'] ?? '', 50) ?: null,
            sanitizeString($body['notes'] ?? '', 500) ?: null,
            $isDefault,
        ]);

        $id = (int)$this->db->lastInsertId();
        $stmt = $this->db->prepare('SELECT * FROM addresses WHERE id = ?');
        $stmt->execute([$id]);
        createdResponse($this->format($stmt->fetch()), 'تم إضافة العنوان بنجاح');
    }

    public function update(array $params): void
    {
        $user = AuthMiddleware::getUser();
        $id = (int)$params['id'];

        $stmt = $this->db->prepare('SELECT * FROM addresses WHERE id = ?');
        $stmt->execute([$id]);
        $existing = $stmt->fetch();
        if (!$existing) throw new NotFoundException('العنوان غير موجود');
        if ((int)$existing['user_id'] !== (int)$user['id'] && !in_array($user['role_slug'], ['admin', 'super_admin'], true)) {
            throw new ForbiddenException('لا تملك صلاحية تعديل هذا العنوان');
        }

        $body = getRequestBody();
        if (!empty($body['isDefault'])) {
            $this->db->prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?')->execute([(int)$user['id']]);
        }

        $this->db->prepare(
            'UPDATE addresses SET title = ?, recipient_name = ?, phone = ?, city = ?, area = ?, street = ?, building = ?, floor = ?, apartment = ?, notes = ?, is_default = ? WHERE id = ?'
        )->execute([
            sanitizeString($body['title'] ?? $existing['title'], 200),
            sanitizeString($body['recipientName'] ?? $existing['recipient_name'], 200),
            sanitizeString($body['phone'] ?? $existing['phone'], 30),
            sanitizeString($body['city'] ?? $existing['city'], 100),
            sanitizeString($body['area'] ?? $existing['area'], 100),
            sanitizeString($body['street'] ?? $existing['street'], 300),
            sanitizeString($body['building'] ?? $existing['building'], 200),
            sanitizeString($body['floor'] ?? $existing['floor'], 50),
            sanitizeString($body['apartment'] ?? $existing['apartment'], 50),
            sanitizeString($body['notes'] ?? $existing['notes'], 500),
            isset($body['isDefault']) ? (int)(bool)$body['isDefault'] : (int)$existing['is_default'],
            $id,
        ]);

        $stmt = $this->db->prepare('SELECT * FROM addresses WHERE id = ?');
        $stmt->execute([$id]);
        successResponse($this->format($stmt->fetch()), 'تم تحديث العنوان بنجاح');
    }

    public function destroy(array $params): void
    {
        $user = AuthMiddleware::getUser();
        $id = (int)$params['id'];

        $stmt = $this->db->prepare('SELECT user_id FROM addresses WHERE id = ?');
        $stmt->execute([$id]);
        $existing = $stmt->fetch();
        if (!$existing) throw new NotFoundException('العنوان غير موجود');
        if ((int)$existing['user_id'] !== (int)$user['id'] && !in_array($user['role_slug'], ['admin', 'super_admin'], true)) {
            throw new ForbiddenException('لا تملك صلاحية حذف هذا العنوان');
        }

        $this->db->prepare('DELETE FROM addresses WHERE id = ?')->execute([$id]);
        successResponse(null, 'تم حذف العنوان بنجاح');
    }

    private function format(array $r): array
    {
        return [
            'id' => (string)$r['id'],
            'userId' => (string)$r['user_id'],
            'title' => $r['title'],
            'recipientName' => $r['recipient_name'],
            'phone' => $r['phone'],
            'city' => $r['city'],
            'area' => $r['area'] ?? '',
            'street' => $r['street'] ?? '',
            'building' => $r['building'] ?? '',
            'floor' => $r['floor'] ?? '',
            'apartment' => $r['apartment'] ?? '',
            'notes' => $r['notes'] ?? '',
            'isDefault' => (bool)$r['is_default'],
        ];
    }
}
