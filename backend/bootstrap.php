<?php
/**
 * IQRAA Medical E-Commerce Platform
 * Application Bootstrap — Loads autoloader, env, config, and registers error handlers
 */

declare(strict_types=1);

define('BACKEND_ROOT', __DIR__);
define('START_TIME', microtime(true));

// ── Autoloader ──────────────────────────────────────────────────────────────
$autoloadPath = BACKEND_ROOT . '/vendor/autoload.php';
if (!file_exists($autoloadPath)) {
    http_response_code(503);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'Server not configured. Run: composer install',
        'data'    => null,
        'errors'  => null,
    ]);
    exit(1);
}

require_once $autoloadPath;

// ── Environment Variables ────────────────────────────────────────────────────
$dotenv = Dotenv\Dotenv::createImmutable(BACKEND_ROOT);
try {
    $dotenv->load();
    $dotenv->required([
        'APP_ENV', 'DB_HOST', 'DB_NAME', 'DB_USER', 'JWT_SECRET', 'FRONTEND_URL',
    ]);
} catch (\Dotenv\Exception\InvalidPathException $e) {
    http_response_code(503);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => '.env file not found. Copy .env.example to .env and configure.',
        'data'    => null,
        'errors'  => null,
    ]);
    exit(1);
} catch (\Dotenv\Exception\ValidationException $e) {
    http_response_code(503);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'Missing required environment variables. Check .env configuration.',
        'data'    => null,
        'errors'  => null,
    ]);
    exit(1);
}

// ── Error Reporting ──────────────────────────────────────────────────────────
$isDebug = ($_ENV['APP_DEBUG'] ?? 'false') === 'true';

error_reporting(E_ALL);
ini_set('display_errors', '0');      // Never display to browser
ini_set('log_errors', '1');
ini_set('error_log', BACKEND_ROOT . '/logs/php_errors.log');

// ── Storage Directories ──────────────────────────────────────────────────────
$dirs = [
    BACKEND_ROOT . '/logs',
    BACKEND_ROOT . '/storage/images/products',
    BACKEND_ROOT . '/storage/images/categories',
    BACKEND_ROOT . '/storage/invoices',
    BACKEND_ROOT . '/storage/rate_limits',
    BACKEND_ROOT . '/storage/tokens',
];

foreach ($dirs as $dir) {
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
}

// ── Load Config ──────────────────────────────────────────────────────────────
require_once BACKEND_ROOT . '/config/app.php';
require_once BACKEND_ROOT . '/config/database.php';
require_once BACKEND_ROOT . '/config/cors.php';
require_once BACKEND_ROOT . '/config/jwt.php';

// ── Load Helpers ─────────────────────────────────────────────────────────────
require_once BACKEND_ROOT . '/helpers/Response.php';
require_once BACKEND_ROOT . '/helpers/Pagination.php';
require_once BACKEND_ROOT . '/helpers/Sanitizer.php';
require_once BACKEND_ROOT . '/helpers/FileUpload.php';

// ── Exception Handler ────────────────────────────────────────────────────────
require_once BACKEND_ROOT . '/exceptions/Handler.php';
App\Exceptions\Handler::register($isDebug);

