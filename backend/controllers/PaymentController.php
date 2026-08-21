<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\PaymentService;

class PaymentController
{
    private PaymentService $service;

    public function __construct()
    {
        $this->service = new PaymentService();
    }

    public function store(array $params): void
    {
        $body = getRequestBody();
        if (empty($body['order_id']) && empty($body['orderId'])) {
            errorResponse('معرف الطلب مطلوب', 422);
        }

        $orderId = (int)($body['order_id'] ?? $body['orderId']);
        $method  = sanitizeString($body['payment_method'] ?? $body['paymentMethod'] ?? 'cod', 30);

        $result = $this->service->createPayment($orderId, $method, $body);
        createdResponse($result, 'تمت معالجة الدفع بنجاح');
    }

    public function show(array $params): void
    {
        $result = $this->service->getById((int)$params['id']);
        successResponse($result, 'تم جلب تفاصيل الدفع');
    }
}
