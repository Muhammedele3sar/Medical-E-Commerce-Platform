<?php
/**
 * IQRAA — Auth Middleware
 * Verifies JWT Bearer token and injects the authenticated user into $GLOBALS['auth_user'].
 */

declare(strict_types=1);

namespace App\Middleware;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Firebase\JWT\ExpiredException;
use Firebase\JWT\SignatureInvalidException;
use App\Config\Database;

class AuthMiddleware
{
    public static function handle(array $params = [], bool $required = true): void
    {
        $token = self::extractToken();

        if ($token === null) {
            if ($required) {
                unauthorizedResponse('يجب تسجيل الدخول للوصول إلى هذا المورد');
            }
            return;
        }

        try {
            $config  = require BACKEND_ROOT . '/config/jwt.php';
            $decoded = JWT::decode($token, new Key($config['secret'], $config['algorithm']));

            $payload = (array)$decoded;

            // Load fresh user from DB (ensures suspended/deleted users are rejected)
            $db   = Database::getInstance();
            $stmt = $db->prepare(
                'SELECT u.*, r.slug AS role_slug 
                 FROM users u 
                 JOIN roles r ON r.id = u.role_id 
                 WHERE u.id = ? AND u.status = "active"'
            );
            $stmt->execute([$payload['sub']]);
            $user = $stmt->fetch();

            if (!$user) {
                unauthorizedResponse('الحساب غير موجود أو معطل');
            }

            // Load permissions
            $permStmt = $db->prepare(
                'SELECT p.slug FROM permissions p
                 JOIN role_permissions rp ON rp.permission_id = p.id
                 WHERE rp.role_id = ?'
            );
            $permStmt->execute([$user['role_id']]);
            $permissions = $permStmt->fetchAll(\PDO::FETCH_COLUMN);

            $user['permissions'] = $permissions;

            // Load organization membership if applicable
            $orgStmt = $db->prepare(
                'SELECT ou.organization_id, ou.org_role, o.name AS organization_name
                 FROM organization_users ou
                 JOIN organizations o ON o.id = ou.organization_id
                 WHERE ou.user_id = ? AND ou.status = "active"
                 LIMIT 1'
            );
            $orgStmt->execute([$user['id']]);
            $orgMembership = $orgStmt->fetch();
            if ($orgMembership) {
                $user['organization_id']   = $orgMembership['organization_id'];
                $user['organization_name'] = $orgMembership['organization_name'];
                $user['organization_role'] = $orgMembership['org_role'];
            }

            $GLOBALS['auth_user'] = $user;

        } catch (ExpiredException $e) {
            unauthorizedResponse('انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجدداً');
        } catch (SignatureInvalidException $e) {
            unauthorizedResponse('رمز التحقق غير صالح');
        } catch (\Exception $e) {
            unauthorizedResponse('فشل التحقق من الهوية');
        }
    }

    public static function optional(array $params = []): void
    {
        self::handle($params, false);
    }

    private static function extractToken(): ?string
    {
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';

        if (str_starts_with($header, 'Bearer ')) {
            return substr($header, 7);
        }

        return null;
    }

    public static function getUser(): ?array
    {
        return $GLOBALS['auth_user'] ?? null;
    }

    public static function getUserId(): ?int
    {
        $user = self::getUser();
        return $user ? (int)$user['id'] : null;
    }

    public static function hasPermission(string $permission): bool
    {
        $user = self::getUser();
        if (!$user) return false;
        if ($user['role_slug'] === 'super_admin') return true;
        return in_array($permission, $user['permissions'] ?? [], true);
    }
}
