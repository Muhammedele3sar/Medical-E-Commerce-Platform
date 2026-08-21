<?php
/**
 * IQRAA — Input Sanitization Helper
 */

declare(strict_types=1);

if (!function_exists('sanitizeString')) {
    function sanitizeString(mixed $value, int $maxLength = 1000): string
    {
        if ($value === null) return '';
        return mb_substr(trim(strip_tags((string)$value)), 0, $maxLength);
    }
}

if (!function_exists('sanitizeInt')) {
    function sanitizeInt(mixed $value, int $default = 0): int
    {
        $filtered = filter_var($value, FILTER_VALIDATE_INT);
        return $filtered !== false ? (int)$filtered : $default;
    }
}

if (!function_exists('sanitizeFloat')) {
    function sanitizeFloat(mixed $value, float $default = 0.0): float
    {
        $filtered = filter_var($value, FILTER_VALIDATE_FLOAT);
        return $filtered !== false ? (float)$filtered : $default;
    }
}

if (!function_exists('sanitizeEmail')) {
    function sanitizeEmail(mixed $value): string
    {
        return strtolower(trim(filter_var((string)$value, FILTER_SANITIZE_EMAIL)));
    }
}

if (!function_exists('sanitizeBool')) {
    function sanitizeBool(mixed $value): bool
    {
        return filter_var($value, FILTER_VALIDATE_BOOLEAN);
    }
}

if (!function_exists('getRequestBody')) {
    /**
     * Parse and return the raw JSON request body as an associative array.
     * Returns empty array on parse failure.
     */
    function getRequestBody(): array
    {
        $raw = file_get_contents('php://input');
        if (empty($raw)) return [];

        try {
            $decoded = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
            return is_array($decoded) ? $decoded : [];
        } catch (\JsonException $e) {
            return [];
        }
    }
}

if (!function_exists('getJsonBody')) {
    /**
     * Alias for getRequestBody() — Parse and return raw JSON request body as an associative array.
     */
    function getJsonBody(): array
    {
        return getRequestBody();
    }
}

if (!function_exists('getClientIp')) {
    function getClientIp(): string
    {
        $headers = [
            'HTTP_X_FORWARDED_FOR',
            'HTTP_X_REAL_IP',
            'HTTP_CLIENT_IP',
            'REMOTE_ADDR',
        ];

        foreach ($headers as $header) {
            if (!empty($_SERVER[$header])) {
                $ip = trim(explode(',', $_SERVER[$header])[0]);
                if (filter_var($ip, FILTER_VALIDATE_IP)) {
                    return $ip;
                }
            }
        }

        return '0.0.0.0';
    }
}

if (!function_exists('generateUuid')) {
    function generateUuid(): string
    {
        return sprintf('%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
            mt_rand(0, 0xffff), mt_rand(0, 0xffff),
            mt_rand(0, 0xffff),
            mt_rand(0, 0x0fff) | 0x4000,
            mt_rand(0, 0x3fff) | 0x8000,
            mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0xffff)
        );
    }
}

if (!function_exists('slugify')) {
    function slugify(string $text): string
    {
        $text = mb_strtolower(trim($text));
        $text = preg_replace('/[\s\-]+/', '-', $text);
        $text = preg_replace('/[^a-z0-9\-\x{0600}-\x{06FF}]/u', '', $text);
        return trim($text, '-');
    }
}
