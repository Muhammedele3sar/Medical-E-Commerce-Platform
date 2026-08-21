<?php
/**
 * IQRAA — Centralized Exception Handler
 * Never leaks stack traces or internal paths to the client.
 */

declare(strict_types=1);

namespace App\Exceptions;

class Handler
{
    public static function register(bool $debug = false): void
    {
        set_exception_handler(function (\Throwable $e) use ($debug) {
            self::handleException($e, $debug);
        });

        set_error_handler(function (int $severity, string $message, string $file, int $line) {
            if (error_reporting() & $severity) {
                throw new \ErrorException($message, 0, $severity, $file, $line);
            }
            return false;
        });

        register_shutdown_function(function () use ($debug) {
            $error = error_get_last();
            if ($error && in_array($error['type'], [E_ERROR, E_CORE_ERROR, E_COMPILE_ERROR, E_PARSE])) {
                self::log('FATAL', $error['message'], $error['file'], $error['line']);
                if (!headers_sent()) {
                    http_response_code(500);
                    header('Content-Type: application/json; charset=UTF-8');
                    echo json_encode([
                        'success' => false,
                        'message' => 'خطأ حرج في الخادم',
                        'data'    => null,
                        'errors'  => null,
                    ], JSON_UNESCAPED_UNICODE);
                }
            }
        });
    }

    private static function handleException(\Throwable $e, bool $debug): void
    {
        // Always log the full details
        self::log(get_class($e), $e->getMessage(), $e->getFile(), $e->getLine(), $e->getTraceAsString());

        if (!headers_sent()) {
            http_response_code(self::getStatusCode($e));
            header('Content-Type: application/json; charset=UTF-8');
        }

        $response = [
            'success' => false,
            'message' => self::getSafeMessage($e),
            'data'    => null,
            'errors'  => self::getErrors($e),
        ];

        // Only expose technical details in development
        if ($debug) {
            $response['_debug'] = [
                'class'   => get_class($e),
                'message' => $e->getMessage(),
                'file'    => $e->getFile(),
                'line'    => $e->getLine(),
            ];
        }

        echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit(1);
    }

    private static function getStatusCode(\Throwable $e): int
    {
        return match (true) {
            $e instanceof ValidationException  => 422,
            $e instanceof AuthException        => 401,
            $e instanceof ForbiddenException   => 403,
            $e instanceof NotFoundException    => 404,
            $e instanceof ConflictException    => 409,
            default                            => 500,
        };
    }

    private static function getSafeMessage(\Throwable $e): string
    {
        return match (true) {
            $e instanceof ValidationException => $e->getMessage(),
            $e instanceof AuthException       => $e->getMessage(),
            $e instanceof ForbiddenException  => $e->getMessage(),
            $e instanceof NotFoundException   => $e->getMessage(),
            $e instanceof ConflictException   => $e->getMessage(),
            default                           => 'حدث خطأ داخلي في الخادم. يرجى المحاولة لاحقاً.',
        };
    }

    private static function getErrors(\Throwable $e): mixed
    {
        if ($e instanceof ValidationException) {
            return $e->getErrors();
        }
        return null;
    }

    private static function log(
        string $type,
        string $message,
        string $file = '',
        int    $line = 0,
        string $trace = ''
    ): void {
        $logDir  = BACKEND_ROOT . '/logs';
        $logFile = $logDir . '/app-' . date('Y-m-d') . '.log';

        $entry = sprintf(
            "[%s] [%s] %s in %s:%d\nIP: %s | URL: %s %s\n%s\n---\n",
            date('Y-m-d H:i:s'),
            $type,
            $message,
            $file,
            $line,
            getClientIp(),
            $_SERVER['REQUEST_METHOD'] ?? 'CLI',
            $_SERVER['REQUEST_URI'] ?? '',
            $trace ? "Trace:\n" . $trace : ''
        );

        @file_put_contents($logFile, $entry, FILE_APPEND | LOCK_EX);
    }
}
