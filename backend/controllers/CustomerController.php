<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;
use App\Services\AuditLogService;

class CustomerController
{
    private \PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function index(array $params): void
    {
        ['page' => $p, 'per_page' => $pp, 'offset' => $offset] = getPaginationParams();

        $search = sanitizeString($_GET['search'] ?? '', 200);
        $where  = 'WHERE r.slug = "customer"';
        $binds  = [];

        if (!empty($search)) {
            $where .= ' AND (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)';
            $s = "%{$search}%";
            $binds = [$s, $s, $s];
        }

        $countStmt = $this->db->prepare("SELECT COUNT(*) FROM users u JOIN roles r ON r.id = u.role_id {$where}");
        $countStmt->execute($binds);
        $total = (int)$countStmt->fetchColumn();

        $stmt = $this->db->prepare(
            "SELECT u.*, r.slug AS role_slug,
                    (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS total_orders,
                    (SELECT COALESCE(SUM(o.total), 0) FROM orders o WHERE o.user_id = u.id) AS total_spent
             FROM users u
             JOIN roles r ON r.id = u.role_id
             {$where}
             ORDER BY u.created_at DESC
             LIMIT ? OFFSET ?"
        );
        $stmt->execute(array_merge($binds, [$pp, $offset]));
        $rows = $stmt->fetchAll();

        $items = array_map(fn($r) => [
            'id' => (string)$r['id'],
            'name' => $r['name'],
            'email' => $r['email'],
            'phone' => $r['phone'],
            'isVerified' => (bool)$r['is_verified'],
            'loyaltyPoints' => (int)$r['loyalty_points'],
            'status' => $r['status'],
            'totalOrders' => (int)$r['total_orders'],
            'totalSpent' => (float)$r['total_spent'],
            'createdAt' => $r['created_at'],
        ], $rows);

        successResponse(paginate($items, $total, $p, $pp), 'تم جلب قائمة العملاء بنجاح');
    }

    public function show(array $params): void
    {
        $stmt = $this->db->prepare('SELECT u.*, r.slug AS role_slug FROM users u JOIN roles r ON r.id = u.role_id WHERE u.id = ?');
        $stmt->execute([(int)$params['id']]);
        $customer = $stmt->fetch();
        if (!$customer) throw new NotFoundException('العميل غير موجود');

        $ordersStmt = $this->db->prepare('SELECT id, order_number, total, status, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 10');
        $ordersStmt->execute([(int)$params['id']]);
        $orders = $ordersStmt->fetchAll();

        $addressesStmt = $this->db->prepare('SELECT * FROM addresses WHERE user_id = ?');
        $addressesStmt->execute([(int)$params['id']]);
        $addresses = $addressesStmt->fetchAll();

        successResponse([
            'id' => (string)$customer['id'],
            'name' => $customer['name'],
            'email' => $customer['email'],
            'phone' => $customer['phone'],
            'isVerified' => (bool)$customer['is_verified'],
            'loyaltyPoints' => (int)$customer['loyalty_points'],
            'status' => $customer['status'],
            'createdAt' => $customer['created_at'],
            'recentOrders' => $orders,
            'addresses' => $addresses,
        ], 'تم جلب تفاصيل العميل بنجاح');
    }

    public function store(array $params): void
    {
        $body = getRequestBody();
        if (empty($body['name']) || empty($body['email']) || empty($body['password'])) {
            throw new ValidationException(['error' => ['الاسم والبريد الإلكتروني وكلمة المرور مطلوبة']]);
        }

        $stmt = $this->db->prepare('SELECT id FROM users WHERE email = ?');
        $stmt->execute([sanitizeEmail($body['email'])]);
        if ($stmt->fetch()) {
            throw new ValidationException(['email' => ['البريد الإلكتروني مستخدم بالفعل']]);
        }

        $roleStmt = $this->db->prepare('SELECT id FROM roles WHERE slug = "customer"');
        $roleStmt->execute();
        $roleId = (int)$roleStmt->fetchColumn();

        $hash = password_hash($body['password'], PASSWORD_BCRYPT, ['cost' => 12]);
        $this->db->prepare(
            'INSERT INTO users (name, email, phone, password_hash, role_id, is_verified, status)
             VALUES (?, ?, ?, ?, ?, 1, "active")'
        )->execute([
            sanitizeString($body['name'], 200),
            sanitizeEmail($body['email']),
            sanitizeString($body['phone'] ?? '', 30) ?: null,
            $hash,
            $roleId,
        ]);

        $id = (int)$this->db->lastInsertId();
        $this->db->prepare('INSERT INTO loyalty_accounts (user_id) VALUES (?)')->execute([$id]);

        AuditLogService::log('customer.created', 'users', (string)$id, null, ['name' => $body['name'], 'email' => $body['email']]);

        createdResponse(['id' => (string)$id], 'تم إضافة العميل بنجاح');
    }

    public function update(array $params): void
    {
        $id = (int)$params['id'];
        $body = getRequestBody();

        $stmt = $this->db->prepare('SELECT * FROM users WHERE id = ?');
        $stmt->execute([$id]);
        $existing = $stmt->fetch();
        if (!$existing) throw new NotFoundException('العميل غير موجود');

        $fields = []; $binds = [];
        if (isset($body['name'])) { $fields[] = 'name = ?'; $binds[] = sanitizeString($body['name'], 200); }
        if (isset($body['phone'])) { $fields[] = 'phone = ?'; $binds[] = sanitizeString($body['phone'], 30); }
        if (isset($body['status'])) { $fields[] = 'status = ?'; $binds[] = sanitizeString($body['status'], 20); }
        if (isset($body['loyaltyPoints'])) { $fields[] = 'loyalty_points = ?'; $binds[] = (int)$body['loyaltyPoints']; }

        if ($fields) {
            $binds[] = $id;
            $this->db->prepare('UPDATE users SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($binds);
        }

        AuditLogService::log('customer.updated', 'users', (string)$id, $existing, $body);

        successResponse(null, 'تم تحديث بيانات العميل بنجاح');
    }

    public function destroy(array $params): void
    {
        $id = (int)$params['id'];
        $this->db->prepare('UPDATE users SET status = "suspended" WHERE id = ?')->execute([$id]);
        AuditLogService::log('customer.suspended', 'users', (string)$id);
        successResponse(null, 'تم تعطيل حساب العميل بنجاح');
    }
}
