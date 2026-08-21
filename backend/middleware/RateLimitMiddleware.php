<?php
/**
 * IQRAA — Rate Limit Middleware
 * File-based IP rate limiting (Redis-ready interface).
 * Protects auth, order, coupon, and payment endpoints.
 */

declare(strict_types=1);

namespace App\Middleware;

class RateLimitMiddleware
{
    private static array $limits = [
        'login'    => ['max' => 5,  'window' => 900],   // 5 per 15min
        'register' => ['max' => 10, 'window' => 3600],  // 10 per hour
        'forgot'   => ['max' => 5,  'window' => 900],   // 5 per 15min
        'order'    => ['max' => 20, 'window' => 3600],  // 20 per hour
        'coupon'   => ['max' => 30, 'window' => 3600],  // 30 per hour
        'payment'  => ['max' => 10, 'window' => 3600],  // 10 per hour
    ];

    public static function handle(array $params, string $type = 'default'): void
    {
        // Override with env values if set
        $max    = (int)($_ENV['RATE_LIMIT_' . strtoupper($type) . '_MAX']    ?? self::$limits[$type]['max']    ?? 60);
        $window = (int)($_ENV['RATE_LIMIT_' . strtoupper($type) . '_WINDOW'] ?? self::$limits[$type]['window'] ?? 60);

        $ip      = getClientIp();
        $key     = md5($type . '_' . $ip);
        $storage = defined('RATE_LIMIT_STORAGE') ? RATE_LIMIT_STORAGE : (BACKEND_ROOT . '/storage/rate_limits');
        $file    = $storage . '/' . $key . '.json';

        $now  = time();
        $data = ['count' => 0, 'reset' => $now + $window];

        if (file_exists($file)) {
            $raw = file_get_contents($file);
            if ($raw !== false) {
                $stored = json_decode($raw, true);
                if ($stored && $stored['reset'] > $now) {
                    $data = $stored;
                }
            }
        }

        $data['count']++;

        // Persist
        @file_put_contents($file, json_encode($data), LOCK_EX);

        // Set rate limit headers
        header('X-RateLimit-Limit: ' . $max);
        header('X-RateLimit-Remaining: ' . max(0, $max - $data['count']));
        header('X-RateLimit-Reset: ' . $data['reset']);

        if ($data['count'] > $max) {
            $retryAfter = $data['reset'] - $now;
            header('Retry-After: ' . $retryAfter);
            errorResponse(
                'لقد تجاوزت الحد المسموح به من الطلبات. يرجى المحاولة بعد ' . ceil($retryAfter / 60) . ' دقيقة.',
                429
            );
        }
    }
}
