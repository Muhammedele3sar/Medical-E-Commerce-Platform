<?php
/**
 * IQRAA — Audit Log Controller
 * Allows store owner to view, filter and inspect historical audit logs.
 */

declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;

class AuditLogController
{
    /**
     * GET /api/v1/admin/audit-logs
     */
    public function index(): void
    {
        $db = Database::getInstance();
        $params = [];
        $where = ['1=1'];

        $action = trim($_GET['action'] ?? '');
        if (!empty($action)) {
            $where[] = 'al.action LIKE ?';
            $params[] = "%{$action}%";
        }

        $entity = trim($_GET['entity'] ?? '');
        if (!empty($entity)) {
            $where[] = 'al.entity = ?';
            $params[] = $entity;
        }

        $search = trim($_GET['search'] ?? '');
        if (!empty($search)) {
            $where[] = '(al.action LIKE ? OR al.entity LIKE ? OR al.entity_id LIKE ? OR u.name LIKE ?)';
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
        }

        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = min(100, max(10, (int)($_GET['limit'] ?? 25)));
        $offset = ($page - 1) * $limit;

        $whereSql = implode(' AND ', $where);

        // Count total
        $countStmt = $db->prepare("
            SELECT COUNT(*) 
            FROM audit_logs al 
            LEFT JOIN users u ON u.id = al.user_id 
            WHERE {$whereSql}
        ");
        $countStmt->execute($params);
        $total = (int)$countStmt->fetchColumn();

        // Fetch logs
        $sql = "
            SELECT 
                al.id,
                al.user_id,
                u.name AS user_name,
                u.email AS user_email,
                al.action,
                al.entity,
                al.entity_id,
                al.old_values,
                al.new_values,
                al.ip_address,
                al.user_agent,
                al.created_at
            FROM audit_logs al
            LEFT JOIN users u ON u.id = al.user_id
            WHERE {$whereSql}
            ORDER BY al.id DESC
            LIMIT {$limit} OFFSET {$offset}
        ";

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        foreach ($rows as &$row) {
            $row['old_values'] = $row['old_values'] ? json_decode($row['old_values'], true) : null;
            $row['new_values'] = $row['new_values'] ? json_decode($row['new_values'], true) : null;
        }

        successResponse([
            'items' => $rows,
            'total' => $total,
            'page'  => $page,
            'limit' => $limit,
            'total_pages' => ceil($total / $limit)
        ], 'تم جلب سجل التدقيق بنجاح');
    }

    /**
     * GET /api/v1/admin/audit-logs/{id}
     */
    public function show(array $vars): void
    {
        $id = (int)($vars['id'] ?? 0);
        $db = Database::getInstance();

        $stmt = $db->prepare("
            SELECT 
                al.id,
                al.user_id,
                u.name AS user_name,
                u.email AS user_email,
                al.action,
                al.entity,
                al.entity_id,
                al.old_values,
                al.new_values,
                al.ip_address,
                al.user_agent,
                al.created_at
            FROM audit_logs al
            LEFT JOIN users u ON u.id = al.user_id
            WHERE al.id = ?
        ");
        $stmt->execute([$id]);
        $row = $stmt->fetch();

        if (!$row) {
            errorResponse('سجل التدقيق غير موجود', 404);
        }

        $row['old_values'] = $row['old_values'] ? json_decode($row['old_values'], true) : null;
        $row['new_values'] = $row['new_values'] ? json_decode($row['new_values'], true) : null;

        successResponse($row, 'تفاصيل سجل التدقيق');
    }
}
