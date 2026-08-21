<?php
/**
 * IQRAA — Audit Log Service
 * Records every important admin/user action with full context.
 */

declare(strict_types=1);

namespace App\Services;

use App\Config\Database;

class AuditLogService
{
    public static function log(
        string  $action,
        ?string $entity    = null,
        ?string $entityId  = null,
        ?array  $oldValues = null,
        ?array  $newValues = null
    ): void {
        try {
            $db = Database::getInstance();

            $userId    = $GLOBALS['auth_user']['id'] ?? null;
            $ip        = getClientIp();
            $userAgent = mb_substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 500);

            $db->prepare(
                'INSERT INTO audit_logs 
                 (user_id, action, entity, entity_id, old_values, new_values, ip_address, user_agent)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
            )->execute([
                $userId,
                $action,
                $entity,
                $entityId,
                $oldValues ? json_encode($oldValues, JSON_UNESCAPED_UNICODE) : null,
                $newValues ? json_encode($newValues, JSON_UNESCAPED_UNICODE) : null,
                $ip,
                $userAgent,
            ]);
        } catch (\Throwable $e) {
            // Audit logging must never break the main flow
            // Log to file as fallback
            $logFile = BACKEND_ROOT . '/logs/audit-errors.log';
            @file_put_contents(
                $logFile,
                '[' . date('Y-m-d H:i:s') . '] AuditLog failed: ' . $e->getMessage() . "\n",
                FILE_APPEND | LOCK_EX
            );
        }
    }
}
