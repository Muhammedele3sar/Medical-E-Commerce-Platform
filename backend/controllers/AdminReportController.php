<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;

class AdminReportController
{
    private \PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function sales(array $params): void
    {
        $from = sanitizeString($_GET['from'] ?? date('Y-m-01'), 20);
        $to   = sanitizeString($_GET['to']   ?? date('Y-m-d'), 20);

        $stmt = $this->db->prepare(
            'SELECT DATE(created_at) as sale_date, COUNT(*) as order_count, SUM(total) as revenue
             FROM orders
             WHERE created_at BETWEEN ? AND ?
             GROUP BY DATE(created_at)
             ORDER BY sale_date ASC'
        );
        $stmt->execute([$from . ' 00:00:00', $to . ' 23:59:59']);
        $rows = $stmt->fetchAll();

        successResponse([
            'from' => $from,
            'to' => $to,
            'sales' => $rows,
        ], 'تقرير المبيعات');
    }

    public function revenue(array $params): void
    {
        $stmt = $this->db->query(
            'SELECT method AS payment_method, COUNT(*) as count, SUM(amount) as total_amount
             FROM payments
             WHERE status IN ("completed", "paid")
             GROUP BY method'
        );
        $rows = $stmt->fetchAll();

        successResponse($rows, 'تقرير الإيرادات حسب وسيلة الدفع');
    }

    public function products(array $params): void
    {
        $stmt = $this->db->query(
            'SELECT oi.product_id, oi.product_name, oi.product_sku,
                    SUM(oi.quantity) as total_sold,
                    SUM(oi.total_price) as total_revenue
             FROM order_items oi
             GROUP BY oi.product_id, oi.product_name, oi.product_sku
             ORDER BY total_revenue DESC
             LIMIT 20'
        );
        $rows = $stmt->fetchAll();

        successResponse($rows, 'تقرير المنتجات الأكثر مبيعاً');
    }

    public function customers(array $params): void
    {
        $stmt = $this->db->query(
            'SELECT u.id, u.name, u.email,
                    COUNT(o.id) as total_orders,
                    SUM(o.total) as lifetime_spend
             FROM users u
             JOIN orders o ON o.user_id = u.id
             GROUP BY u.id, u.name, u.email
             ORDER BY lifetime_spend DESC
             LIMIT 20'
        );
        $rows = $stmt->fetchAll();

        successResponse($rows, 'تقرير كبار العملاء');
    }

    public function inventory(array $params): void
    {
        $stmt = $this->db->query(
            'SELECT p.id, p.name, p.sku, c.name as category_name, inv.quantity, inv.reserved_quantity
             FROM inventory inv
             JOIN products p ON p.id = inv.product_id
             LEFT JOIN categories c ON c.id = p.category_id
             WHERE inv.variant_id IS NULL
             ORDER BY inv.quantity ASC
             LIMIT 50'
        );
        $rows = $stmt->fetchAll();

        successResponse($rows, 'تقرير جرد المخزون والتنبيهات');
    }
}
