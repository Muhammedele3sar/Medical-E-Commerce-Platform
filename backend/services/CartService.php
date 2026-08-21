<?php
declare(strict_types=1);

namespace App\Services;

use App\Config\Database;
use App\Exceptions\NotFoundException;

class CartService
{
    private \PDO $db;

    public function __construct() { $this->db = Database::getInstance(); }

    public function getOrCreate(?int $userId, ?string $sessionId): array
    {
        if ($userId) {
            $stmt = $this->db->prepare('SELECT id FROM carts WHERE user_id = ?');
            $stmt->execute([$userId]);
            $cart = $stmt->fetch();
            if (!$cart) {
                $this->db->prepare('INSERT INTO carts (user_id) VALUES (?)')->execute([$userId]);
                $cartId = (int)$this->db->lastInsertId();
            } else {
                $cartId = (int)$cart['id'];
            }
        } else {
            if (!$sessionId) return ['id' => null, 'items' => []];
            $stmt = $this->db->prepare('SELECT id FROM carts WHERE session_id = ?');
            $stmt->execute([$sessionId]);
            $cart = $stmt->fetch();
            if (!$cart) {
                $this->db->prepare('INSERT INTO carts (session_id) VALUES (?)')->execute([$sessionId]);
                $cartId = (int)$this->db->lastInsertId();
            } else {
                $cartId = (int)$cart['id'];
            }
        }

        return $this->loadCart($cartId);
    }

    public function addItem(int $cartId, int $productId, ?int $variantId, int $quantity): array
    {
        // Validate product
        $product = $this->loadProductStock($productId, $variantId);
        if (!$product) throw new NotFoundException('المنتج غير موجود أو غير متاح');
        if ((int)$product['stock'] < $quantity) {
            errorResponse("الكمية المطلوبة ({$quantity}) أكبر من المخزون المتاح ({$product['stock']})", 409);
        }
        if ($quantity < (int)$product['min_order_quantity']) {
            errorResponse("الحد الأدنى للطلب {$product['min_order_quantity']} وحدة", 409);
        }

        // Check if item already in cart → update quantity
        $stmt = $this->db->prepare(
            'SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ? AND ' .
            ($variantId ? 'variant_id = ?' : 'variant_id IS NULL')
        );
        $binds = $variantId ? [$cartId, $productId, $variantId] : [$cartId, $productId];
        $stmt->execute($binds);
        $existing = $stmt->fetch();

        if ($existing) {
            $newQty = (int)$existing['quantity'] + $quantity;
            if ((int)$product['stock'] < $newQty) {
                errorResponse("المخزون المتاح ({$product['stock']}) غير كافٍ للكمية الإجمالية ({$newQty})", 409);
            }
            $this->db->prepare('UPDATE cart_items SET quantity = ?, unit_price = ? WHERE id = ?')
                ->execute([$newQty, (float)$product['price'], (int)$existing['id']]);
        } else {
            $this->db->prepare(
                'INSERT INTO cart_items (cart_id, product_id, variant_id, quantity, unit_price) VALUES (?,?,?,?,?)'
            )->execute([$cartId, $productId, $variantId, $quantity, (float)$product['price']]);
        }

        return $this->loadCart($cartId);
    }

    public function updateItem(int $cartId, int $itemId, int $quantity): array
    {
        $stmt = $this->db->prepare('SELECT product_id, variant_id FROM cart_items WHERE id = ? AND cart_id = ?');
        $stmt->execute([$itemId, $cartId]);
        $item = $stmt->fetch();
        if (!$item) throw new NotFoundException('عنصر السلة غير موجود');

        $product = $this->loadProductStock((int)$item['product_id'], $item['variant_id'] ? (int)$item['variant_id'] : null);
        if ((int)$product['stock'] < $quantity) {
            errorResponse("المخزون المتاح {$product['stock']} وحدة فقط", 409);
        }

        $this->db->prepare('UPDATE cart_items SET quantity = ? WHERE id = ?')->execute([$quantity, $itemId]);
        return $this->loadCart($cartId);
    }

    public function removeItem(int $cartId, int $itemId): array
    {
        $this->db->prepare('DELETE FROM cart_items WHERE id = ? AND cart_id = ?')->execute([$itemId, $cartId]);
        return $this->loadCart($cartId);
    }

    public function clear(int $cartId): void
    {
        $this->db->prepare('DELETE FROM cart_items WHERE cart_id = ?')->execute([$cartId]);
    }

    private function loadCart(int $cartId): array
    {
        $stmt = $this->db->prepare(
            'SELECT ci.*, p.name AS product_name, p.sku, p.slug,
                    COALESCE((SELECT url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1), "") AS thumbnail,
                    COALESCE(inv.quantity, 0) AS stock
             FROM cart_items ci
             JOIN products p ON p.id = ci.product_id
             LEFT JOIN inventory inv ON inv.product_id = p.id AND inv.variant_id IS NULL
             WHERE ci.cart_id = ?'
        );
        $stmt->execute([$cartId]);
        $rows = $stmt->fetchAll();

        $items = array_map(fn($r) => [
            'id'        => (string)$r['id'],
            'productId' => (string)$r['product_id'],
            'variantId' => $r['variant_id'] ? (string)$r['variant_id'] : null,
            'product'   => [
                'id'        => (string)$r['product_id'],
                'name'      => $r['product_name'],
                'sku'       => $r['sku'],
                'slug'      => $r['slug'],
                'thumbnail' => $r['thumbnail'],
                'price'     => (float)$r['unit_price'],
                'stock'     => (int)$r['stock'],
            ],
            'quantity'  => (int)$r['quantity'],
            'price'     => (float)$r['unit_price'],
        ], $rows);

        return [
            'id'        => (string)$cartId,
            'items'     => $items,
            'itemCount' => count($items),
        ];
    }

    private function loadProductStock(int $productId, ?int $variantId): ?array
    {
        if ($variantId) {
            $stmt = $this->db->prepare(
                'SELECT p.min_order_quantity, pv.price, COALESCE(inv.quantity, 0) AS stock
                 FROM products p JOIN product_variants pv ON pv.id = ?
                 LEFT JOIN inventory inv ON inv.variant_id = ?
                 WHERE p.id = ? AND p.status = "active" AND pv.is_active = 1'
            );
            $stmt->execute([$variantId, $variantId, $productId]);
        } else {
            $stmt = $this->db->prepare(
                'SELECT p.min_order_quantity, p.price, COALESCE(inv.quantity, 0) AS stock
                 FROM products p LEFT JOIN inventory inv ON inv.product_id = p.id AND inv.variant_id IS NULL
                 WHERE p.id = ? AND p.status = "active"'
            );
            $stmt->execute([$productId]);
        }
        return $stmt->fetch() ?: null;
    }
}
