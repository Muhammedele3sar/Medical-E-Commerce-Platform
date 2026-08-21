<?php
/**
 * IQRAA — Standard JSON Response Helper
 * Produces the envelope: { success, message, data, errors }
 * Matches the frontend ApiResponse<T> TypeScript type exactly.
 */

declare(strict_types=1);

if (!function_exists('jsonResponse')) {
    function jsonResponse(
        mixed  $data    = null,
        string $message = 'OK',
        bool   $success = true,
        int    $status  = 200,
        mixed  $errors  = null
    ): never {
        http_response_code($status);
        header('Content-Type: application/json; charset=UTF-8');
        header('X-Request-ID: ' . (isset($_SERVER['HTTP_X_REQUEST_ID']) ? $_SERVER['HTTP_X_REQUEST_ID'] : bin2hex(random_bytes(8))));

        echo json_encode([
            'success' => $success,
            'message' => $message,
            'data'    => $data,
            'errors'  => $errors,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);

        exit(0);
    }
}

if (!function_exists('successResponse')) {
    function successResponse(mixed $data = null, string $message = 'تمت العملية بنجاح', int $status = 200): never
    {
        jsonResponse($data, $message, true, $status, null);
    }
}

if (!function_exists('createdResponse')) {
    function createdResponse(mixed $data = null, string $message = 'تم الإنشاء بنجاح'): never
    {
        jsonResponse($data, $message, true, 201, null);
    }
}

if (!function_exists('errorResponse')) {
    function errorResponse(
        string $message = 'حدث خطأ',
        int    $status  = 400,
        mixed  $errors  = null
    ): never {
        jsonResponse(null, $message, false, $status, $errors);
    }
}

if (!function_exists('notFoundResponse')) {
    function notFoundResponse(string $message = 'العنصر المطلوب غير موجود'): never
    {
        jsonResponse(null, $message, false, 404, null);
    }
}

if (!function_exists('unauthorizedResponse')) {
    function unauthorizedResponse(string $message = 'غير مصرح لك بالوصول'): never
    {
        jsonResponse(null, $message, false, 401, null);
    }
}

if (!function_exists('forbiddenResponse')) {
    function forbiddenResponse(string $message = 'ليس لديك صلاحية لتنفيذ هذا الإجراء'): never
    {
        jsonResponse(null, $message, false, 403, null);
    }
}

if (!function_exists('validationErrorResponse')) {
    function validationErrorResponse(array $errors, string $message = 'فشل التحقق من البيانات المدخلة'): never
    {
        jsonResponse(null, $message, false, 422, $errors);
    }
}

if (!function_exists('serverErrorResponse')) {
    function serverErrorResponse(string $message = 'خطأ داخلي في الخادم'): never
    {
        jsonResponse(null, $message, false, 500, null);
    }
}
