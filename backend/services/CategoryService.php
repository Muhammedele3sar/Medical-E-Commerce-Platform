<?php
declare(strict_types=1);

namespace App\Services;

use App\Config\Database;
use App\Exceptions\NotFoundException;

class CategoryService
{
    private \PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function list(): array
    {
        $stmt = $this->db->query(
            'SELECT c.*, 
                    (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.status = "active") AS item_count
             FROM categories c
             WHERE c.is_active = 1
             ORDER BY c.sort_order ASC, c.name ASC'
        );
        $rows = $stmt->fetchAll();
        return array_map(fn($r) => $this->format($r), $rows);
    }

    public function get(int $id): array
    {
        $stmt = $this->db->prepare(
            'SELECT c.*, 
                    (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.status = "active") AS item_count
             FROM categories c WHERE c.id = ?'
        );
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) throw new NotFoundException('التصنيف غير موجود');
        return $this->format($row);
    }

    public function create(array $data): array
    {
        $slug = slugify($data['slug'] ?? $data['name']);
        $stmt = $this->db->prepare(
            'INSERT INTO categories (name, slug, description, icon, image_url, parent_id, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            sanitizeString($data['name'], 300),
            $slug,
            sanitizeString($data['description'] ?? '', 2000) ?: null,
            sanitizeString($data['icon'] ?? '', 100) ?: null,
            sanitizeString($data['image'] ?? '', 500) ?: null,
            isset($data['parentId']) ? (int)$data['parentId'] : null,
            (int)($data['sortOrder'] ?? 0),
        ]);
        return $this->get((int)$this->db->lastInsertId());
    }

    public function update(int $id, array $data): array
    {
        $existing = $this->get($id);
        $fields = []; $binds = [];

        if (isset($data['name']))        { $fields[] = 'name = ?';       $binds[] = sanitizeString($data['name'], 300); }
        if (isset($data['description'])) { $fields[] = 'description = ?';$binds[] = sanitizeString($data['description'], 2000); }
        if (isset($data['icon']))        { $fields[] = 'icon = ?';       $binds[] = sanitizeString($data['icon'], 100); }
        if (isset($data['image']))       { $fields[] = 'image_url = ?';  $binds[] = sanitizeString($data['image'], 500); }
        if (isset($data['sortOrder']))   { $fields[] = 'sort_order = ?'; $binds[] = (int)$data['sortOrder']; }
        if (isset($data['isActive']))    { $fields[] = 'is_active = ?';  $binds[] = (int)(bool)$data['isActive']; }

        if ($fields) {
            $binds[] = $id;
            $this->db->prepare('UPDATE categories SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($binds);
        }
        AuditLogService::log('category.updated', 'categories', (string)$id, $existing, $data);
        return $this->get($id);
    }

    public function delete(int $id): void
    {
        // Check if any active products reference this category
        $stmt = $this->db->prepare('SELECT COUNT(*) FROM products WHERE category_id = ? AND status = "active"');
        $stmt->execute([$id]);
        if ((int)$stmt->fetchColumn() > 0) {
            errorResponse('لا يمكن حذف تصنيف يحتوي على منتجات نشطة', 409);
        }
        $this->db->prepare('UPDATE categories SET is_active = 0 WHERE id = ?')->execute([$id]);
        AuditLogService::log('category.deleted', 'categories', (string)$id);
    }

    private function format(array $row): array
    {
        return [
            'id'          => (string)$row['id'],
            'name'        => $row['name'],
            'slug'        => $row['slug'],
            'description' => $row['description'],
            'icon'        => $row['icon'],
            'image'       => $row['image_url'],
            'itemCount'   => (int)($row['item_count'] ?? 0),
            'parentId'    => $row['parent_id'] ? (string)$row['parent_id'] : null,
        ];
    }
}
