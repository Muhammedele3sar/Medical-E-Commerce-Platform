<?php
/**
 * IQRAA — CORS Middleware
 * Sets correct CORS headers based on configured allowed origins.
 */

declare(strict_types=1);

namespace App\Middleware;

class CorsMiddleware
{
    public static function handle(array $params = []): void
    {
        $config         = require BACKEND_ROOT . '/config/cors.php';
        $allowedOrigins = $config['allowed_origins'];
        $origin         = $_SERVER['HTTP_ORIGIN'] ?? '';

        if (in_array($origin, $allowedOrigins, true)) {
            header('Access-Control-Allow-Origin: ' . $origin);
        } elseif (!empty($origin) && ($_ENV['APP_ENV'] ?? 'production') === 'development') {
            // In development, be more permissive for local origins
            header('Access-Control-Allow-Origin: ' . $origin);
        }

        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Methods: ' . implode(', ', $config['allowed_methods']));
        header('Access-Control-Allow-Headers: ' . implode(', ', $config['allowed_headers']));
        header('Access-Control-Expose-Headers: ' . implode(', ', $config['exposed_headers']));
        header('Access-Control-Max-Age: ' . $config['max_age']);
        header('Vary: Origin');
    }
}
