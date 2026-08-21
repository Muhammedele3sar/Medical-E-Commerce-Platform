<?php
/**
 * IQRAA — Role/Permission Middleware
 * Enforces RBAC on protected routes.
 */

declare(strict_types=1);

namespace App\Middleware;

class RoleMiddleware
{
    /**
     * Require user to have a specific permission slug.
     * Super admins bypass all permission checks.
     */
    public static function requirePermission(array $params, string $permission): void
    {
        $user = AuthMiddleware::getUser();

        if (!$user) {
            unauthorizedResponse('يجب تسجيل الدخول أولاً');
        }

        // Super admin has all permissions
        if ($user['role_slug'] === 'super_admin') return;

        if (!in_array($permission, $user['permissions'] ?? [], true)) {
            forbiddenResponse("ليس لديك صلاحية: {$permission}");
        }
    }

    /**
     * Require user to have one of the specified role slugs.
     */
    public static function requireRole(array $params, array $roles): void
    {
        $user = AuthMiddleware::getUser();

        if (!$user) {
            unauthorizedResponse('يجب تسجيل الدخول أولاً');
        }

        if (!in_array($user['role_slug'], $roles, true)) {
            forbiddenResponse('ليس لديك صلاحية الوصول إلى هذا المورد');
        }
    }

    /**
     * Require authenticated user belongs to the specified organization.
     * Used to prevent cross-org IDOR attacks.
     */
    public static function requireOrgAccess(array $params, int $organizationId): void
    {
        $user = AuthMiddleware::getUser();

        if (!$user) {
            unauthorizedResponse('يجب تسجيل الدخول أولاً');
        }

        // Admins can access all orgs
        if (in_array($user['role_slug'], ['admin', 'super_admin'], true)) return;

        $userOrgId = (int)($user['organization_id'] ?? 0);
        if ($userOrgId !== $organizationId) {
            forbiddenResponse('لا يمكنك الوصول إلى بيانات مؤسسة أخرى');
        }
    }
}
