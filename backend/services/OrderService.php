<?php
/**
 * IQRAA — Order Service
 * Implements the complete transactional order creation flow.
 * Backend is the SOLE source of truth for all pricing.
 */

declare(strict_types=1);

namespace App\Services;

use App\Config\Database;
use App\Exceptions\ValidationException;
use App\Exceptions\ConflictException;
use App\Exceptions\NotFoundException;

class OrderService
{
    private \PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    // ── Create Order (Full Transactional Flow) ────────────────────────────────

    public function create(array $data, ?array $authUser): array
    {
        // Idempotency check
        $idempotencyKey = $_SERVER['HTTP_X_IDEMPOTENCY_KEY'] ?? null;
        if ($idempotencyKey) {
            $stmt = $this->db->prepare('SELECT id FROM orders WHERE idempotency_key = ?');
            $stmt->execute([$idempotencyKey]);
            $existing = $stmt->fetch();
            if ($existing) {
                return $this->getById((int)$existing['id'], $authUser);
            }
        }

        // ── Step 1: Resolve cart items ────────────────────────────────────────
        $cartItems = $this->resolveCartItems($data, $authUser);

        if (empty($cartItems)) {
            throw new ValidationException(['items' => ['السلة فارغة']]);
        }

        // ── Step 2: Validate each product (active, stock) ─────────────────────
        foreach ($cartItems as &$item) {
            $product = $this->loadProductForOrder((int)$item['product_id'], $item['variant_id'] ?? null);

            if (!$product) {
                throw new ValidationException(['items' => ["المنتج #{$item['product_id']} غير موجود أو غير متاح"]]);
            }

            $available = (int)$product['stock'];
            if ($item['quantity'] > $available) {
                throw new ValidationException([
                    'items' => ["المنتج '{$product['name']}' لديه فقط {$available} وحدة متاحة في المخزون"]
                ]);
            }

            if ($item['quantity'] < (int)$product['min_order_quantity']) {
                throw new ValidationException([
                    'items' => ["الحد الأدنى للطلب من '{$product['name']}' هو {$product['min_order_quantity']} وحدة"]
                ]);
            }

            // Override price from DB — NEVER trust frontend price
            $item['unit_price']   = (float)$product['price'];
            $item['total_price']  = round($item['unit_price'] * $item['quantity'], 2);
            $item['product_name'] = $product['name'];
            $item['product_sku']  = $product['sku'];
            $item['product_image']= $product['thumbnail'] ?? null;
        }
        unset($item);

        // ── Step 3: Calculate subtotal ────────────────────────────────────────
        $subtotal = array_sum(array_column($cartItems, 'total_price'));

        // ── Step 4: Validate & apply coupon ───────────────────────────────────
        $coupon   = null;
        $discount = 0.0;
        $couponId = null;

        if (!empty($data['coupon_code'])) {
            $coupon   = $this->validateCouponForOrder($data['coupon_code'], $subtotal, $authUser);
            $discount = $this->calculateDiscount($coupon, $subtotal);
            $couponId = (int)$data['coupon_id'] ?? $coupon['id'];
        }

        // ── Step 5: Tax calculation (from settings) ───────────────────────────
        $taxRate  = $this->getTaxRate();
        $taxable  = $subtotal - $discount;
        $tax      = round($taxable * $taxRate, 2);

        // ── Step 6: Shipping ──────────────────────────────────────────────────
        $shippingMethodId = (int)($data['shipping_method_id'] ?? 1);
        $shippingFee      = $this->getShippingFee($shippingMethodId);

        // ── Step 7: Total ─────────────────────────────────────────────────────
        $total = round($subtotal - $discount + $tax + $shippingFee, 2);
        if ($total < 0) $total = 0;

        // ── Step 8: Loyalty points redemption ────────────────────────────────
        $loyaltyRedeemed = 0;
        if (!empty($data['loyalty_points_redeem']) && $authUser) {
            $loyaltyRedeemed = $this->validateLoyaltyRedemption(
                (int)$authUser['id'],
                (int)$data['loyalty_points_redeem'],
                $total
            );
            $total = max(0, $total - ($loyaltyRedeemed * (float)($_ENV['LOYALTY_SAR_PER_POINT'] ?? 0.1)));
        }

        // ── Step 9: Loyalty points to earn ───────────────────────────────────
        $loyaltyEarned = $authUser ? $this->calculateLoyaltyEarn($subtotal) : 0;

        // ── Step 10: Address ──────────────────────────────────────────────────
        $addressId = $this->resolveAddress($data, $authUser);

        // ── START TRANSACTION ─────────────────────────────────────────────────
        $this->db->beginTransaction();

        try {
            // ── Step 11: Create Order ─────────────────────────────────────────
            $orderNumber = $this->generateOrderNumber();

            $orgId = null;
            if ($authUser && !empty($authUser['organization_id'])) {
                $orgId = (int)$authUser['organization_id'];
            }

            $stmt = $this->db->prepare(
                'INSERT INTO orders
                 (order_number, user_id, organization_id, guest_email, guest_phone,
                  customer_name, customer_email, customer_phone,
                  address_id, shipping_method_id, coupon_id, coupon_code,
                  payment_method, payment_status, status,
                  subtotal, discount, shipping_fee, tax, total, tax_rate,
                  loyalty_earned, loyalty_redeemed, notes, idempotency_key)
                 VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
            );
            $stmt->execute([
                $orderNumber,
                $authUser ? (int)$authUser['id'] : null,
                $orgId,
                !$authUser ? sanitizeEmail($data['guest_email'] ?? '') : null,
                !$authUser ? sanitizeString($data['guest_phone'] ?? '', 30) : null,
                sanitizeString($data['customer_name'] ?? ($authUser['name'] ?? 'زبون'), 200),
                sanitizeEmail($data['customer_email'] ?? ($authUser['email'] ?? '')),
                sanitizeString($data['customer_phone'] ?? ($authUser['phone'] ?? ''), 30),
                $addressId,
                $shippingMethodId,
                $couponId,
                $coupon ? $coupon['code'] : null,
                sanitizeString($data['payment_method'] ?? 'cod', 20),
                ($data['payment_method'] ?? 'cod') === 'cod' ? 'pending' : 'pending',
                'pending',
                $subtotal,
                $discount,
                $shippingFee,
                $tax,
                $total,
                $taxRate,
                $loyaltyEarned,
                $loyaltyRedeemed,
                sanitizeString($data['notes'] ?? '', 1000) ?: null,
                $idempotencyKey,
            ]);

            $orderId = (int)$this->db->lastInsertId();

            // ── Step 12: Create Order Items ───────────────────────────────────
            $insertItemStmt = $this->db->prepare(
                'INSERT INTO order_items
                 (order_id, product_id, variant_id, product_name, product_sku, product_image,
                  quantity, unit_price, total_price)
                 VALUES (?,?,?,?,?,?,?,?,?)'
            );
            foreach ($cartItems as $item) {
                $insertItemStmt->execute([
                    $orderId,
                    (int)$item['product_id'],
                    isset($item['variant_id']) ? (int)$item['variant_id'] : null,
                    $item['product_name'],
                    $item['product_sku'],
                    $item['product_image'],
                    (int)$item['quantity'],
                    $item['unit_price'],
                    $item['total_price'],
                ]);
            }

            // ── Step 13: Deduct Inventory ─────────────────────────────────────
            foreach ($cartItems as $item) {
                $productId = (int)$item['product_id'];
                $variantId = isset($item['variant_id']) ? (int)$item['variant_id'] : null;
                $qty       = (int)$item['quantity'];

                // SELECT FOR UPDATE to prevent race conditions
                if ($variantId) {
                    $lockStmt = $this->db->prepare(
                        'SELECT quantity FROM inventory WHERE variant_id = ? FOR UPDATE'
                    );
                    $lockStmt->execute([$variantId]);
                    $current = (int)$lockStmt->fetchColumn();

                    $this->db->prepare(
                        'UPDATE inventory SET quantity = quantity - ? WHERE variant_id = ?'
                    )->execute([$qty, $variantId]);
                } else {
                    $lockStmt = $this->db->prepare(
                        'SELECT quantity FROM inventory WHERE product_id = ? AND variant_id IS NULL FOR UPDATE'
                    );
                    $lockStmt->execute([$productId]);
                    $current = (int)$lockStmt->fetchColumn();

                    $this->db->prepare(
                        'UPDATE inventory SET quantity = quantity - ? WHERE product_id = ? AND variant_id IS NULL'
                    )->execute([$qty, $productId]);
                }

                $after = $current - $qty;
                $this->db->prepare(
                    'INSERT INTO inventory_transactions
                     (product_id, variant_id, user_id, order_id, quantity_change, quantity_after, type, reason)
                     VALUES (?, ?, ?, ?, ?, ?, "sale", ?)'
                )->execute([
                    $productId, $variantId,
                    $authUser ? (int)$authUser['id'] : null,
                    $orderId, -$qty, $after,
                    "بيع عبر طلب #{$orderNumber}",
                ]);
            }

            // ── Step 14: Create Payment Record ────────────────────────────────
            $this->db->prepare(
                'INSERT INTO payments (order_id, provider, method, amount, currency, status)
                 VALUES (?, ?, ?, ?, "SAR", ?)'
            )->execute([
                $orderId,
                ($data['payment_method'] ?? 'cod') === 'cod' ? 'cod' : 'test',
                $data['payment_method'] ?? 'cod',
                $total,
                ($data['payment_method'] ?? 'cod') === 'cod' ? 'pending' : 'pending',
            ]);

            // ── Step 15: Generate Invoice ─────────────────────────────────────
            $invoiceNumber = 'INV-' . date('Y') . '-' . str_pad((string)$orderId, 6, '0', STR_PAD_LEFT);
            $this->db->prepare(
                'INSERT INTO invoices (order_id, invoice_number, issue_date, subtotal, discount, tax_amount, shipping_fee, total_amount, status)
                 VALUES (?, ?, CURDATE(), ?, ?, ?, ?, ?, ?)'
            )->execute([
                $orderId, $invoiceNumber,
                $subtotal, $discount, $tax, $shippingFee, $total,
                ($data['payment_method'] ?? 'cod') === 'cod' ? 'unpaid' : 'unpaid',
            ]);

            // ── Step 16: Create Shipment ──────────────────────────────────────
            $trackingNumber   = 'TRK-IQRAA-' . strtoupper(bin2hex(random_bytes(4)));
            $estimatedDelivery = date('Y-m-d', strtotime('+3 days'));
            $this->db->prepare(
                'INSERT INTO shipments (order_id, shipping_method_id, tracking_number, status, estimated_delivery)
                 VALUES (?, ?, ?, "pending", ?)'
            )->execute([$orderId, $shippingMethodId, $trackingNumber, $estimatedDelivery]);

            // Update order with tracking
            $this->db->prepare(
                'UPDATE orders SET tracking_number = ?, estimated_delivery = ? WHERE id = ?'
            )->execute([$trackingNumber, $estimatedDelivery, $orderId]);

            // ── Step 17: Order Status History ────────────────────────────────
            $this->db->prepare(
                'INSERT INTO order_status_history (order_id, user_id, status, note) VALUES (?, ?, "pending", "تم إنشاء الطلب")'
            )->execute([$orderId, $authUser ? (int)$authUser['id'] : null]);

            // ── Step 18: Loyalty Transactions ────────────────────────────────
            if ($authUser && ($loyaltyEarned > 0 || $loyaltyRedeemed > 0)) {
                $this->processLoyaltyForOrder(
                    (int)$authUser['id'], $orderId, $loyaltyEarned, $loyaltyRedeemed
                );
            }

            // ── Step 19: Mark coupon used ─────────────────────────────────────
            if ($coupon) {
                $this->db->prepare(
                    'INSERT INTO coupon_usage (coupon_id, user_id, order_id) VALUES (?, ?, ?)'
                )->execute([$coupon['id'], $authUser ? (int)$authUser['id'] : null, $orderId]);
                $this->db->prepare(
                    'UPDATE coupons SET times_used = times_used + 1 WHERE id = ?'
                )->execute([$coupon['id']]);
            }

            // ── Step 20: Clear Cart ───────────────────────────────────────────
            if ($authUser) {
                $cartStmt = $this->db->prepare('SELECT id FROM carts WHERE user_id = ?');
                $cartStmt->execute([(int)$authUser['id']]);
                $cart = $cartStmt->fetch();
                if ($cart) {
                    $this->db->prepare('DELETE FROM cart_items WHERE cart_id = ?')->execute([(int)$cart['id']]);
                }
            }

            // ── Step 21: Notification ─────────────────────────────────────────
            if ($authUser) {
                $this->db->prepare(
                    'INSERT INTO notifications (user_id, type, channel, title, message, data)
                     VALUES (?, "order_confirmed", "app", ?, ?, ?)'
                )->execute([
                    (int)$authUser['id'],
                    "تم تأكيد طلبك #{$orderNumber}",
                    "طلبك رقم {$orderNumber} بقيمة " . number_format($total, 2) . " ريال قيد المعالجة.",
                    json_encode(['order_id' => $orderId, 'order_number' => $orderNumber]),
                ]);
            }

            // ── COMMIT ────────────────────────────────────────────────────────
            $this->db->commit();

            // Send WhatsApp notification (outside transaction, non-critical)
            try {
                (new WhatsAppService())->sendOrderConfirmation($orderId);
            } catch (\Throwable $e) {
                // Non-blocking — log but don't fail the order
            }

            return $this->getById($orderId, $authUser);

        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    // ── Get Order (with IDOR protection) ─────────────────────────────────────

    public function getById(int $id, ?array $user): array
    {
        $stmt = $this->db->prepare(
            'SELECT o.*, sm.name AS shipping_method_name, sm.description AS shipping_method_desc,
                    sm.price AS shipping_method_price, sm.estimated_days
             FROM orders o
             LEFT JOIN shipping_methods sm ON sm.id = o.shipping_method_id
             WHERE o.id = ?'
        );
        $stmt->execute([$id]);
        $order = $stmt->fetch();

        if (!$order) throw new NotFoundException('الطلب غير موجود');

        // IDOR protection
        if ($user && !in_array($user['role_slug'], ['admin', 'super_admin'], true)) {
            if ((int)$order['user_id'] !== (int)$user['id']) {
                // Check org access
                $orgId = (int)($user['organization_id'] ?? 0);
                if (!$orgId || (int)$order['organization_id'] !== $orgId) {
                    throw new \App\Exceptions\ForbiddenException('ليس لديك صلاحية للوصول إلى هذا الطلب');
                }
            }
        }

        // Load items
        $itemsStmt = $this->db->prepare('SELECT * FROM order_items WHERE order_id = ?');
        $itemsStmt->execute([$id]);
        $order['_items'] = $itemsStmt->fetchAll();

        // Load address
        if ($order['address_id']) {
            $addrStmt = $this->db->prepare('SELECT * FROM addresses WHERE id = ?');
            $addrStmt->execute([$order['address_id']]);
            $order['_address'] = $addrStmt->fetch();
        }

        // Load invoice number
        $invStmt = $this->db->prepare('SELECT invoice_number FROM invoices WHERE order_id = ?');
        $invStmt->execute([$id]);
        $inv = $invStmt->fetch();
        $order['_invoice_number'] = $inv ? $inv['invoice_number'] : null;

        return $this->format($order);
    }

    public function list(?array $user, int $page, int $perPage): array
    {
        if (!$user) return paginate([], 0, $page, $perPage);

        $where = [];
        $binds = [];

        if (!in_array($user['role_slug'], ['admin', 'super_admin'], true)) {
            $where[] = '(o.user_id = ? OR o.organization_id = ?)';
            $binds   = [(int)$user['id'], (int)($user['organization_id'] ?? 0)];
        }

        $whereStr = $where ? 'WHERE ' . implode(' AND ', $where) : '';

        $countStmt = $this->db->prepare("SELECT COUNT(*) FROM orders o {$whereStr}");
        $countStmt->execute($binds);
        $total = (int)$countStmt->fetchColumn();

        $offset = ($page - 1) * $perPage;
        $stmt   = $this->db->prepare(
            "SELECT o.*, sm.name AS shipping_method_name, sm.description AS shipping_method_desc,
                    sm.price AS shipping_method_price, sm.estimated_days
             FROM orders o
             LEFT JOIN shipping_methods sm ON sm.id = o.shipping_method_id
             {$whereStr}
             ORDER BY o.created_at DESC LIMIT ? OFFSET ?"
        );
        $stmt->execute(array_merge($binds, [$perPage, $offset]));
        $rows = $stmt->fetchAll();

        $items = [];
        foreach ($rows as $row) {
            $itemsStmt = $this->db->prepare('SELECT * FROM order_items WHERE order_id = ?');
            $itemsStmt->execute([$row['id']]);
            $row['_items'] = $itemsStmt->fetchAll();
            if ($row['address_id']) {
                $addrStmt = $this->db->prepare('SELECT * FROM addresses WHERE id = ?');
                $addrStmt->execute([$row['address_id']]);
                $row['_address'] = $addrStmt->fetch();
            }
            $items[] = $this->format($row);
        }

        return paginate($items, $total, $page, $perPage);
    }

    public function adminList(int $page, int $perPage, array $filters = []): array
    {
        $where = []; $binds = [];
        if (!empty($filters['status'])) { $where[] = 'o.status = ?'; $binds[] = $filters['status']; }
        if (!empty($filters['from']))   { $where[] = 'o.created_at >= ?'; $binds[] = $filters['from'] . ' 00:00:00'; }
        if (!empty($filters['to']))     { $where[] = 'o.created_at <= ?'; $binds[] = $filters['to'] . ' 23:59:59'; }
        if (!empty($filters['search'])) {
            $where[] = '(o.order_number LIKE ? OR o.customer_email LIKE ? OR o.customer_name LIKE ?)';
            $s = '%' . $filters['search'] . '%';
            $binds = array_merge($binds, [$s, $s, $s]);
        }

        $whereStr = $where ? 'WHERE ' . implode(' AND ', $where) : '';
        $countStmt = $this->db->prepare("SELECT COUNT(*) FROM orders o {$whereStr}");
        $countStmt->execute($binds);
        $total = (int)$countStmt->fetchColumn();

        $offset = ($page - 1) * $perPage;
        $stmt = $this->db->prepare(
            "SELECT o.*, sm.name AS shipping_method_name, sm.description AS shipping_method_desc,
                    sm.price AS shipping_method_price, sm.estimated_days
             FROM orders o LEFT JOIN shipping_methods sm ON sm.id = o.shipping_method_id
             {$whereStr} ORDER BY o.created_at DESC LIMIT ? OFFSET ?"
        );
        $stmt->execute(array_merge($binds, [$perPage, $offset]));
        $rows = $stmt->fetchAll();

        $items = [];
        foreach ($rows as $row) {
            $itemsStmt = $this->db->prepare('SELECT * FROM order_items WHERE order_id = ?');
            $itemsStmt->execute([$row['id']]);
            $row['_items'] = $itemsStmt->fetchAll();
            $items[] = $this->format($row);
        }

        return paginate($items, $total, $page, $perPage);
    }

    public function updateStatus(int $id, string $status, ?array $user, string $note = ''): array
    {
        $validStatuses = ['pending','confirmed','processing','shipped','delivered','cancelled','returned'];
        if (!in_array($status, $validStatuses, true)) {
            throw new ValidationException(['status' => ['حالة الطلب غير صالحة']]);
        }

        $stmt = $this->db->prepare('SELECT status FROM orders WHERE id = ?');
        $stmt->execute([$id]);
        $order = $stmt->fetch();
        if (!$order) throw new NotFoundException('الطلب غير موجود');

        $old = $order['status'];
        $this->db->prepare('UPDATE orders SET status = ?, updated_at = NOW() WHERE id = ?')->execute([$status, $id]);
        $this->db->prepare(
            'INSERT INTO order_status_history (order_id, user_id, status, note) VALUES (?, ?, ?, ?)'
        )->execute([$id, $user ? (int)$user['id'] : null, $status, $note]);

        AuditLogService::log('order.status_changed', 'orders', (string)$id, ['status' => $old], ['status' => $status]);

        return $this->getById($id, null);
    }

    public function getStatusHistory(int $orderId, ?array $user): array
    {
        $stmt = $this->db->prepare(
            'SELECT osh.*, u.name AS changed_by
             FROM order_status_history osh
             LEFT JOIN users u ON u.id = osh.user_id
             WHERE osh.order_id = ?
             ORDER BY osh.created_at ASC'
        );
        $stmt->execute([$orderId]);
        $rows = $stmt->fetchAll();

        return array_map(fn($r) => [
            'id'        => (string)$r['id'],
            'status'    => $r['status'],
            'note'      => $r['note'],
            'changedBy' => $r['changed_by'],
            'createdAt' => $r['created_at'],
        ], $rows);
    }

    // ── Private Helpers ───────────────────────────────────────────────────────

    private function resolveCartItems(array $data, ?array $user): array
    {
        // Direct items provided in request (checkout from cart page)
        if (!empty($data['items']) && is_array($data['items'])) {
            return array_map(fn($item) => [
                'product_id' => (int)($item['productId'] ?? $item['product_id']),
                'variant_id' => isset($item['variantId']) ? (int)$item['variantId'] : null,
                'quantity'   => max(1, (int)($item['quantity'] ?? 1)),
            ], $data['items']);
        }

        // Load from DB cart
        if ($user) {
            $stmt = $this->db->prepare(
                'SELECT ci.product_id, ci.variant_id, ci.quantity
                 FROM cart_items ci
                 JOIN carts c ON c.id = ci.cart_id
                 WHERE c.user_id = ?'
            );
            $stmt->execute([(int)$user['id']]);
            $items = $stmt->fetchAll();
            if (!empty($items)) return $items;
        }

        return [];
    }

    private function loadProductForOrder(int $productId, ?int $variantId): ?array
    {
        if ($variantId) {
            $stmt = $this->db->prepare(
                'SELECT p.id, p.name, p.sku, p.status, p.min_order_quantity,
                        pv.price, inv.quantity AS stock,
                        (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) AS thumbnail
                 FROM products p
                 JOIN product_variants pv ON pv.id = ?
                 LEFT JOIN inventory inv ON inv.variant_id = ?
                 WHERE p.id = ? AND p.status = "active" AND pv.is_active = 1'
            );
            $stmt->execute([$variantId, $variantId, $productId]);
        } else {
            $stmt = $this->db->prepare(
                'SELECT p.id, p.name, p.sku, p.status, p.min_order_quantity, p.price,
                        COALESCE(inv.quantity, 0) AS stock,
                        (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) AS thumbnail
                 FROM products p
                 LEFT JOIN inventory inv ON inv.product_id = p.id AND inv.variant_id IS NULL
                 WHERE p.id = ? AND p.status = "active"'
            );
            $stmt->execute([$productId]);
        }
        return $stmt->fetch() ?: null;
    }

    private function validateCouponForOrder(string $code, float $subtotal, ?array $user): array
    {
        $couponService = new CouponService();
        return $couponService->validate($code, $subtotal, $user);
    }

    private function calculateDiscount(array $coupon, float $subtotal): float
    {
        $discount = 0.0;
        if ($coupon['discount_type'] === 'percentage') {
            $discount = $subtotal * ($coupon['discount_value'] / 100);
            if (!empty($coupon['max_discount'])) {
                $discount = min($discount, (float)$coupon['max_discount']);
            }
        } else {
            $discount = (float)$coupon['discount_value'];
        }
        return min($discount, $subtotal);
    }

    private function getTaxRate(): float
    {
        $stmt = $this->db->prepare('SELECT value FROM settings WHERE `key` = "tax_rate"');
        $stmt->execute();
        $row = $stmt->fetch();
        return $row ? (float)$row['value'] : (float)($_ENV['TAX_RATE'] ?? 0.15);
    }

    private function getShippingFee(int $methodId): float
    {
        $stmt = $this->db->prepare('SELECT price FROM shipping_methods WHERE id = ? AND is_active = 1');
        $stmt->execute([$methodId]);
        $row = $stmt->fetch();
        return $row ? (float)$row['price'] : 0.0;
    }

    private function resolveAddress(array $data, ?array $user): ?int
    {
        if (!empty($data['address_id'])) return (int)$data['address_id'];

        if (!empty($data['address']) && is_array($data['address'])) {
            $a = $data['address'];
            $userId = $user ? (int)$user['id'] : null;

            $stmt = $this->db->prepare(
                'INSERT INTO addresses (user_id, title, recipient_name, phone, city, area, street, building, floor, apartment, notes, is_default)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)'
            );
            $stmt->execute([
                $userId,
                sanitizeString($a['title'] ?? 'عنوان التوصيل', 200),
                sanitizeString($a['recipientName'] ?? ($user['name'] ?? 'العميل'), 200),
                sanitizeString($a['phone'] ?? '', 30),
                sanitizeString($a['city'] ?? '', 100),
                sanitizeString($a['area'] ?? '', 100),
                sanitizeString($a['street'] ?? '', 300),
                sanitizeString($a['building'] ?? '', 200),
                sanitizeString($a['floor'] ?? '', 50) ?: null,
                sanitizeString($a['apartment'] ?? '', 50) ?: null,
                sanitizeString($a['notes'] ?? '', 500) ?: null,
            ]);
            return (int)$this->db->lastInsertId();
        }

        return null;
    }

    private function generateOrderNumber(): string
    {
        $prefix = 'IQR';
        $year   = date('Y');
        $stmt   = $this->db->query('SELECT COUNT(*) FROM orders');
        $count  = (int)$stmt->fetchColumn() + 1;
        return "{$prefix}-{$year}-" . str_pad((string)$count, 4, '0', STR_PAD_LEFT);
    }

    private function calculateLoyaltyEarn(float $subtotal): int
    {
        $rate = (float)($_ENV['LOYALTY_POINTS_PER_SAR'] ?? 0.1);
        return (int)floor($subtotal * $rate);
    }

    private function validateLoyaltyRedemption(int $userId, int $pointsRequested, float $orderTotal): int
    {
        $stmt = $this->db->prepare('SELECT points FROM loyalty_accounts WHERE user_id = ?');
        $stmt->execute([$userId]);
        $account = $stmt->fetch();
        $available = $account ? (int)$account['points'] : 0;

        $points    = min($pointsRequested, $available);
        $sarValue  = $points * (float)($_ENV['LOYALTY_SAR_PER_POINT'] ?? 0.1);
        $maxRedeem = $orderTotal * 0.5; // Max 50% of order total

        if ($sarValue > $maxRedeem) {
            $points = (int)floor($maxRedeem / (float)($_ENV['LOYALTY_SAR_PER_POINT'] ?? 0.1));
        }

        return $points;
    }

    private function processLoyaltyForOrder(int $userId, int $orderId, int $earned, int $redeemed): void
    {
        $stmt = $this->db->prepare('SELECT points FROM loyalty_accounts WHERE user_id = ?');
        $stmt->execute([$userId]);
        $account = $stmt->fetch();
        $current = $account ? (int)$account['points'] : 0;

        // Redeem first
        if ($redeemed > 0) {
            $afterRedeem = $current - $redeemed;
            $this->db->prepare(
                'UPDATE loyalty_accounts SET points = points - ?, lifetime_redeemed = lifetime_redeemed + ? WHERE user_id = ?'
            )->execute([$redeemed, $redeemed, $userId]);
            $this->db->prepare(
                'INSERT INTO loyalty_transactions (user_id, order_id, type, points, description, balance_after) VALUES (?, ?, "redeem", ?, ?, ?)'
            )->execute([$userId, $orderId, -$redeemed, 'استبدال نقاط في الطلب', $afterRedeem]);
            $current = $afterRedeem;
        }

        // Earn
        if ($earned > 0) {
            $afterEarn = $current + $earned;
            if ($account) {
                $this->db->prepare(
                    'UPDATE loyalty_accounts SET points = points + ?, lifetime_earned = lifetime_earned + ? WHERE user_id = ?'
                )->execute([$earned, $earned, $userId]);
            } else {
                $this->db->prepare(
                    'INSERT INTO loyalty_accounts (user_id, points, lifetime_earned) VALUES (?, ?, ?)'
                )->execute([$userId, $earned, $earned]);
            }
            $this->db->prepare(
                'INSERT INTO loyalty_transactions (user_id, order_id, type, points, description, balance_after) VALUES (?, ?, "earn", ?, ?, ?)'
            )->execute([$userId, $orderId, $earned, "نقاط مكتسبة عن الطلب", $afterEarn]);
        }

        // Also update users.loyalty_points
        $this->db->prepare(
            'UPDATE users SET loyalty_points = (SELECT points FROM loyalty_accounts WHERE user_id = ?) WHERE id = ?'
        )->execute([$userId, $userId]);
    }

    public function format(array $order): array
    {
        $items = array_map(fn($item) => [
            'id'           => (string)$item['id'],
            'productId'    => $item['product_id'] ? (string)$item['product_id'] : null,
            'productName'  => $item['product_name'],
            'productSku'   => $item['product_sku'],
            'productImage' => $item['product_image'],
            'quantity'     => (int)$item['quantity'],
            'unitPrice'    => (float)$item['unit_price'],
            'totalPrice'   => (float)$item['total_price'],
        ], $order['_items'] ?? []);

        $address = null;
        if (!empty($order['_address'])) {
            $a       = $order['_address'];
            $address = [
                'id'            => (string)$a['id'],
                'title'         => $a['title'],
                'recipientName' => $a['recipient_name'],
                'phone'         => $a['phone'],
                'city'          => $a['city'],
                'area'          => $a['area'],
                'street'        => $a['street'],
                'building'      => $a['building'],
                'floor'         => $a['floor'],
                'apartment'     => $a['apartment'],
                'notes'         => $a['notes'],
                'isDefault'     => (bool)$a['is_default'],
            ];
        }

        $shippingMethod = [
            'id'            => (string)($order['shipping_method_id'] ?? '1'),
            'name'          => $order['shipping_method_name'] ?? 'الشحن القياسي',
            'description'   => $order['shipping_method_desc'] ?? '',
            'price'         => (float)($order['shipping_fee'] ?? 0),
            'estimatedDays' => $order['estimated_days'] ?? '3-5 أيام',
        ];

        return [
            'id'                  => (string)$order['id'],
            'orderNumber'         => $order['order_number'],
            'userId'              => $order['user_id'] ? (string)$order['user_id'] : null,
            'customerName'        => $order['customer_name'],
            'customerEmail'       => $order['customer_email'],
            'customerPhone'       => $order['customer_phone'],
            'organizationId'      => $order['organization_id'] ? (string)$order['organization_id'] : null,
            'items'               => $items,
            'shippingAddress'     => $address,
            'shippingMethod'      => $shippingMethod,
            'paymentMethod'       => $order['payment_method'],
            'paymentStatus'       => $order['payment_status'],
            'status'              => $order['status'],
            'subtotal'            => (float)$order['subtotal'],
            'discount'            => (float)$order['discount'],
            'couponCode'          => $order['coupon_code'],
            'shippingFee'         => (float)$order['shipping_fee'],
            'tax'                 => (float)$order['tax'],
            'total'               => (float)$order['total'],
            'loyaltyPointsEarned' => (int)$order['loyalty_earned'],
            'trackingNumber'      => $order['tracking_number'],
            'estimatedDelivery'   => $order['estimated_delivery'],
            'notes'               => $order['notes'],
            'invoiceUrl'          => $order['_invoice_number'] ? '/invoices/' . $order['_invoice_number'] : null,
            'createdAt'           => $order['created_at'],
            'updatedAt'           => $order['updated_at'],
        ];
    }
}
