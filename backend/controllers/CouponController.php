<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\CouponService;
use App\Middleware\AuthMiddleware;

class CouponController
{
    private CouponService $service;

    public function __construct() { $this->service = new CouponService(); }

    public function validate(array $params): void
    {
        AuthMiddleware::optional($params);
        $body   = getRequestBody();
        $user   = AuthMiddleware::getUser();
        $amount = (float)($body['amount'] ?? 0);

        if (empty($body['code'])) errorResponse('رمز الخصم مطلوب', 400);

        $coupon = $this->service->validate($body['code'], $amount, $user);
        successResponse($coupon, 'تم تطبيق كود الخصم بنجاح');
    }

    public function index(array $params): void
    {
        ['page' => $p, 'per_page' => $pp] = getPaginationParams();
        successResponse($this->service->list($p, $pp), 'تم جلب الكوبونات بنجاح');
    }

    public function store(array $params): void
    {
        $body = getRequestBody();
        if (empty($body['code']) || empty($body['discount_type']) || !isset($body['discount_value'])) {
            errorResponse('الكود ونوع وقيمة الخصم مطلوبة', 422);
        }
        createdResponse($this->service->create($body), 'تم إنشاء الكوبون بنجاح');
    }

    public function update(array $params): void
    {
        successResponse($this->service->update((int)$params['id'], getRequestBody()), 'تم تحديث الكوبون بنجاح');
    }

    public function destroy(array $params): void
    {
        $this->service->delete((int)$params['id']);
        successResponse(null, 'تم حذف الكوبون بنجاح');
    }
}
