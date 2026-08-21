<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\OrderService;
use App\Middleware\AuthMiddleware;

class OrderController
{
    private OrderService $service;

    public function __construct() { $this->service = new OrderService(); }

    public function store(array $params): void
    {
        AuthMiddleware::optional($params);
        $data   = getRequestBody();
        $user   = AuthMiddleware::getUser();

        if (empty($data['items']) && !$user) {
            errorResponse('يجب تسجيل الدخول أو توفير عناصر الطلب', 400);
        }

        $order = $this->service->create($data, $user);
        createdResponse($order, 'تم إنشاء الطلب بنجاح وتأكيد الشحنة');
    }

    public function index(array $params): void
    {
        $user = AuthMiddleware::getUser();
        ['page' => $page, 'per_page' => $per] = getPaginationParams();
        $result = $this->service->list($user, $page, $per);
        successResponse($result, 'تم جلب الطلبات بنجاح');
    }

    public function show(array $params): void
    {
        $user  = AuthMiddleware::getUser();
        $order = $this->service->getById((int)$params['id'], $user);
        successResponse($order, 'تم جلب تفاصيل الطلب بنجاح');
    }

    public function history(array $params): void
    {
        $user    = AuthMiddleware::getUser();
        $history = $this->service->getStatusHistory((int)$params['id'], $user);
        successResponse($history, 'تم جلب سجل حالات الطلب');
    }

    public function updateStatus(array $params): void
    {
        $user = AuthMiddleware::getUser();
        $body = getRequestBody();
        if (empty($body['status'])) errorResponse('الحالة مطلوبة', 400);
        $order = $this->service->updateStatus((int)$params['id'], $body['status'], $user, $body['note'] ?? '');
        successResponse($order, 'تم تحديث حالة الطلب بنجاح');
    }

    public function adminIndex(array $params): void
    {
        ['page' => $page, 'per_page' => $per] = getPaginationParams();
        $filters = [
            'status' => $_GET['status'] ?? null,
            'from'   => $_GET['from']   ?? null,
            'to'     => $_GET['to']     ?? null,
            'search' => $_GET['search'] ?? null,
        ];
        $result = $this->service->adminList($page, $per, $filters);
        successResponse($result, 'تم جلب جميع الطلبات');
    }
}
