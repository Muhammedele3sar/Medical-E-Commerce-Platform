<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Middleware\AuthMiddleware;

class NotificationController
{
    private \PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function index(array $params): void
    {
        $user = AuthMiddleware::getUser();
        $stmt = $this->db->prepare(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50'
        );
        $stmt->execute([(int)$user['id']]);
        $rows = $stmt->fetchAll();

        $items = array_map(fn($r) => [
            'id' => (string)$r['id'],
            'type' => $r['type'],
            'channel' => $r['channel'],
            'title' => $r['title'],
            'message' => $r['message'],
            'data' => $r['data'] ? json_decode($r['data'], true) : null,
            'isRead' => (bool)$r['is_read'],
            'createdAt' => $r['created_at'],
        ], $rows);

        successResponse($items, 'تم جلب الإشعارات بنجاح');
    }

    public function markRead(array $params): void
    {
        $user = AuthMiddleware::getUser();
        $this->db->prepare(
            'UPDATE notifications SET is_read = 1, read_at = NOW() WHERE id = ? AND user_id = ?'
        )->execute([(int)$params['id'], (int)$user['id']]);

        successResponse(null, 'تم تعيين الإشعار كمقروء');
    }

    public function markAllRead(array $params): void
    {
        $user = AuthMiddleware::getUser();
        $this->db->prepare(
            'UPDATE notifications SET is_read = 1, read_at = NOW() WHERE user_id = ? AND is_read = 0'
        )->execute([(int)$user['id']]);

        successResponse(null, 'تم تعيين جميع الإشعارات كمقروءة');
    }
}
