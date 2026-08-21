<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;
use App\Services\AuditLogService;

class RoleController
{
    private \PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function index(array $params): void
    {
        $stmt = $this->db->query(
            'SELECT r.*,
                    (SELECT COUNT(*) FROM users u WHERE u.role_id = r.id) AS users_count
             FROM roles r
             ORDER BY r.id ASC'
        );
        $roles = $stmt->fetchAll();

        $items = [];
        foreach ($roles as $r) {
            $pStmt = $this->db->prepare(
                'SELECT p.slug FROM permissions p
                 JOIN role_permissions rp ON rp.permission_id = p.id
                 WHERE rp.role_id = ?'
            );
            $pStmt->execute([$r['id']]);
            $permissions = $pStmt->fetchAll(\PDO::FETCH_COLUMN);

            $items[] = [
                'id' => (string)$r['id'],
                'name' => $r['name'],
                'slug' => $r['slug'],
                'description' => $r['description'],
                'usersCount' => (int)$r['users_count'],
                'permissions' => $permissions,
            ];
        }

        successResponse($items, 'تم جلب الأدوار بنجاح');
    }

    public function store(array $params): void
    {
        $body = getRequestBody();
        if (empty($body['name']) || empty($body['slug'])) {
            throw new ValidationException(['error' => ['اسم الدور والرمز التعريفي مطلوبان']]);
        }

        $this->db->prepare(
            'INSERT INTO roles (name, slug, description, is_system) VALUES (?, ?, ?, 0)'
        )->execute([
            sanitizeString($body['name'], 100),
            slugify($body['slug']),
            sanitizeString($body['description'] ?? '', 500) ?: null,
        ]);

        $roleId = (int)$this->db->lastInsertId();

        if (!empty($body['permissions']) && is_array($body['permissions'])) {
            $permStmt = $this->db->prepare('SELECT id FROM permissions WHERE slug = ?');
            $rpStmt = $this->db->prepare('INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)');
            foreach ($body['permissions'] as $slug) {
                $permStmt->execute([$slug]);
                $pId = $permStmt->fetchColumn();
                if ($pId) {
                    $rpStmt->execute([$roleId, $pId]);
                }
            }
        }

        AuditLogService::log('role.created', 'roles', (string)$roleId, null, ['name' => $body['name']]);
        createdResponse(['id' => (string)$roleId], 'تم إنشاء الدور بنجاح');
    }

    public function update(array $params): void
    {
        $id = (int)$params['id'];
        $body = getRequestBody();

        $stmt = $this->db->prepare('SELECT * FROM roles WHERE id = ?');
        $stmt->execute([$id]);
        $existing = $stmt->fetch();
        if (!$existing) throw new NotFoundException('الدور غير موجود');

        if (isset($body['name']) || isset($body['description'])) {
            $this->db->prepare('UPDATE roles SET name = ?, description = ? WHERE id = ?')
                ->execute([
                    sanitizeString($body['name'] ?? $existing['name'], 100),
                    sanitizeString($body['description'] ?? $existing['description'], 500),
                    $id,
                ]);
        }

        if (isset($body['permissions']) && is_array($body['permissions'])) {
            $this->db->prepare('DELETE FROM role_permissions WHERE role_id = ?')->execute([$id]);
            $permStmt = $this->db->prepare('SELECT id FROM permissions WHERE slug = ?');
            $rpStmt = $this->db->prepare('INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)');
            foreach ($body['permissions'] as $slug) {
                $permStmt->execute([$slug]);
                $pId = $permStmt->fetchColumn();
                if ($pId) {
                    $rpStmt->execute([$id, $pId]);
                }
            }
        }

        AuditLogService::log('role.updated', 'roles', (string)$id, $existing, $body);
        successResponse(null, 'تم تحديث الدور بنجاح');
    }

    public function destroy(array $params): void
    {
        $id = (int)$params['id'];
        $stmt = $this->db->prepare('SELECT is_system FROM roles WHERE id = ?');
        $stmt->execute([$id]);
        $role = $stmt->fetch();
        if (!$role) throw new NotFoundException('الدور غير موجود');
        if ((bool)$role['is_system']) {
            errorResponse('لا يمكن حذف أدوار النظام الأساسية', 403);
        }

        $this->db->prepare('DELETE FROM roles WHERE id = ?')->execute([$id]);
        AuditLogService::log('role.deleted', 'roles', (string)$id);
        successResponse(null, 'تم حذف الدور بنجاح');
    }

    public function permissions(array $params): void
    {
        $stmt = $this->db->query('SELECT * FROM permissions ORDER BY group_name ASC, name ASC');
        $rows = $stmt->fetchAll();

        $items = array_map(fn($r) => [
            'id' => (string)$r['id'],
            'name' => $r['name'],
            'slug' => $r['slug'],
            'group' => $r['group_name'],
            'description' => $r['description'],
        ], $rows);

        successResponse($items, 'تم جلب الصلاحيات بنجاح');
    }
}
