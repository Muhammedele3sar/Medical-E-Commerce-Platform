<?php
/**
 * IQRAA — Auth Service
 * Handles registration, login, JWT tokens, password reset.
 */

declare(strict_types=1);

namespace App\Services;

use App\Config\Database;
use App\Exceptions\AuthException;
use App\Exceptions\ValidationException;
use App\Exceptions\ConflictException;
use Firebase\JWT\JWT;

class AuthService
{
    private \PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    // ── Register ─────────────────────────────────────────────────────────────

    public function register(array $data): array
    {
        // Check email uniqueness
        $stmt = $this->db->prepare('SELECT id FROM users WHERE email = ?');
        $stmt->execute([sanitizeEmail($data['email'])]);
        if ($stmt->fetch()) {
            throw new ConflictException('البريد الإلكتروني مسجل مسبقاً');
        }

        $roleId = $this->getRoleIdBySlug('customer');

        $userId = $this->createUser([
            'name'     => sanitizeString($data['name'], 200),
            'email'    => sanitizeEmail($data['email']),
            'phone'    => sanitizeString($data['phone'] ?? '', 30),
            'password' => $data['password'],
            'role_id'  => $roleId,
        ]);

        // Create loyalty account
        $this->db->prepare('INSERT INTO loyalty_accounts (user_id) VALUES (?)')->execute([$userId]);

        $user = $this->getUserById($userId);

        // Audit log
        AuditLogService::log('user.registered', 'users', (string)$userId, null, ['email' => $user['email']]);

        return $this->buildAuthResponse($user);
    }

    // ── Login ─────────────────────────────────────────────────────────────────

    public function login(string $email, string $password): array
    {
        $email = sanitizeEmail($email);

        $stmt = $this->db->prepare(
            'SELECT u.*, r.slug AS role_slug 
             FROM users u 
             JOIN roles r ON r.id = u.role_id 
             WHERE u.email = ?'
        );
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            throw new AuthException('البريد الإلكتروني أو كلمة المرور غير صحيحة');
        }

        if ($user['status'] !== 'active') {
            throw new AuthException('الحساب معطل. يرجى التواصل مع الدعم الفني');
        }

        // Update last login
        $this->db->prepare('UPDATE users SET last_login_at = NOW() WHERE id = ?')->execute([$user['id']]);

        AuditLogService::log('user.login', 'users', (string)$user['id'], null, ['email' => $email]);

        return $this->buildAuthResponse($user);
    }

    // ── Logout ────────────────────────────────────────────────────────────────

    public function logout(int $userId, ?string $refreshToken): void
    {
        if ($refreshToken) {
            $hash = hash('sha256', $refreshToken);
            $this->db->prepare('DELETE FROM refresh_tokens WHERE token_hash = ? AND user_id = ?')
                ->execute([$hash, $userId]);
        }

        AuditLogService::log('user.logout', 'users', (string)$userId);
    }

    // ── Refresh Token ─────────────────────────────────────────────────────────

    public function refresh(string $refreshToken): array
    {
        $hash = hash('sha256', $refreshToken);
        $stmt = $this->db->prepare(
            'SELECT rt.*, u.*, r.slug AS role_slug 
             FROM refresh_tokens rt
             JOIN users u ON u.id = rt.user_id
             JOIN roles r ON r.id = u.role_id
             WHERE rt.token_hash = ? AND rt.expires_at > NOW() AND u.status = "active"'
        );
        $stmt->execute([$hash]);
        $row = $stmt->fetch();

        if (!$row) {
            throw new AuthException('رمز التحديث غير صالح أو منتهي الصلاحية');
        }

        // Delete old refresh token (rotation)
        $this->db->prepare('DELETE FROM refresh_tokens WHERE token_hash = ?')->execute([$hash]);

        $user = $this->getUserById((int)$row['user_id']);
        return $this->buildAuthResponse($user);
    }

    // ── Forgot Password ───────────────────────────────────────────────────────

    public function forgotPassword(string $email): void
    {
        $email = sanitizeEmail($email);
        $stmt  = $this->db->prepare('SELECT id FROM users WHERE email = ? AND status = "active"');
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user) {
            // Return success anyway (don't reveal if email exists)
            return;
        }

        $token   = bin2hex(random_bytes(32));
        $expires = date('Y-m-d H:i:s', strtotime('+1 hour'));

        $this->db->prepare(
            'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?'
        )->execute([$token, $expires, $user['id']]);

        // TODO: In production, send email with reset link
        // NotificationService::sendPasswordReset($email, $token);

        AuditLogService::log('user.forgot_password', 'users', (string)$user['id'], null, ['email' => $email]);
    }

    // ── Reset Password ────────────────────────────────────────────────────────

    public function resetPassword(string $token, string $password): void
    {
        $stmt = $this->db->prepare(
            'SELECT id FROM users WHERE reset_token = ? AND reset_token_expires > NOW()'
        );
        $stmt->execute([$token]);
        $user = $stmt->fetch();

        if (!$user) {
            throw new AuthException('رمز إعادة التعيين غير صالح أو منتهي الصلاحية');
        }

        $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
        $this->db->prepare(
            'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?'
        )->execute([$hash, $user['id']]);

        // Invalidate all refresh tokens
        $this->db->prepare('DELETE FROM refresh_tokens WHERE user_id = ?')->execute([$user['id']]);

        AuditLogService::log('user.password_reset', 'users', (string)$user['id']);
    }

    // ── Change Password ───────────────────────────────────────────────────────

    public function changePassword(int $userId, string $currentPassword, string $newPassword): void
    {
        $stmt = $this->db->prepare('SELECT password_hash FROM users WHERE id = ?');
        $stmt->execute([$userId]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($currentPassword, $user['password_hash'])) {
            throw new AuthException('كلمة المرور الحالية غير صحيحة');
        }

        $hash = password_hash($newPassword, PASSWORD_BCRYPT, ['cost' => 12]);
        $this->db->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([$hash, $userId]);

        // Invalidate all other sessions
        $this->db->prepare('DELETE FROM refresh_tokens WHERE user_id = ?')->execute([$userId]);

        AuditLogService::log('user.password_changed', 'users', (string)$userId);
    }

    // ── Internal Helpers ──────────────────────────────────────────────────────

    private function createUser(array $data): int
    {
        $hash = password_hash($data['password'], PASSWORD_BCRYPT, ['cost' => 12]);

        $stmt = $this->db->prepare(
            'INSERT INTO users (name, email, phone, password_hash, role_id, is_verified, status)
             VALUES (?, ?, ?, ?, ?, 1, "active")'
        );
        $stmt->execute([
            $data['name'],
            $data['email'],
            $data['phone'] ?: null,
            $hash,
            $data['role_id'],
        ]);

        return (int)$this->db->lastInsertId();
    }

    public function getUserById(int $id): array
    {
        $stmt = $this->db->prepare(
            'SELECT u.*, r.slug AS role_slug, r.name AS role_name
             FROM users u
             JOIN roles r ON r.id = u.role_id
             WHERE u.id = ?'
        );
        $stmt->execute([$id]);
        $user = $stmt->fetch();

        if (!$user) throw new AuthException('المستخدم غير موجود');

        // Load permissions
        $permStmt = $this->db->prepare(
            'SELECT p.slug FROM permissions p
             JOIN role_permissions rp ON rp.permission_id = p.id
             WHERE rp.role_id = ?'
        );
        $permStmt->execute([$user['role_id']]);
        $user['permissions'] = $permStmt->fetchAll(\PDO::FETCH_COLUMN);

        // Load organization membership
        $orgStmt = $this->db->prepare(
            'SELECT ou.organization_id, ou.org_role, o.name AS organization_name
             FROM organization_users ou
             JOIN organizations o ON o.id = ou.organization_id
             WHERE ou.user_id = ? AND ou.status = "active" LIMIT 1'
        );
        $orgStmt->execute([$id]);
        $org = $orgStmt->fetch();
        if ($org) {
            $user['organization_id']   = $org['organization_id'];
            $user['organization_name'] = $org['organization_name'];
            $user['organization_role'] = $org['org_role'];
        }

        // Load loyalty points
        $loyalStmt = $this->db->prepare('SELECT points FROM loyalty_accounts WHERE user_id = ?');
        $loyalStmt->execute([$id]);
        $loyal = $loyalStmt->fetch();
        $user['loyalty_points'] = $loyal ? (int)$loyal['points'] : 0;

        return $user;
    }

    private function buildAuthResponse(array $user): array
    {
        $config      = require BACKEND_ROOT . '/config/jwt.php';
        $now         = time();
        $accessToken = JWT::encode([
            'sub'   => $user['id'],
            'email' => $user['email'],
            'role'  => $user['role_slug'],
            'iat'   => $now,
            'exp'   => $now + $config['access_ttl'],
            'iss'   => $config['issuer'],
        ], $config['secret'], $config['algorithm']);

        // Generate refresh token (random bytes, store hash)
        $refreshToken     = bin2hex(random_bytes(40));
        $refreshTokenHash = hash('sha256', $refreshToken);
        $refreshExpires   = date('Y-m-d H:i:s', $now + $config['refresh_ttl']);

        $this->db->prepare(
            'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)'
        )->execute([$user['id'], $refreshTokenHash, $refreshExpires]);

        return [
            'token'         => $accessToken,
            'refresh_token' => $refreshToken,
            'expires_in'    => $config['access_ttl'],
            'user'          => $this->formatUser($user),
        ];
    }

    public function formatUser(array $user): array
    {
        return [
            'id'               => (string)$user['id'],
            'name'             => $user['name'],
            'email'            => $user['email'],
            'phone'            => $user['phone'],
            'role'             => $user['role_slug'],
            'avatar'           => $user['avatar_url'],
            'isVerified'       => (bool)$user['is_verified'],
            'organizationId'   => isset($user['organization_id']) ? (string)$user['organization_id'] : null,
            'organizationName' => $user['organization_name'] ?? null,
            'organizationRole' => $user['organization_role'] ?? null,
            'permissions'      => $user['permissions'] ?? [],
            'loyaltyPoints'    => (int)($user['loyalty_points'] ?? 0),
            'createdAt'        => $user['created_at'],
        ];
    }

    private function getRoleIdBySlug(string $slug): int
    {
        $stmt = $this->db->prepare('SELECT id FROM roles WHERE slug = ?');
        $stmt->execute([$slug]);
        $role = $stmt->fetch();
        if (!$role) throw new \RuntimeException("Role not found: {$slug}");
        return (int)$role['id'];
    }
}
