<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Middleware\AuthMiddleware;

class InventoryController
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
        $where  = $search ? "WHERE p.name LIKE ? OR p.sku LIKE ?" : '';
        $binds  = $search ? ['%'.$search.'%', '%'.$search.'%'] : [];

        $countStmt = $this->db->prepare("SELECT COUNT(*) FROM inventory inv JOIN products p ON p.id = inv.product_id {$where}");
        $countStmt->execute($binds);
        $total = (int)$countStmt->fetchColumn();

        $stmt = $this->db->prepare(
            "SELECT inv.*, p.name AS product_name, p.sku, c.name AS category_name
             FROM inventory inv
             JOIN products p ON p.id = inv.product_id
             LEFT JOIN categories c ON c.id = p.category_id
             {$where}
             ORDER BY p.name ASC LIMIT ? OFFSET ?"
        );
        $stmt->execute(array_merge($binds, [$pp, $offset]));
        $rows = $stmt->fetchAll();

        $items = array_map(fn($r) => [
            'id'           => (string)$r['id'],
            'productId'    => (string)$r['product_id'],
            'productName'  => $r['product_name'],
            'sku'          => $r['sku'],
            'categoryName' => $r['category_name'],
            'quantity'     => (int)$r['quantity'],
            'reserved'     => (int)$r['reserved_quantity'],
            'available'    => (int)$r['quantity'] - (int)$r['reserved_quantity'],
            'updatedAt'    => $r['updated_at'],
        ], $rows);

        successResponse(paginate($items, (int)$total, $p, $pp), 'تم جلب بيانات المخزون بنجاح');
    }

    public function show(array $params): void
    {
        $stmt = $this->db->prepare(
            'SELECT inv.*, p.name AS product_name, p.sku FROM inventory inv
             JOIN products p ON p.id = inv.product_id
             WHERE inv.product_id = ? AND inv.variant_id IS NULL'
        );
        $stmt->execute([(int)$params['productId']]);
        $row = $stmt->fetch();
        if (!$row) errorResponse('المنتج غير موجود في المخزون', 404);

        successResponse([
            'productId' => (string)$row['product_id'],
            'quantity'  => (int)$row['quantity'],
            'reserved'  => (int)$row['reserved_quantity'],
            'available' => (int)$row['quantity'] - (int)$row['reserved_quantity'],
        ], 'تم جلب مخزون المنتج بنجاح');
    }

    public function adjust(array $params): void
    {
        $user = AuthMiddleware::getUser();
        $body = getRequestBody();

        if (empty($body['product_id']) || !isset($body['quantity_change'])) {
            errorResponse('product_id و quantity_change مطلوبان', 422);
        }

        $productId = (int)$body['product_id'];
        $change    = (int)$body['quantity_change'];
        $reason    = sanitizeString($body['reason'] ?? 'تعديل يدوي', 500);

        $this->db->beginTransaction();
        try {
            $stmt = $this->db->prepare(
                'SELECT quantity FROM inventory WHERE product_id = ? AND variant_id IS NULL FOR UPDATE'
            );
            $stmt->execute([$productId]);
            $inv = $stmt->fetch();

            if (!$inv) errorResponse('المنتج غير موجود في المخزون', 404);

            $newQty = (int)$inv['quantity'] + $change;
            if ($newQty < 0) {
                $this->db->rollBack();
                errorResponse('لا يمكن أن يكون المخزون بالسالب', 409);
            }

            $this->db->prepare(
                'UPDATE inventory SET quantity = ? WHERE product_id = ? AND variant_id IS NULL'
            )->execute([$newQty, $productId]);

            $this->db->prepare(
                'INSERT INTO inventory_transactions (product_id, user_id, quantity_change, quantity_after, type, reason) VALUES (?, ?, ?, ?, "adjustment", ?)'
            )->execute([$productId, (int)$user['id'], $change, $newQty, $reason]);

            $this->db->commit();
            \App\Services\AuditLogService::log('inventory.adjusted', 'inventory', (string)$productId, ['quantity' => (int)$inv['quantity']], ['quantity' => $newQty, 'change' => $change]);
            successResponse(['quantity' => $newQty], 'تم تعديل المخزون بنجاح');
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function transactions(array $params): void
    {
        ['page' => $p, 'per_page' => $pp, 'offset' => $offset] = getPaginationParams();

        $total = (int)$this->db->query('SELECT COUNT(*) FROM inventory_transactions')->fetchColumn();
        $stmt  = $this->db->prepare(
            'SELECT it.*, p.name AS product_name, p.sku, u.name AS user_name
             FROM inventory_transactions it
             JOIN products p ON p.id = it.product_id
             LEFT JOIN users u ON u.id = it.user_id
             ORDER BY it.created_at DESC LIMIT ? OFFSET ?'
        );
        $stmt->execute([$pp, $offset]);
        $rows = $stmt->fetchAll();

        $items = array_map(fn($r) => [
            'id'           => (string)$r['id'],
            'productId'    => (string)$r['product_id'],
            'productName'  => $r['product_name'],
            'sku'          => $r['sku'],
            'change'       => (int)$r['quantity_change'],
            'type'         => $r['type'],
            'reason'       => $r['reason'],
            'performedBy'  => $r['user_name'],
            'createdAt'    => $r['created_at'],
        ], $rows);

        successResponse(paginate($items, $total, $p, $pp), 'تم جلب سجل المعاملات بنجاح');
    }
}
