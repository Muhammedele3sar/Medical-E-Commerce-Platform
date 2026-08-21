<?php
/**
 * IQRAA — CORS Configuration
 */

declare(strict_types=1);

return [
    'allowed_origins'  => array_filter(array_map(
        'trim',
        explode(',', $_ENV['FRONTEND_URL'] ?? 'http://localhost:5173')
    )),
    'allowed_methods'  => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    'allowed_headers'  => [
        'Content-Type', 'Authorization', 'Accept', 'X-Requested-With',
        'X-Idempotency-Key', 'X-Client-Version',
    ],
    'exposed_headers'  => ['X-Request-ID', 'X-RateLimit-Remaining', 'X-RateLimit-Reset'],
    'max_age'          => 86400,
    'allow_credentials'=> true,
];
