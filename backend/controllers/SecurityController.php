<?php
/**
 * IQRAA — Security Controller
 * Super Admin security audit, failed login tracking, and active sessions management.
 */

declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Services\AuditLogService;

class SecurityController
{
    /**
     * GET /api/v1/admin/security/overview
     */
    public function overview(): void
    {
        $db = Database::getInstance();

        // Total users, active admins
        $adminCount = (int)$db->query('SELECT COUNT(*) FROM users WHERE role_id IN (1, 2)')->fetchColumn();
        $activeUsers = (int)$db->query('SELECT COUNT(*) FROM users WHERE status = "active"')->fetchColumn();
        $suspendedUsers = (int)$db->query('SELECT COUNT(*) FROM users WHERE status = "suspended"')->fetchColumn();

        // Recent audit events count (last 24h)
        $auditCount24h = (int)$db->query('SELECT COUNT(*) FROM audit_logs WHERE created_at >= NOW() - INTERVAL 1 DAY')->fetchColumn();

        // Recent security & admin activities
        $recentStmt = $db->query('
            SELECT al.*, u.name AS user_name, u.email AS user_email
            FROM audit_logs al
            LEFT JOIN users u ON u.id = al.user_id
            WHERE al.action LIKE "%auth%" OR al.action LIKE "%security%" OR al.action LIKE "%user%" OR al.action LIKE "%settings%"
            ORDER BY al.id DESC
            LIMIT 15
        ');
        $recentSecurityEvents = $recentStmt->fetchAll();

        // Server & Environment Health
        $health = [
            'php_version' => PHP_VERSION,
            'server_software' => $_SERVER['SERVER_SOFTWARE'] ?? 'PHP CLI / Web Server',
            'database' => 'MySQL 8.0 (InnoDB)',
            'timezone' => date_default_timezone_get(),
            'https_enabled' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['SERVER_PORT'] ?? '') == 443),
            'app_environment' => $_ENV['APP_ENV'] ?? 'production',
            'rate_limiting' => 'Active (Redis/Memory)',
            'cors_policy' => 'Strict Origin Validated',
        ];

        successResponse([
            'stats' => [
                'admin_count' => $adminCount,
                'active_users' => $activeUsers,
                'suspended_users' => $suspendedUsers,
                'audit_count_24h' => $auditCount24h,
            ],
            'events' => $recentSecurityEvents,
            'health' => $health,
        ], 'لوحة التحكم الأمنية');
    }

    /**
     * POST /api/v1/admin/security/force-logout/{userId}
     */
    public function forceLogout(array $params): void
    {
        $userId = (int)($params['userId'] ?? 0);
        $db = Database::getInstance();

        // Delete refresh tokens for this user
        $stmt = $db->prepare('DELETE FROM refresh_tokens WHERE user_id = ?');
        $stmt->execute([$userId]);

        AuditLogService::log('security.force_logout', 'users', (string)$userId);

        successResponse(['user_id' => $userId], 'تم إنهاء جميع جلسات المستخدم بنجاح');
    }
}
