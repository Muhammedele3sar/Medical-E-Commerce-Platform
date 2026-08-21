<?php
/**
 * IQRAA — Admin Users Controller
 * Super Admin management of platform administrators, role assignment, status toggles.
 */

declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Services\AuditLogService;

class AdminUserController
{
    /**
     * GET /api/v1/admin/users
     */
    public function index(): void
    {
        $db = Database::getInstance();
        $params = [];
        $where = ['1=1'];

        $roleId = trim($_GET['role_id'] ?? '');
        if (!empty($roleId)) {
            $where[] = 'u.role_id = ?';
            $params[] = (int)$roleId;
        }

        $search = trim($_GET['search'] ?? '');
        if (!empty($search)) {
            $where[] = '(u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)';
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
        }

        $whereSql = implode(' AND ', $where);

        $stmt = $db->prepare("
            SELECT 
                u.id,
                u.name,
                u.email,
                u.phone,
                u.role_id,
                r.name AS role_name,
                r.slug AS role_slug,
                u.avatar_url,
                u.is_verified,
                u.status,
                u.last_login_at,
                u.created_at,
                u.updated_at
            FROM users u
            JOIN roles r ON r.id = u.role_id
            WHERE {$whereSql}
            ORDER BY u.id DESC
        ");
        $stmt->execute($params);
        $users = $stmt->fetchAll();

        // Strip password hashes
        successResponse($users, 'قائمة مدراء ومستخدمي النظام');
    }

    /**
     * POST /api/v1/admin/users
     */
    public function store(): void
    {
        $body = getJsonBody();
        $name = trim($body['name'] ?? '');
        $email = trim(strtolower($body['email'] ?? ''));
        $phone = trim($body['phone'] ?? '');
        $password = $body['password'] ?? '';
        $roleId = (int)($body['role_id'] ?? 2); // Default to admin or specified role
        $status = $body['status'] ?? 'active';

        if (empty($name) || empty($email) || empty($password)) {
            errorResponse('الاسم، البريد الإلكتروني وكلمة المرور حقول مطلوبة', 422);
        }

        $db = Database::getInstance();

        // Check duplicate email
        $check = $db->prepare('SELECT id FROM users WHERE email = ?');
        $check->execute([$email]);
        if ($check->fetch()) {
            errorResponse('البريد الإلكتروني مسجل مسبقاً', 422);
        }

        $hash = password_hash($password, PASSWORD_BCRYPT);

        $stmt = $db->prepare('
            INSERT INTO users (name, email, phone, password_hash, role_id, is_verified, status)
            VALUES (?, ?, ?, ?, ?, 1, ?)
        ');
        $stmt->execute([$name, $email, $phone, $hash, $roleId, $status]);
        $id = (int)$db->lastInsertId();

        AuditLogService::log(
            'admin_user.create',
            'users',
            (string)$id,
            null,
            ['name' => $name, 'email' => $email, 'role_id' => $roleId, 'status' => $status]
        );

        createdResponse(['id' => (string)$id, 'name' => $name, 'email' => $email], 'تم إنشاء حساب المسؤول بنجاح');
    }

    /**
     * PUT /api/v1/admin/users/{id}
     */
    public function update(array $params): void
    {
        $id = (int)($params['id'] ?? 0);
        $body = getJsonBody();

        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT * FROM users WHERE id = ?');
        $stmt->execute([$id]);
        $old = $stmt->fetch();
        if (!$old) {
            errorResponse('المستخدم غير موجود', 404);
        }

        $name = trim($body['name'] ?? $old['name']);
        $phone = trim($body['phone'] ?? $old['phone']);
        $roleId = isset($body['role_id']) ? (int)$body['role_id'] : (int)$old['role_id'];
        $status = trim($body['status'] ?? $old['status']);

        $hash = $old['password_hash'];
        if (!empty($body['password'])) {
            $hash = password_hash($body['password'], PASSWORD_BCRYPT);
        }

        $up = $db->prepare('
            UPDATE users 
            SET name = ?, phone = ?, role_id = ?, status = ?, password_hash = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ');
        $up->execute([$name, $phone, $roleId, $status, $hash, $id]);

        AuditLogService::log(
            'admin_user.update',
            'users',
            (string)$id,
            ['name' => $old['name'], 'role_id' => $old['role_id'], 'status' => $old['status']],
            ['name' => $name, 'role_id' => $roleId, 'status' => $status]
        );

        successResponse(['id' => (string)$id, 'name' => $name], 'تم تحديث حساب المسؤول بنجاح');
    }

    /**
     * DELETE /api/v1/admin/users/{id}
     */
    public function destroy(array $params): void
    {
        $id = (int)($params['id'] ?? 0);
        $currentUserId = (int)($GLOBALS['auth_user']['id'] ?? 0);

        if ($id === $currentUserId) {
            errorResponse('لا يمكنك حذف حسابك الحالي أثناء تسجيل الدخول', 400);
        }

        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT * FROM users WHERE id = ?');
        $stmt->execute([$id]);
        $old = $stmt->fetch();
        if (!$old) {
            errorResponse('المستخدم غير موجود', 404);
        }

        $del = $db->prepare('DELETE FROM users WHERE id = ?');
        $del->execute([$id]);

        AuditLogService::log('admin_user.delete', 'users', (string)$id, ['name' => $old['name'], 'email' => $old['email']]);

        successResponse(['id' => (string)$id], 'تم حذف الحساب بنجاح');
    }
}
