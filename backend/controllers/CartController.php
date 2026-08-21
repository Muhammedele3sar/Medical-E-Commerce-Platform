<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\CartService;
use App\Middleware\AuthMiddleware;

class CartController
{
    private CartService $service;

    public function __construct() { $this->service = new CartService(); }

    private function getCartId(): int
    {
        AuthMiddleware::optional([]);
        $user      = AuthMiddleware::getUser();
        $sessionId = $_COOKIE['iqraa_session'] ?? null;

        if (!$sessionId) {
            $sessionId = bin2hex(random_bytes(16));
            setcookie('iqraa_session', $sessionId, ['expires' => time() + 86400 * 30, 'path' => '/', 'samesite' => 'Lax', 'httponly' => true]);
        }

        $cart = $this->service->getOrCreate($user ? (int)$user['id'] : null, $sessionId);
        return (int)$cart['id'];
    }

    public function index(array $params): void
    {
        AuthMiddleware::optional($params);
        $user      = AuthMiddleware::getUser();
        $sessionId = $_COOKIE['iqraa_session'] ?? bin2hex(random_bytes(16));
        $cart      = $this->service->getOrCreate($user ? (int)$user['id'] : null, $sessionId);
        successResponse($cart, 'تم جلب السلة بنجاح');
    }

    public function addItem(array $params): void
    {
        $cartId = $this->getCartId();
        $body   = getRequestBody();

        if (empty($body['productId']) && empty($body['product_id'])) errorResponse('معرف المنتج مطلوب', 400);

        $productId = (int)($body['productId'] ?? $body['product_id']);
        $variantId = isset($body['variantId']) ? (int)$body['variantId'] : (isset($body['variant_id']) ? (int)$body['variant_id'] : null);
        $quantity  = max(1, (int)($body['quantity'] ?? 1));

        $cart = $this->service->addItem($cartId, $productId, $variantId, $quantity);
        createdResponse($cart, 'تم إضافة المنتج إلى السلة بنجاح');
    }

    public function updateItem(array $params): void
    {
        $cartId = $this->getCartId();
        $body   = getRequestBody();
        if (!isset($body['quantity']) || (int)$body['quantity'] < 1) errorResponse('الكمية يجب أن تكون 1 على الأقل', 400);
        $cart = $this->service->updateItem($cartId, (int)$params['id'], (int)$body['quantity']);
        successResponse($cart, 'تم تحديث الكمية بنجاح');
    }

    public function removeItem(array $params): void
    {
        $cartId = $this->getCartId();
        $cart   = $this->service->removeItem($cartId, (int)$params['id']);
        successResponse($cart, 'تم حذف العنصر من السلة بنجاح');
    }

    public function clear(array $params): void
    {
        $cartId = $this->getCartId();
        $this->service->clear($cartId);
        successResponse(null, 'تم تفريغ السلة بنجاح');
    }
}
