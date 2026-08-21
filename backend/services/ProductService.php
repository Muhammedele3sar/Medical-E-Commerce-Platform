<?php
/**
 * IQRAA — Product Service
 * Handles product listing, search, CRUD, with full inventory awareness.
 */

declare(strict_types=1);

namespace App\Services;

use App\Config\Database;
use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;

class ProductService
{
    private \PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    // ── List Products (with search, filter, sort, paginate) ──────────────────

    public function list(array $filters, int $page, int $perPage): array
    {
        $where  = ['p.status = "active"'];
        $binds  = [];

        // Search (full-text on name, sku, description)
        if (!empty($filters['search'])) {
            $search   = '%' . $filters['search'] . '%';
            $where[]  = '(p.name LIKE ? OR p.sku LIKE ? OR p.description LIKE ?)';
            $binds    = array_merge($binds, [$search, $search, $search]);
        }

        // Category filter
        if (!empty($filters['category_id'])) {
            $where[] = 'p.category_id = ?';
            $binds[] = (int)$filters['category_id'];
        }

        // Price range
        if (!empty($filters['min_price'])) {
            $where[] = 'p.price >= ?';
            $binds[] = (float)$filters['min_price'];
        }
        if (!empty($filters['max_price'])) {
            $where[] = 'p.price <= ?';
            $binds[] = (float)$filters['max_price'];
        }

        // In stock
        if (isset($filters['in_stock']) && $filters['in_stock']) {
            $where[] = 'COALESCE(inv.quantity, 0) > 0';
        }

        // B2B filter
        if (isset($filters['is_b2b_only'])) {
            $where[] = 'p.is_b2b_only = ?';
            $binds[] = (int)(bool)$filters['is_b2b_only'];
        }

        if (isset($filters['is_featured']) && $filters['is_featured']) {
            $where[] = 'p.is_featured = 1';
        }

        $whereStr = implode(' AND ', $where);

        // Sorting
        $sortField = match($filters['sort'] ?? 'created_at') {
            'price'       => 'p.price',
            'name'        => 'p.name',
            'rating'      => 'p.rating',
            'created_at'  => 'p.created_at',
            default       => 'p.created_at',
        };
        $sortDir = strtoupper($filters['order'] ?? 'DESC') === 'ASC' ? 'ASC' : 'DESC';

        // Count
        $countSql = "SELECT COUNT(*) FROM products p
                     LEFT JOIN inventory inv ON inv.product_id = p.id AND inv.variant_id IS NULL
                     WHERE {$whereStr}";
        $countStmt = $this->db->prepare($countSql);
        $countStmt->execute($binds);
        $total = (int)$countStmt->fetchColumn();

        // Data
        $offset = ($page - 1) * $perPage;
        $sql    = "SELECT p.*, c.name AS category_name,
                          COALESCE(inv.quantity, 0) AS stock
                   FROM products p
                   LEFT JOIN categories c ON c.id = p.category_id
                   LEFT JOIN inventory inv ON inv.product_id = p.id AND inv.variant_id IS NULL
                   WHERE {$whereStr}
                   ORDER BY {$sortField} {$sortDir}
                   LIMIT ? OFFSET ?";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(array_merge($binds, [$perPage, $offset]));
        $rows = $stmt->fetchAll();

        $items = array_map(fn($row) => $this->formatProduct($row), $rows);

        return paginate($items, $total, $page, $perPage);
    }

    // ── Get Single Product ────────────────────────────────────────────────────

    public function get(string $idOrSlug): array
    {
        $field = is_numeric($idOrSlug) ? 'p.id' : 'p.slug';

        $stmt = $this->db->prepare(
            "SELECT p.*, c.name AS category_name,
                    COALESCE(inv.quantity, 0) AS stock
             FROM products p
             LEFT JOIN categories c ON c.id = p.category_id
             LEFT JOIN inventory inv ON inv.product_id = p.id AND inv.variant_id IS NULL
             WHERE {$field} = ? AND p.status = 'active'"
        );
        $stmt->execute([$idOrSlug]);
        $product = $stmt->fetch();

        if (!$product) throw new NotFoundException('المنتج غير موجود');

        // Load images
        $imgStmt = $this->db->prepare(
            'SELECT url, is_primary, sort_order FROM product_images WHERE product_id = ? ORDER BY sort_order ASC'
        );
        $imgStmt->execute([$product['id']]);
        $product['_images'] = $imgStmt->fetchAll();

        // Load variants with their stock
        $varStmt = $this->db->prepare(
            'SELECT pv.*, COALESCE(inv.quantity, 0) AS stock
             FROM product_variants pv
             LEFT JOIN inventory inv ON inv.variant_id = pv.id
             WHERE pv.product_id = ? AND pv.is_active = 1'
        );
        $varStmt->execute([$product['id']]);
        $product['_variants'] = $varStmt->fetchAll();

        return $this->formatProduct($product, true);
    }

    // ── Admin Create ──────────────────────────────────────────────────────────

    public function create(array $data): array
    {
        // Check SKU uniqueness
        $stmt = $this->db->prepare('SELECT id FROM products WHERE sku = ?');
        $stmt->execute([$data['sku']]);
        if ($stmt->fetch()) {
            throw new ValidationException(['sku' => ['هذا الـ SKU مستخدم مسبقاً']]);
        }

        $slug = slugify($data['slug'] ?? $data['name']);
        $this->ensureSlugUnique($slug);

        $stmt = $this->db->prepare(
            'INSERT INTO products 
             (category_id, sku, name, subtitle, slug, description, specifications,
              price, old_price, discount_percentage, min_order_quantity, max_order_quantity,
              is_featured, is_new, is_b2b_only, requires_prescription, medical_certifications,
              rating, review_count, status)
             VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,0,?)'
        );
        $stmt->execute([
            (int)$data['category_id'],
            sanitizeString($data['sku'], 100),
            sanitizeString($data['name'], 500),
            sanitizeString($data['subtitle'] ?? '', 500) ?: null,
            $slug,
            $data['description'] ?? null,
            isset($data['specifications']) ? json_encode($data['specifications'], JSON_UNESCAPED_UNICODE) : null,
            (float)$data['price'],
            isset($data['old_price']) ? (float)$data['old_price'] : null,
            isset($data['discount_percentage']) ? (int)$data['discount_percentage'] : null,
            (int)($data['min_order_quantity'] ?? 1),
            isset($data['max_order_quantity']) ? (int)$data['max_order_quantity'] : null,
            (int)(bool)($data['is_featured'] ?? false),
            (int)(bool)($data['is_new'] ?? false),
            (int)(bool)($data['is_b2b_only'] ?? false),
            (int)(bool)($data['requires_prescription'] ?? false),
            isset($data['medical_certifications']) ? json_encode($data['medical_certifications']) : null,
            sanitizeString($data['status'] ?? 'active', 20),
        ]);

        $productId = (int)$this->db->lastInsertId();

        // Create inventory record
        $initialStock = (int)($data['stock'] ?? 0);
        $this->db->prepare(
            'INSERT INTO inventory (product_id, quantity) VALUES (?, ?)'
        )->execute([$productId, $initialStock]);

        if ($initialStock > 0) {
            $this->db->prepare(
                'INSERT INTO inventory_transactions 
                 (product_id, user_id, quantity_change, quantity_after, type, reason)
                 VALUES (?, ?, ?, ?, "restock", "إضافة مخزون أولي عند إنشاء المنتج")'
            )->execute([$productId, $GLOBALS['auth_user']['id'] ?? null, $initialStock, $initialStock]);
        }

        AuditLogService::log('product.created', 'products', (string)$productId, null, ['name' => $data['name']]);

        return $this->get((string)$productId);
    }

    // ── Admin Update ──────────────────────────────────────────────────────────

    public function update(int $id, array $data): array
    {
        $existing = $this->getByIdAdmin($id);
        if (!$existing) throw new NotFoundException('المنتج غير موجود');

        $fields = [];
        $binds  = [];

        $updatable = [
            'category_id', 'name', 'subtitle', 'description', 'price', 'old_price',
            'discount_percentage', 'min_order_quantity', 'max_order_quantity',
            'is_featured', 'is_new', 'is_b2b_only', 'requires_prescription', 'status',
        ];

        foreach ($updatable as $field) {
            if (array_key_exists($field, $data)) {
                $fields[] = "`{$field}` = ?";
                $value = match($field) {
                    'is_featured', 'is_new', 'is_b2b_only', 'requires_prescription' => (int)(bool)$data[$field],
                    'price', 'old_price' => $data[$field] !== null ? (float)$data[$field] : null,
                    'category_id', 'min_order_quantity', 'max_order_quantity', 'discount_percentage' => $data[$field] !== null ? (int)$data[$field] : null,
                    default => sanitizeString((string)$data[$field], 500),
                };
                $binds[] = $value;
            }
        }

        if (isset($data['specifications'])) {
            $fields[] = '`specifications` = ?';
            $binds[]  = json_encode($data['specifications'], JSON_UNESCAPED_UNICODE);
        }

        if (!empty($fields)) {
            $binds[] = $id;
            $this->db->prepare('UPDATE products SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($binds);
        }

        AuditLogService::log('product.updated', 'products', (string)$id, $existing, $data);

        return $this->get((string)$id);
    }

    // ── Admin Delete ──────────────────────────────────────────────────────────

    public function delete(int $id): void
    {
        $existing = $this->getByIdAdmin($id);
        if (!$existing) throw new NotFoundException('المنتج غير موجود');

        // Soft delete — set status to inactive
        $this->db->prepare('UPDATE products SET status = "inactive" WHERE id = ?')->execute([$id]);

        AuditLogService::log('product.deleted', 'products', (string)$id, ['name' => $existing['name']]);
    }

    // ── Private Helpers ───────────────────────────────────────────────────────

    private function getByIdAdmin(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM products WHERE id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    private function ensureSlugUnique(string &$slug): void
    {
        $base    = $slug;
        $counter = 1;
        while (true) {
            $stmt = $this->db->prepare('SELECT id FROM products WHERE slug = ?');
            $stmt->execute([$slug]);
            if (!$stmt->fetch()) break;
            $slug = $base . '-' . $counter++;
        }
    }

    public function formatProduct(array $row, bool $full = false): array
    {
        $specs = is_string($row['specifications']) ? json_decode($row['specifications'], true) : ($row['specifications'] ?? []);
        $certs = is_string($row['medical_certifications']) ? json_decode($row['medical_certifications'], true) : ($row['medical_certifications'] ?? null);

        // Images
        $images = [];
        if (!empty($row['_images'])) {
            foreach ($row['_images'] as $img) {
                $images[] = $img['url'];
            }
        }
        $thumbnail = $images[0] ?? null;

        $result = [
            'id'                    => (string)$row['id'],
            'sku'                   => $row['sku'],
            'name'                  => $row['name'],
            'subtitle'              => $row['subtitle'],
            'slug'                  => $row['slug'],
            'description'           => $row['description'],
            'specifications'        => $specs ?: new \stdClass(),
            'price'                 => (float)$row['price'],
            'oldPrice'              => $row['old_price'] ? (float)$row['old_price'] : null,
            'discountPercentage'    => $row['discount_percentage'] ? (int)$row['discount_percentage'] : null,
            'stock'                 => (int)($row['stock'] ?? 0),
            'minOrderQuantity'      => (int)$row['min_order_quantity'],
            'maxOrderQuantity'      => $row['max_order_quantity'] ? (int)$row['max_order_quantity'] : null,
            'categoryId'            => (string)$row['category_id'],
            'categoryName'          => $row['category_name'] ?? '',
            'images'                => $images,
            'thumbnail'             => $thumbnail,
            'isFeatured'            => (bool)$row['is_featured'],
            'isNew'                 => (bool)$row['is_new'],
            'isB2BOnly'             => (bool)$row['is_b2b_only'],
            'requiresPrescription'  => (bool)$row['requires_prescription'],
            'medicalCertifications' => $certs,
            'rating'                => (float)$row['rating'],
            'reviewCount'           => (int)$row['review_count'],
            'status'                => $row['status'],
            'createdAt'             => $row['created_at'],
        ];

        if ($full) {
            // Variants
            $variants = [];
            foreach ($row['_variants'] ?? [] as $v) {
                $attrs = is_string($v['attributes']) ? json_decode($v['attributes'], true) : $v['attributes'];
                $variants[] = [
                    'id'         => (string)$v['id'],
                    'sku'        => $v['sku'],
                    'name'       => $v['name'],
                    'price'      => (float)$v['price'],
                    'oldPrice'   => $v['old_price'] ? (float)$v['old_price'] : null,
                    'stock'      => (int)($v['stock'] ?? 0),
                    'attributes' => $attrs ?: new \stdClass(),
                ];
            }
            $result['variants'] = $variants;
        }

        return $result;
    }
}
