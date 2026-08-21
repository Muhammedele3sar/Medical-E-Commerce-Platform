<?php
/**
 * IQRAA Backend — Public Entry Point
 * All requests are routed here via .htaccess
 */

declare(strict_types=1);

// Deny direct access to non-public files
define('IQRAA_API', true);

// Bootstrap the application
require_once dirname(__DIR__) . '/bootstrap.php';

// ── CORS Headers ─────────────────────────────────────────────────────────────
App\Middleware\CorsMiddleware::handle();

// Handle preflight OPTIONS requests immediately
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit(0);
}

// ── Rate Limit Storage ────────────────────────────────────────────────────────
define('RATE_LIMIT_STORAGE', BACKEND_ROOT . '/storage/rate_limits');

// ── Router ───────────────────────────────────────────────────────────────────
require_once BACKEND_ROOT . '/routes/Router.php';
require_once BACKEND_ROOT . '/routes/api.php';

App\Routes\Router::dispatch();
