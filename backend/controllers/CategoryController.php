<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\CategoryService;

class CategoryController
{
    private CategoryService $service;

    public function __construct() { $this->service = new CategoryService(); }

    public function index(array $params): void
    {
        successResponse($this->service->list(), 'تم جلب التصنيفات بنجاح');
    }

    public function show(array $params): void
    {
        successResponse($this->service->get((int)$params['id']), 'تم جلب التصنيف بنجاح');
    }

    public function store(array $params): void
    {
        $body = getRequestBody();
        if (empty($body['name'])) errorResponse('اسم التصنيف مطلوب', 422);
        createdResponse($this->service->create($body), 'تم إنشاء التصنيف بنجاح');
    }

    public function update(array $params): void
    {
        successResponse($this->service->update((int)$params['id'], getRequestBody()), 'تم تحديث التصنيف بنجاح');
    }

    public function destroy(array $params): void
    {
        $this->service->delete((int)$params['id']);
        successResponse(null, 'تم حذف التصنيف بنجاح');
    }
}
