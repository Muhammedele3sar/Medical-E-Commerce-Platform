<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Middleware\AuthMiddleware;
use App\Exceptions\NotFoundException;
use App\Exceptions\ForbiddenException;
use App\Exceptions\ValidationException;
use App\Services\AuditLogService;

class OrganizationController
{
    private \PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function index(array $params): void
    {
        $user = AuthMiddleware::getUser();

        if (in_array($user['role_slug'], ['admin', 'super_admin'], true)) {
            $stmt = $this->db->query(
                'SELECT o.*, (SELECT COUNT(*) FROM organization_users ou WHERE ou.organization_id = o.id) AS member_count
                 FROM organizations o ORDER BY o.created_at DESC'
            );
            $rows = $stmt->fetchAll();
            $items = array_map(fn($r) => $this->format($r), $rows);
            successResponse($items, 'تم جلب المؤسسات بنجاح');
            return;
        }

        // For B2B user: only return their assigned organization
        $orgId = (int)($user['organization_id'] ?? 0);
        if (!$orgId) {
            successResponse(null, 'لا توجد مؤسسة مرتبطة بهذا الحساب');
            return;
        }

        $stmt = $this->db->prepare(
            'SELECT o.*, (SELECT COUNT(*) FROM organization_users ou WHERE ou.organization_id = o.id) AS member_count
             FROM organizations o WHERE o.id = ?'
        );
        $stmt->execute([$orgId]);
        $org = $stmt->fetch();
        if (!$org) throw new NotFoundException('المؤسسة غير موجودة');

        successResponse($this->format($org), 'تم جلب بيانات المؤسسة');
    }

    public function show(array $params): void
    {
        $id = (int)$params['id'];
        $this->authorizeOrgAccess($id);

        $stmt = $this->db->prepare(
            'SELECT o.*, (SELECT COUNT(*) FROM organization_users ou WHERE ou.organization_id = o.id) AS member_count
             FROM organizations o WHERE o.id = ?'
        );
        $stmt->execute([$id]);
        $org = $stmt->fetch();
        if (!$org) throw new NotFoundException('المؤسسة غير موجودة');

        successResponse($this->format($org), 'تم جلب تفاصيل المؤسسة');
    }

    public function store(array $params): void
    {
        $body = getRequestBody();
        if (empty($body['name']) || empty($body['contactEmail'])) {
            throw new ValidationException(['error' => ['اسم المؤسسة والبريد الإلكتروني مطلوبان']]);
        }

        $slug = slugify($body['name']);
        $this->db->prepare(
            'INSERT INTO organizations (name, slug, tax_number, commercial_register, medical_license_no, contact_email, contact_phone, address, status, credit_limit, used_credit)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, "verified", ?, 0)'
        )->execute([
            sanitizeString($body['name'], 300),
            $slug,
            sanitizeString($body['taxNumber'] ?? '', 50) ?: null,
            sanitizeString($body['commercialRegister'] ?? '', 50) ?: null,
            sanitizeString($body['medicalLicenseNo'] ?? '', 100) ?: null,
            sanitizeEmail($body['contactEmail']),
            sanitizeString($body['contactPhone'] ?? '', 30) ?: null,
            sanitizeString($body['address'] ?? '', 500) ?: null,
            (float)($body['creditLimit'] ?? 100000.00),
        ]);

        $id = (int)$this->db->lastInsertId();
        AuditLogService::log('organization.created', 'organizations', (string)$id, null, ['name' => $body['name']]);
        createdResponse(['id' => (string)$id], 'تم إنشاء المؤسسة بنجاح');
    }

    public function update(array $params): void
    {
        $id = (int)$params['id'];
        $this->authorizeOrgAccess($id);

        $body = getRequestBody();
        $fields = []; $binds = [];

        if (isset($body['name'])) { $fields[] = 'name = ?'; $binds[] = sanitizeString($body['name'], 300); }
        if (isset($body['taxNumber'])) { $fields[] = 'tax_number = ?'; $binds[] = sanitizeString($body['taxNumber'], 50); }
        if (isset($body['commercialRegister'])) { $fields[] = 'commercial_register = ?'; $binds[] = sanitizeString($body['commercialRegister'], 50); }
        if (isset($body['medicalLicenseNo'])) { $fields[] = 'medical_license_no = ?'; $binds[] = sanitizeString($body['medicalLicenseNo'], 100); }
        if (isset($body['contactPhone'])) { $fields[] = 'contact_phone = ?'; $binds[] = sanitizeString($body['contactPhone'], 30); }
        if (isset($body['address'])) { $fields[] = 'address = ?'; $binds[] = sanitizeString($body['address'], 500); }
        if (isset($body['creditLimit'])) { $fields[] = 'credit_limit = ?'; $binds[] = (float)$body['creditLimit']; }

        if ($fields) {
            $binds[] = $id;
            $this->db->prepare('UPDATE organizations SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($binds);
        }

        AuditLogService::log('organization.updated', 'organizations', (string)$id, null, $body);
        successResponse(null, 'تم تحديث بيانات المؤسسة بنجاح');
    }

    public function destroy(array $params): void
    {
        $id = (int)$params['id'];
        $this->db->prepare('UPDATE organizations SET status = "suspended" WHERE id = ?')->execute([$id]);
        AuditLogService::log('organization.suspended', 'organizations', (string)$id);
        successResponse(null, 'تم تعطيل المؤسسة بنجاح');
    }

    public function members(array $params): void
    {
        $id = (int)$params['id'];
        $this->authorizeOrgAccess($id);

        $stmt = $this->db->prepare(
            'SELECT ou.*, u.name, u.email, u.phone
             FROM organization_users ou
             JOIN users u ON u.id = ou.user_id
             WHERE ou.organization_id = ?'
        );
        $stmt->execute([$id]);
        $rows = $stmt->fetchAll();

        $items = array_map(fn($r) => [
            'id' => (string)$r['id'],
            'userId' => (string)$r['user_id'],
            'name' => $r['name'],
            'email' => $r['email'],
            'phone' => $r['phone'],
            'role' => $r['org_role'],
            'status' => $r['status'],
            'joinedAt' => $r['joined_at'] ?? $r['created_at'],
        ], $rows);

        successResponse($items, 'تم جلب أعضاء المؤسسة');
    }

    public function addMember(array $params): void
    {
        $id = (int)$params['id'];
        $this->authorizeOrgAccess($id);

        $body = getRequestBody();
        if (empty($body['email'])) {
            throw new ValidationException(['email' => ['البريد الإلكتروني للعضو مطلوب']]);
        }

        $userStmt = $this->db->prepare('SELECT id FROM users WHERE email = ?');
        $userStmt->execute([sanitizeEmail($body['email'])]);
        $user = $userStmt->fetch();

        if (!$user) {
            // Create user account for invited member
            $roleStmt = $this->db->prepare('SELECT id FROM roles WHERE slug = "b2b_user"');
            $roleStmt->execute();
            $roleId = (int)$roleStmt->fetchColumn();

            $tempPass = password_hash('TempPassword123!', PASSWORD_BCRYPT, ['cost' => 12]);
            $this->db->prepare(
                'INSERT INTO users (name, email, password_hash, role_id, is_verified, status) VALUES (?, ?, ?, ?, 1, "active")'
            )->execute([
                sanitizeString($body['name'] ?? explode('@', $body['email'])[0], 200),
                sanitizeEmail($body['email']),
                $tempPass,
                $roleId,
            ]);
            $userId = (int)$this->db->lastInsertId();
        } else {
            $userId = (int)$user['id'];
        }

        $role = in_array($body['role'] ?? '', ['admin', 'purchaser', 'approver', 'member']) ? $body['role'] : 'member';

        $this->db->prepare(
            'INSERT INTO organization_users (organization_id, user_id, org_role, status, joined_at)
             VALUES (?, ?, ?, "active", NOW())
             ON DUPLICATE KEY UPDATE org_role = VALUES(org_role), status = "active"'
        )->execute([$id, $userId, $role]);

        AuditLogService::log('organization.member_added', 'organizations', (string)$id, null, ['user_id' => $userId, 'role' => $role]);
        createdResponse(['userId' => (string)$userId], 'تم إضافة العضو إلى المؤسسة');
    }

    public function removeMember(array $params): void
    {
        $id     = (int)$params['id'];
        $userId = (int)$params['userId'];
        $this->authorizeOrgAccess($id);

        $this->db->prepare(
            'DELETE FROM organization_users WHERE organization_id = ? AND user_id = ?'
        )->execute([$id, $userId]);

        AuditLogService::log('organization.member_removed', 'organizations', (string)$id, null, ['user_id' => $userId]);
        successResponse(null, 'تم إزالة العضو من المؤسسة');
    }

    public function updateMemberRole(array $params): void
    {
        $id     = (int)$params['id'];
        $userId = (int)$params['userId'];
        $this->authorizeOrgAccess($id);

        $body = getRequestBody();
        $role = sanitizeString($body['role'] ?? 'member', 50);

        $this->db->prepare(
            'UPDATE organization_users SET org_role = ? WHERE organization_id = ? AND user_id = ?'
        )->execute([$role, $id, $userId]);

        AuditLogService::log('organization.member_role_updated', 'organizations', (string)$id, null, ['user_id' => $userId, 'role' => $role]);
        successResponse(null, 'تم تعديل دور العضو');
    }

    private function authorizeOrgAccess(int $orgId): void
    {
        $user = AuthMiddleware::getUser();
        if (in_array($user['role_slug'], ['admin', 'super_admin'], true)) return;

        $userOrgId = (int)($user['organization_id'] ?? 0);
        if ($userOrgId !== $orgId) {
            throw new ForbiddenException('لا يمكنك الوصول لبيانات هذه المؤسسة (IDOR Protection)');
        }
    }

    private function format(array $r): array
    {
        return [
            'id' => (string)$r['id'],
            'name' => $r['name'],
            'taxNumber' => $r['tax_number'] ?? '',
            'commercialRegister' => $r['commercial_register'] ?? '',
            'medicalLicenseNo' => $r['medical_license_no'] ?? '',
            'contactEmail' => $r['contact_email'],
            'contactPhone' => $r['contact_phone'] ?? '',
            'address' => $r['address'] ?? '',
            'status' => $r['status'],
            'creditLimit' => (float)$r['credit_limit'],
            'usedCredit' => (float)$r['used_credit'],
            'memberCount' => (int)($r['member_count'] ?? 0),
            'createdAt' => $r['created_at'],
        ];
    }
}
