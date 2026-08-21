<?php
/**
 * IQRAA — Auth Controller
 */

declare(strict_types=1);

namespace App\Controllers;

use App\Services\AuthService;
use App\Middleware\AuthMiddleware;
use App\Validators\AuthValidator;

class AuthController
{
    private AuthService $authService;

    public function __construct()
    {
        $this->authService = new AuthService();
    }

    public function register(array $params): void
    {
        $body = getRequestBody();
        AuthValidator::validateRegister($body);

        $result = $this->authService->register($body);
        createdResponse($result, 'تم إنشاء الحساب بنجاح');
    }

    public function login(array $params): void
    {
        $body = getRequestBody();
        AuthValidator::validateLogin($body);

        $result = $this->authService->login(
            $body['email'] ?? '',
            $body['password'] ?? ''
        );
        successResponse($result, 'تم تسجيل الدخول بنجاح');
    }

    public function logout(array $params): void
    {
        $user  = AuthMiddleware::getUser();
        $body  = getRequestBody();
        $this->authService->logout((int)$user['id'], $body['refresh_token'] ?? null);
        successResponse(null, 'تم تسجيل الخروج بنجاح');
    }

    public function refresh(array $params): void
    {
        $body = getRequestBody();
        if (empty($body['refresh_token'])) {
            errorResponse('refresh_token مطلوب', 400);
        }
        $result = $this->authService->refresh($body['refresh_token']);
        successResponse($result, 'تم تحديث الجلسة بنجاح');
    }

    public function forgotPassword(array $params): void
    {
        $body = getRequestBody();
        if (empty($body['email'])) {
            errorResponse('البريد الإلكتروني مطلوب', 400);
        }
        $this->authService->forgotPassword($body['email']);
        successResponse(null, 'إذا كان البريد الإلكتروني مسجلاً، ستصلك تعليمات إعادة التعيين');
    }

    public function resetPassword(array $params): void
    {
        $body = getRequestBody();
        AuthValidator::validateResetPassword($body);
        $this->authService->resetPassword($body['token'], $body['password']);
        successResponse(null, 'تم تغيير كلمة المرور بنجاح');
    }

    public function changePassword(array $params): void
    {
        $user = AuthMiddleware::getUser();
        $body = getRequestBody();
        AuthValidator::validateChangePassword($body);
        $this->authService->changePassword((int)$user['id'], $body['current_password'], $body['new_password']);
        successResponse(null, 'تم تغيير كلمة المرور بنجاح');
    }

    public function me(array $params): void
    {
        $user      = AuthMiddleware::getUser();
        $freshUser = $this->authService->getUserById((int)$user['id']);
        successResponse($this->authService->formatUser($freshUser), 'تم جلب بيانات المستخدم بنجاح');
    }
}
