<?php
/**
 * IQRAA — Application Configuration
 */

declare(strict_types=1);

return [
    'name'    => $_ENV['APP_NAME']    ?? 'IQRAA Medical E-Commerce',
    'env'     => $_ENV['APP_ENV']     ?? 'production',
    'debug'   => ($_ENV['APP_DEBUG'] ?? 'false') === 'true',
    'url'     => $_ENV['APP_URL']     ?? 'http://localhost:8000',
    'version' => $_ENV['APP_VERSION'] ?? '1.0.0',

    'tax_rate'                => (float)($_ENV['TAX_RATE'] ?? 0.15),
    'loyalty_points_per_sar'  => (float)($_ENV['LOYALTY_POINTS_PER_SAR'] ?? 0.1),
    'loyalty_sar_per_point'   => (float)($_ENV['LOYALTY_SAR_PER_POINT']  ?? 0.1),
    'low_stock_threshold'     => (int)($_ENV['LOW_STOCK_THRESHOLD'] ?? 10),

    'storage_path' => BACKEND_ROOT . '/' . ($_ENV['STORAGE_PATH'] ?? 'storage'),
    'storage_url'  => $_ENV['STORAGE_URL'] ?? 'http://localhost:8000/storage',
    'max_upload_mb'=> (int)($_ENV['MAX_UPLOAD_SIZE_MB'] ?? 5),

    'log_level' => $_ENV['LOG_LEVEL'] ?? 'debug',
    'log_path'  => BACKEND_ROOT . '/' . ($_ENV['LOG_PATH'] ?? 'logs'),
];
