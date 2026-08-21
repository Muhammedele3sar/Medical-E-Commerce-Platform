<?php
/**
 * IQRAA — API Routes
 * All routes for /api/v1/*
 */

declare(strict_types=1);

use App\Routes\Router;
use App\Middleware\AuthMiddleware;
use App\Middleware\RoleMiddleware;
use App\Middleware\RateLimitMiddleware;

use App\Controllers\AuthController;
use App\Controllers\CustomerController;
use App\Controllers\RoleController;
use App\Controllers\CategoryController;
use App\Controllers\ProductController;
use App\Controllers\ProductImageController;
use App\Controllers\InventoryController;
use App\Controllers\CartController;
use App\Controllers\OrderController;
use App\Controllers\PaymentController;
use App\Controllers\InvoiceController;
use App\Controllers\ShippingController;
use App\Controllers\CouponController;
use App\Controllers\LoyaltyController;
use App\Controllers\AddressController;
use App\Controllers\NotificationController;
use App\Controllers\OrganizationController;
use App\Controllers\AdminDashboardController;
use App\Controllers\AdminReportController;
use App\Controllers\SettingsController;
use App\Controllers\AuditLogController;
use App\Controllers\StorefrontController;
use App\Controllers\WhatsAppController;
use App\Controllers\AdminPaymentController;
use App\Controllers\AdminUserController;
use App\Controllers\MediaController;
use App\Controllers\SecurityController;

// ── Health Check ──────────────────────────────────────────────────────────────
Router::get('/api/v1/health', function () {
    successResponse([
        'status'  => 'ok',
        'version' => $_ENV['APP_VERSION'] ?? '1.0.0',
        'time'    => date('c'),
    ], 'IQRAA API is running');
});

// ── AUTH ──────────────────────────────────────────────────────────────────────
Router::post('/api/v1/auth/register',
    [AuthController::class, 'register'],
    [fn() => RateLimitMiddleware::handle([], 'register')]
);
Router::post('/api/v1/auth/login',
    [AuthController::class, 'login'],
    [fn() => RateLimitMiddleware::handle([], 'login')]
);
Router::post('/api/v1/auth/logout',
    [AuthController::class, 'logout'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::post('/api/v1/auth/refresh',
    [AuthController::class, 'refresh']
);
Router::post('/api/v1/auth/forgot-password',
    [AuthController::class, 'forgotPassword'],
    [fn() => RateLimitMiddleware::handle([], 'forgot')]
);
Router::post('/api/v1/auth/reset-password',
    [AuthController::class, 'resetPassword']
);
Router::post('/api/v1/auth/change-password',
    [AuthController::class, 'changePassword'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::get('/api/v1/auth/me',
    [AuthController::class, 'me'],
    [fn($p) => AuthMiddleware::handle($p)]
);

// ── CUSTOMERS ─────────────────────────────────────────────────────────────────
Router::get('/api/v1/customers',
    [CustomerController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'customers.view')]
);
Router::get('/api/v1/customers/{id}',
    [CustomerController::class, 'show'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'customers.view')]
);
Router::post('/api/v1/customers',
    [CustomerController::class, 'store'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'customers.manage')]
);
Router::put('/api/v1/customers/{id}',
    [CustomerController::class, 'update'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'customers.manage')]
);
Router::delete('/api/v1/customers/{id}',
    [CustomerController::class, 'destroy'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'customers.manage')]
);

// ── ROLES & PERMISSIONS ───────────────────────────────────────────────────────
Router::get('/api/v1/admin/roles',
    [RoleController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['admin', 'super_admin'])]
);
Router::post('/api/v1/admin/roles',
    [RoleController::class, 'store'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['super_admin'])]
);
Router::put('/api/v1/admin/roles/{id}',
    [RoleController::class, 'update'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['super_admin'])]
);
Router::delete('/api/v1/admin/roles/{id}',
    [RoleController::class, 'destroy'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['super_admin'])]
);
Router::get('/api/v1/admin/permissions',
    [RoleController::class, 'permissions'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['admin', 'super_admin'])]
);

// ── CATEGORIES ────────────────────────────────────────────────────────────────
Router::get('/api/v1/categories',       [CategoryController::class, 'index']);
Router::get('/api/v1/categories/{id}',  [CategoryController::class, 'show']);
Router::post('/api/v1/admin/categories',
    [CategoryController::class, 'store'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'products.create')]
);
Router::put('/api/v1/admin/categories/{id}',
    [CategoryController::class, 'update'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'products.edit')]
);
Router::delete('/api/v1/admin/categories/{id}',
    [CategoryController::class, 'destroy'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'products.delete')]
);

// ── PRODUCTS ──────────────────────────────────────────────────────────────────
Router::get('/api/v1/products',         [ProductController::class, 'index']);
Router::get('/api/v1/products/{id}',    [ProductController::class, 'show']);
Router::post('/api/v1/admin/products',
    [ProductController::class, 'store'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'products.create')]
);
Router::put('/api/v1/admin/products/{id}',
    [ProductController::class, 'update'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'products.edit')]
);
Router::delete('/api/v1/admin/products/{id}',
    [ProductController::class, 'destroy'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'products.delete')]
);
// Product image upload
Router::post('/api/v1/admin/products/{id}/images',
    [ProductImageController::class, 'upload'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'products.edit')]
);
Router::delete('/api/v1/admin/products/{productId}/images/{imageId}',
    [ProductImageController::class, 'destroy'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'products.edit')]
);

// ── INVENTORY ─────────────────────────────────────────────────────────────────
Router::get('/api/v1/inventory',
    [InventoryController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'inventory.view')]
);
Router::get('/api/v1/inventory/{productId}',
    [InventoryController::class, 'show'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'inventory.view')]
);
Router::post('/api/v1/admin/inventory/adjust',
    [InventoryController::class, 'adjust'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'inventory.manage')]
);
Router::get('/api/v1/admin/inventory/transactions',
    [InventoryController::class, 'transactions'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'inventory.view')]
);

// ── CART ──────────────────────────────────────────────────────────────────────
Router::get('/api/v1/cart',             [CartController::class, 'index']);
Router::post('/api/v1/cart/items',      [CartController::class, 'addItem']);
Router::put('/api/v1/cart/items/{id}',  [CartController::class, 'updateItem']);
Router::delete('/api/v1/cart/items/{id}', [CartController::class, 'removeItem']);
Router::delete('/api/v1/cart',          [CartController::class, 'clear']);

// ── ORDERS ────────────────────────────────────────────────────────────────────
Router::post('/api/v1/orders',
    [OrderController::class, 'store'],
    [fn() => RateLimitMiddleware::handle([], 'order')]
);
Router::get('/api/v1/orders',
    [OrderController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::get('/api/v1/orders/{id}',
    [OrderController::class, 'show'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::get('/api/v1/orders/{id}/history',
    [OrderController::class, 'history'],
    [fn($p) => AuthMiddleware::handle($p)]
);
// Admin order management
Router::put('/api/v1/admin/orders/{id}/status',
    [OrderController::class, 'updateStatus'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'orders.edit')]
);
Router::get('/api/v1/admin/orders',
    [OrderController::class, 'adminIndex'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'orders.view')]
);

// ── PAYMENTS ──────────────────────────────────────────────────────────────────
Router::post('/api/v1/payments',
    [PaymentController::class, 'store'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::get('/api/v1/payments/{id}',
    [PaymentController::class, 'show'],
    [fn($p) => AuthMiddleware::handle($p)]
);

// ── INVOICES ──────────────────────────────────────────────────────────────────
Router::get('/api/v1/invoices/{id}',
    [InvoiceController::class, 'show'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::get('/api/v1/orders/{orderId}/invoice',
    [InvoiceController::class, 'showByOrder'],
    [fn($p) => AuthMiddleware::handle($p)]
);

// ── SHIPPING ──────────────────────────────────────────────────────────────────
Router::get('/api/v1/shipping/methods',     [ShippingController::class, 'methods']);
Router::post('/api/v1/shipping/calculate',  [ShippingController::class, 'calculate']);
Router::post('/api/v1/admin/shipments',
    [ShippingController::class, 'store'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'orders.edit')]
);
Router::get('/api/v1/shipments/{id}',
    [ShippingController::class, 'show'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::get('/api/v1/shipments/{id}/tracking',
    [ShippingController::class, 'tracking'],
    [fn($p) => AuthMiddleware::handle($p)]
);

// ── COUPONS ───────────────────────────────────────────────────────────────────
Router::post('/api/v1/coupons/validate',
    [CouponController::class, 'validate'],
    [fn() => RateLimitMiddleware::handle([], 'coupon')]
);
Router::get('/api/v1/admin/coupons',
    [CouponController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'coupons.view')]
);
Router::post('/api/v1/admin/coupons',
    [CouponController::class, 'store'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'coupons.manage')]
);
Router::put('/api/v1/admin/coupons/{id}',
    [CouponController::class, 'update'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'coupons.manage')]
);
Router::delete('/api/v1/admin/coupons/{id}',
    [CouponController::class, 'destroy'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'coupons.manage')]
);

// ── LOYALTY ───────────────────────────────────────────────────────────────────
Router::get('/api/v1/loyalty',
    [LoyaltyController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::get('/api/v1/loyalty/transactions',
    [LoyaltyController::class, 'transactions'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::post('/api/v1/admin/loyalty/adjust',
    [LoyaltyController::class, 'adjust'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['admin', 'super_admin'])]
);

// ── ADDRESSES ─────────────────────────────────────────────────────────────────
Router::get('/api/v1/addresses',
    [AddressController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::post('/api/v1/addresses',
    [AddressController::class, 'store'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::put('/api/v1/addresses/{id}',
    [AddressController::class, 'update'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::delete('/api/v1/addresses/{id}',
    [AddressController::class, 'destroy'],
    [fn($p) => AuthMiddleware::handle($p)]
);

// ── NOTIFICATIONS ─────────────────────────────────────────────────────────────
Router::get('/api/v1/notifications',
    [NotificationController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::put('/api/v1/notifications/{id}/read',
    [NotificationController::class, 'markRead'],
    [fn($p) => AuthMiddleware::handle($p)]
);
Router::put('/api/v1/notifications/read-all',
    [NotificationController::class, 'markAllRead'],
    [fn($p) => AuthMiddleware::handle($p)]
);

// ── ORGANIZATIONS (B2B) ───────────────────────────────────────────────────────
Router::get('/api/v1/organizations',
    [OrganizationController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'organizations.view')]
);
Router::post('/api/v1/organizations',
    [OrganizationController::class, 'store'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'organizations.manage')]
);
Router::get('/api/v1/organizations/{id}',
    [OrganizationController::class, 'show'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'organizations.view')]
);
Router::put('/api/v1/organizations/{id}',
    [OrganizationController::class, 'update'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'organizations.manage')]
);
Router::delete('/api/v1/organizations/{id}',
    [OrganizationController::class, 'destroy'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'organizations.manage')]
);
Router::get('/api/v1/organizations/{id}/members',
    [OrganizationController::class, 'members'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'organizations.view')]
);
Router::post('/api/v1/organizations/{id}/members',
    [OrganizationController::class, 'addMember'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'organizations.manage')]
);
Router::delete('/api/v1/organizations/{id}/members/{userId}',
    [OrganizationController::class, 'removeMember'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'organizations.manage')]
);
Router::put('/api/v1/organizations/{id}/members/{userId}/role',
    [OrganizationController::class, 'updateMemberRole'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'organizations.manage')]
);

// ── ADMIN DASHBOARD & REPORTS ─────────────────────────────────────────────────
Router::get('/api/v1/admin/dashboard',
    [AdminDashboardController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'reports.view')]
);
// Also respond to /admin/stats (used by frontend mockData interceptor)
Router::get('/api/v1/admin/stats',
    [AdminDashboardController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'reports.view')]
);
Router::get('/api/v1/admin/reports/sales',
    [AdminReportController::class, 'sales'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'reports.view')]
);
Router::get('/api/v1/admin/reports/revenue',
    [AdminReportController::class, 'revenue'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'reports.view')]
);
Router::get('/api/v1/admin/reports/products',
    [AdminReportController::class, 'products'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'reports.view')]
);
Router::get('/api/v1/admin/reports/customers',
    [AdminReportController::class, 'customers'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'reports.view')]
);
Router::get('/api/v1/admin/reports/inventory',
    [AdminReportController::class, 'inventory'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'reports.view')]
);

// ── STORE SETTINGS ────────────────────────────────────────────────────────────
Router::get('/api/v1/settings/public',      [SettingsController::class, 'publicSettings']);
Router::get('/api/v1/admin/settings',
    [SettingsController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'settings.view')]
);
Router::put('/api/v1/admin/settings',
    [SettingsController::class, 'update'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'settings.manage')]
);

// ── AUDIT LOGS ────────────────────────────────────────────────────────────────
Router::get('/api/v1/admin/audit-logs',
    [AuditLogController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'audit_logs.view')]
);
Router::get('/api/v1/admin/audit-logs/{id}',
    [AuditLogController::class, 'show'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'audit_logs.view')]
);

// ── STOREFRONT & CMS ──────────────────────────────────────────────────────────
Router::get('/api/v1/storefront/home',      [StorefrontController::class, 'publicHome']);
Router::get('/api/v1/admin/storefront',
    [StorefrontController::class, 'getStorefront'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'settings.view')]
);
Router::put('/api/v1/admin/storefront',
    [StorefrontController::class, 'updateStorefront'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'settings.manage')]
);

// ── WHATSAPP INTEGRATION ──────────────────────────────────────────────────────
Router::get('/api/v1/admin/whatsapp/settings',
    [WhatsAppController::class, 'getSettings'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['super_admin'])]
);
Router::put('/api/v1/admin/whatsapp/settings',
    [WhatsAppController::class, 'updateSettings'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['super_admin'])]
);
Router::post('/api/v1/admin/whatsapp/test',
    [WhatsAppController::class, 'sendTest'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['super_admin'])]
);
Router::get('/api/v1/admin/whatsapp/logs',
    [WhatsAppController::class, 'getLogs'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['super_admin'])]
);

// ── ADMIN PAYMENTS & GATEWAYS ─────────────────────────────────────────────────
Router::get('/api/v1/admin/payments',
    [AdminPaymentController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'payments.view')]
);
Router::post('/api/v1/admin/payments/{id}/refund',
    [AdminPaymentController::class, 'refund'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'payments.manage')]
);
Router::get('/api/v1/admin/payments/gateways',
    [AdminPaymentController::class, 'getGateways'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'payments.view')]
);
Router::put('/api/v1/admin/payments/gateways',
    [AdminPaymentController::class, 'updateGateways'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'payments.manage')]
);

// ── ADMIN SHIPPING METHODS & ZONES ────────────────────────────────────────────
Router::get('/api/v1/admin/shipping/methods',
    [ShippingController::class, 'adminMethods'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'shipping.view')]
);
Router::post('/api/v1/admin/shipping/methods',
    [ShippingController::class, 'createMethod'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'shipping.manage')]
);
Router::put('/api/v1/admin/shipping/methods/{id}',
    [ShippingController::class, 'updateMethod'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'shipping.manage')]
);
Router::delete('/api/v1/admin/shipping/methods/{id}',
    [ShippingController::class, 'deleteMethod'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'shipping.manage')]
);
Router::get('/api/v1/admin/shipping/zones',
    [ShippingController::class, 'getZones'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'shipping.view')]
);
Router::put('/api/v1/admin/shipping/zones',
    [ShippingController::class, 'updateZones'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'shipping.manage')]
);

// ── ADMIN USERS & STAFF ───────────────────────────────────────────────────────
Router::get('/api/v1/admin/users',
    [AdminUserController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'users.view')]
);
Router::post('/api/v1/admin/users',
    [AdminUserController::class, 'store'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'users.manage')]
);
Router::put('/api/v1/admin/users/{id}',
    [AdminUserController::class, 'update'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'users.manage')]
);
Router::delete('/api/v1/admin/users/{id}',
    [AdminUserController::class, 'destroy'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requirePermission($p, 'users.manage')]
);

// ── MEDIA LIBRARY ─────────────────────────────────────────────────────────────
Router::get('/api/v1/admin/media',
    [MediaController::class, 'index'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['admin', 'super_admin'])]
);
Router::post('/api/v1/admin/media/upload',
    [MediaController::class, 'upload'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['admin', 'super_admin'])]
);
Router::delete('/api/v1/admin/media/{filename}',
    [MediaController::class, 'destroy'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['admin', 'super_admin'])]
);

// ── SECURITY & SESSIONS ───────────────────────────────────────────────────────
Router::get('/api/v1/admin/security/overview',
    [SecurityController::class, 'overview'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['super_admin'])]
);
Router::post('/api/v1/admin/security/force-logout/{userId}',
    [SecurityController::class, 'forceLogout'],
    [fn($p) => AuthMiddleware::handle($p), fn($p) => RoleMiddleware::requireRole($p, ['super_admin'])]
);
