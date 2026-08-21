<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Middleware\AuthMiddleware;

class LoyaltyController
{
    private \PDO $db;

    public function __construct() { $this->db = Database::getInstance(); }

    public function index(array $params): void
    {
        $user = AuthMiddleware::getUser();

        $stmt = $this->db->prepare('SELECT * FROM loyalty_accounts WHERE user_id = ?');
        $stmt->execute([(int)$user['id']]);
        $account = $stmt->fetch();

        $rewards = [
            ['id' => 'r-1', 'title' => 'قسيمة خصم بقيمة 50 ريال', 'description' => 'يمكن استخدامها في الطلب القادم', 'pointsRequired' => 500, 'couponCode' => 'LOYAL50', 'discountValue' => 50],
            ['id' => 'r-2', 'title' => 'قسيمة خصم بقيمة 150 ريال', 'description' => 'صالحة على جميع أجهزة التشخيص', 'pointsRequired' => 1200, 'couponCode' => 'LOYAL150', 'discountValue' => 150],
            ['id' => 'r-3', 'title' => 'شحن طبي مجاني لـ 3 طلبات', 'description' => 'إعفاء تام من رسوم الشحن', 'pointsRequired' => 800, 'couponCode' => 'FREESHIP3', 'discountValue' => 150],
        ];

        successResponse([
            'points'          => $account ? (int)$account['points'] : 0,
            'lifetimeEarned'  => $account ? (int)$account['lifetime_earned'] : 0,
            'lifetimeRedeemed'=> $account ? (int)$account['lifetime_redeemed'] : 0,
            'rewards'         => $rewards,
        ], 'تم جلب نقاط الولاء والحساب');
    }

    public function transactions(array $params): void
    {
        $user = AuthMiddleware::getUser();
        ['page' => $p, 'per_page' => $pp, 'offset' => $offset] = getPaginationParams();

        $countStmt = $this->db->prepare('SELECT COUNT(*) FROM loyalty_transactions WHERE user_id = ?');
        $countStmt->execute([(int)$user['id']]);
        $total = (int)$countStmt->fetchColumn();

        $stmt = $this->db->prepare(
            'SELECT * FROM loyalty_transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
        );
        $stmt->execute([(int)$user['id'], $pp, $offset]);
        $rows = $stmt->fetchAll();

        $items = array_map(fn($r) => [
            'id'          => (string)$r['id'],
            'type'        => $r['type'],
            'points'      => (int)$r['points'],
            'description' => $r['description'],
            'date'        => substr($r['created_at'], 0, 10),
            'orderId'     => $r['order_id'] ? (string)$r['order_id'] : null,
        ], $rows);

        successResponse(paginate($items, $total, $p, $pp), 'تم جلب سجل نقاط الولاء');
    }

    public function adjust(array $params): void
    {
        $admin = AuthMiddleware::getUser();
        $body  = getRequestBody();

        if (empty($body['user_id']) || !isset($body['points'])) errorResponse('user_id و points مطلوبان', 422);

        $userId = (int)$body['user_id'];
        $points = (int)$body['points'];
        $reason = sanitizeString($body['reason'] ?? 'تعديل إداري', 500);

        $stmt = $this->db->prepare('SELECT points FROM loyalty_accounts WHERE user_id = ?');
        $stmt->execute([$userId]);
        $account = $stmt->fetch();

        if (!$account) {
            $this->db->prepare('INSERT INTO loyalty_accounts (user_id, points) VALUES (?, ?)')->execute([$userId, max(0, $points)]);
            $after = max(0, $points);
        } else {
            $after = max(0, (int)$account['points'] + $points);
            $this->db->prepare('UPDATE loyalty_accounts SET points = ? WHERE user_id = ?')->execute([$after, $userId]);
        }

        $this->db->prepare(
            'INSERT INTO loyalty_transactions (user_id, type, points, description, balance_after) VALUES (?, "adjustment", ?, ?, ?)'
        )->execute([$userId, $points, $reason, $after]);

        $this->db->prepare('UPDATE users SET loyalty_points = ? WHERE id = ?')->execute([$after, $userId]);

        \App\Services\AuditLogService::log('loyalty.adjusted', 'loyalty_accounts', (string)$userId, null, ['points' => $points, 'reason' => $reason]);
        successResponse(['newBalance' => $after], 'تم تعديل النقاط بنجاح');
    }
}
