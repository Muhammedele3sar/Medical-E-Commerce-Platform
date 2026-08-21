<?php
/**
 * IQRAA — JWT Configuration
 */

declare(strict_types=1);

return [
    'secret'      => $_ENV['JWT_SECRET']      ?? 'INSECURE_DEFAULT_CHANGE_ME',
    'algorithm'   => 'HS256',
    'access_ttl'  => (int)($_ENV['JWT_ACCESS_TTL']  ?? 900),       // 15 minutes
    'refresh_ttl' => (int)($_ENV['JWT_REFRESH_TTL'] ?? 2592000),   // 30 days
    'issuer'      => $_ENV['APP_URL'] ?? 'http://localhost:8000',
];
