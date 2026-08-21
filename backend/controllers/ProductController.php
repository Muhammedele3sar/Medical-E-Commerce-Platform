<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\ProductService;
use App\Validators\ProductValidator;

class ProductController
{
    private ProductService $service;

    public function __construct()
    {
        $this->service = new ProductService();
    }

    public function index(array $params): void
    {
        ['page' => $page, 'per_page' => $perPage] = getPaginationParams();

        $filters = [
            'search'      => sanitizeString($_GET['search'] ?? '', 200),
            'category_id' => $_GET['category_id'] ?? null,
            'min_price'   => $_GET['min_price'] ?? null,
            'max_price'   => $_GET['max_price'] ?? null,
            'in_stock'    => isset($_GET['in_stock']) ? sanitizeBool($_GET['in_stock']) : null,
            'is_b2b_only' => isset($_GET['is_b2b_only']) ? sanitizeBool($_GET['is_b2b_only']) : null,
            'is_featured' => isset($_GET['is_featured']) ? sanitizeBool($_GET['is_featured']) : null,
            'sort'        => sanitizeString($_GET['sort'] ?? 'created_at', 30),
            'order'       => sanitizeString($_GET['order'] ?? 'DESC', 4),
        ];

        $result = $this->service->list($filters, $page, $perPage);
        successResponse($result, 'تم جلب المنتجات بنجاح');
    }

    public function show(array $params): void
    {
        $product = $this->service->get($params['id']);
        successResponse($product, 'تم جلب تفاصيل المنتج بنجاح');
    }

    public function store(array $params): void
    {
        $body = getRequestBody();
        ProductValidator::validateCreate($body);
        $product = $this->service->create($body);
        createdResponse($product, 'تم إنشاء المنتج بنجاح');
    }

    public function update(array $params): void
    {
        $body = getRequestBody();
        $product = $this->service->update((int)$params['id'], $body);
        successResponse($product, 'تم تحديث المنتج بنجاح');
    }

    public function destroy(array $params): void
    {
        $this->service->delete((int)$params['id']);
        successResponse(null, 'تم حذف المنتج بنجاح');
    }
}
