<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Middleware\AuthMiddleware;
use App\Exceptions\NotFoundException;
use App\Exceptions\ForbiddenException;

class InvoiceController
{
    private \PDO $db;

    public function __construct() { $this->db = Database::getInstance(); }

    public function show(array $params): void
    {
        $user    = AuthMiddleware::getUser();
        $invoice = $this->findInvoice('inv.id = ?', [(int)$params['id']]);
        if (!$invoice) throw new NotFoundException('الفاتورة غير موجودة');
        $this->checkAccess($invoice, $user);
        successResponse($invoice, 'تم جلب الفاتورة بنجاح');
    }

    public function showByOrder(array $params): void
    {
        $user    = AuthMiddleware::getUser();
        $invoice = $this->findInvoice('inv.order_id = ?', [(int)$params['orderId']]);
        if (!$invoice) throw new NotFoundException('فاتورة هذا الطلب غير موجودة');
        $this->checkAccess($invoice, $user);
        successResponse($invoice, 'تم جلب الفاتورة بنجاح');
    }

    private function findInvoice(string $where, array $binds): ?array
    {
        $stmt = $this->db->prepare(
            "SELECT inv.*, o.order_number, o.customer_name, o.customer_email, o.user_id, o.organization_id,
                    org.name AS org_name, org.tax_number AS org_tax_number
             FROM invoices inv
             JOIN orders o ON o.id = inv.order_id
             LEFT JOIN organizations org ON org.id = o.organization_id
             WHERE {$where}"
        );
        $stmt->execute($binds);
        $row = $stmt->fetch();
        if (!$row) return null;

        // Load order items
        $itemsStmt = $this->db->prepare('SELECT * FROM order_items WHERE order_id = ?');
        $itemsStmt->execute([$row['order_id']]);
        $items = $itemsStmt->fetchAll();

        return [
            'id'            => (string)$row['id'],
            'invoiceNumber' => $row['invoice_number'],
            'orderId'       => (string)$row['order_id'],
            'orderNumber'   => $row['order_number'],
            'customerName'  => $row['customer_name'],
            'customerEmail' => $row['customer_email'],
            'taxNumber'     => $row['org_tax_number'],
            'organization'  => $row['org_name'],
            'issueDate'     => $row['issue_date'],
            'dueDate'       => $row['due_date'],
            'subtotal'      => (float)$row['subtotal'],
            'discount'      => (float)$row['discount'],
            'taxAmount'     => (float)$row['tax_amount'],
            'shippingFee'   => (float)$row['shipping_fee'],
            'totalAmount'   => (float)$row['total_amount'],
            'status'        => $row['status'],
            '_userId'       => $row['user_id'],
            '_orgId'        => $row['organization_id'],
            'items'         => array_map(fn($i) => [
                'id'           => (string)$i['id'],
                'productId'    => $i['product_id'] ? (string)$i['product_id'] : null,
                'productName'  => $i['product_name'],
                'productSku'   => $i['product_sku'],
                'quantity'     => (int)$i['quantity'],
                'unitPrice'    => (float)$i['unit_price'],
                'totalPrice'   => (float)$i['total_price'],
            ], $items),
        ];
    }

    private function checkAccess(array $invoice, ?array $user): void
    {
        if (!$user) throw new \App\Exceptions\AuthException('يجب تسجيل الدخول');
        if (in_array($user['role_slug'], ['admin', 'super_admin'], true)) return;
        if ($invoice['_userId'] && (int)$invoice['_userId'] === (int)$user['id']) return;
        if ($invoice['_orgId'] && (int)$invoice['_orgId'] === (int)($user['organization_id'] ?? 0)) return;
        throw new ForbiddenException('ليس لديك صلاحية الوصول لهذه الفاتورة');
    }
}
