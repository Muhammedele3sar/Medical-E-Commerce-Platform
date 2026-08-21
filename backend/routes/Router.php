<?php
/**
 * IQRAA — Lightweight HTTP Router
 * Supports: GET, POST, PUT, PATCH, DELETE
 * Supports path parameters: /api/v1/products/{id}
 * Supports middleware groups
 */

declare(strict_types=1);

namespace App\Routes;

class Router
{
    private static array $routes = [];

    // ── Route registration ────────────────────────────────────────────────────

    public static function get(string $path, callable|array $handler, array $middleware = []): void
    {
        self::addRoute('GET', $path, $handler, $middleware);
    }

    public static function post(string $path, callable|array $handler, array $middleware = []): void
    {
        self::addRoute('POST', $path, $handler, $middleware);
    }

    public static function put(string $path, callable|array $handler, array $middleware = []): void
    {
        self::addRoute('PUT', $path, $handler, $middleware);
    }

    public static function patch(string $path, callable|array $handler, array $middleware = []): void
    {
        self::addRoute('PATCH', $path, $handler, $middleware);
    }

    public static function delete(string $path, callable|array $handler, array $middleware = []): void
    {
        self::addRoute('DELETE', $path, $handler, $middleware);
    }

    private static function addRoute(
        string $method,
        string $path,
        callable|array $handler,
        array $middleware
    ): void {
        self::$routes[] = [
            'method'     => strtoupper($method),
            'path'       => $path,
            'handler'    => $handler,
            'middleware' => $middleware,
        ];
    }

    // ── Dispatch ─────────────────────────────────────────────────────────────

    public static function dispatch(): void
    {
        $method     = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
        $requestUri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
        $requestUri = rtrim($requestUri, '/') ?: '/';

        foreach (self::$routes as $route) {
            if ($route['method'] !== $method) continue;

            $params = self::matchRoute($route['path'], $requestUri);
            if ($params === null) continue;

            // Execute middleware chain
            foreach ($route['middleware'] as $mw) {
                if (is_string($mw)) {
                    call_user_func([$mw, 'handle'], $params);
                } elseif (is_callable($mw)) {
                    call_user_func($mw, $params);
                }
            }

            // Execute handler
            $handler = $route['handler'];
            if (is_array($handler) && count($handler) === 2) {
                [$class, $action] = $handler;
                $instance = new $class();
                $instance->$action($params);
                return;
            }

            if (is_callable($handler)) {
                call_user_func($handler, $params);
                return;
            }

            return;
        }

        // No route matched
        notFoundResponse('المسار المطلوب غير موجود: ' . $requestUri);
    }

    // ── Path matching ─────────────────────────────────────────────────────────

    /**
     * Match a route path pattern against the request URI.
     * Returns an array of captured parameters, or null on no match.
     *
     * Example: /api/v1/products/{id} matches /api/v1/products/42 → ['id' => '42']
     */
    private static function matchRoute(string $routePath, string $requestPath): ?array
    {
        // Normalize
        $routePath   = rtrim($routePath, '/') ?: '/';
        $requestPath = rtrim($requestPath, '/') ?: '/';

        if ($routePath === $requestPath) {
            return [];
        }

        // Convert route pattern to regex
        $pattern = preg_replace('/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/', '(?P<$1>[^/]+)', $routePath);
        $pattern = '#^' . $pattern . '$#u';

        if (!preg_match($pattern, $requestPath, $matches)) {
            return null;
        }

        // Extract named captures only
        $params = array_filter($matches, fn($k) => is_string($k), ARRAY_FILTER_USE_KEY);

        return $params;
    }
}
