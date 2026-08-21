<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\ProductService;

class ProductImageController
{
    private ProductService $service;

    public function __construct()
    {
        $this->service = new ProductService();
    }

    public function upload(array $params): void
    {
        $productId = (int)$params['id'];

        if (empty($_FILES['image'])) {
            errorResponse('يجب رفع صورة واحدة على الأقل', 400);
        }

        try {
            $uploaded = handleProductImageUpload($_FILES['image'], 'products');
        } catch (\RuntimeException $e) {
            errorResponse($e->getMessage(), 422);
        }

        $db = \App\Config\Database::getInstance();

        // Set previous primary to non-primary
        $isPrimary = 0;
        $countStmt = $db->prepare('SELECT COUNT(*) FROM product_images WHERE product_id = ?');
        $countStmt->execute([$productId]);
        if ((int)$countStmt->fetchColumn() === 0) $isPrimary = 1;

        $stmt = $db->prepare(
            'INSERT INTO product_images (product_id, url, is_primary, sort_order) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([$productId, $uploaded['url'], $isPrimary, 99]);

        createdResponse(['url' => $uploaded['url']], 'تم رفع الصورة بنجاح');
    }

    public function destroy(array $params): void
    {
        $db   = \App\Config\Database::getInstance();
        $stmt = $db->prepare('DELETE FROM product_images WHERE id = ? AND product_id = ?');
        $stmt->execute([(int)$params['imageId'], (int)$params['productId']]);

        if ($stmt->rowCount() === 0) {
            errorResponse('الصورة غير موجودة', 404);
        }

        successResponse(null, 'تم حذف الصورة بنجاح');
    }
}
