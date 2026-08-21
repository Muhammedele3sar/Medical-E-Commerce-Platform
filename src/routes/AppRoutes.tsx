import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import { MainLayout } from '../layouts/MainLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { AdminLayout } from '../layouts/AdminLayout';

// Public Pages
import { HomePage } from '../pages/HomePage';
import { ProductListPage } from '../pages/ProductListPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { B2BPortalPage } from '../pages/B2BPortalPage';

// Auth Pages
import { LoginPage } from '../features/auth/pages/LoginPage';
import { RegisterPage } from '../features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage';

// Dashboard Pages
import { CustomerProfilePage } from '../features/dashboard/pages/CustomerProfilePage';
import { OrderListPage } from '../features/dashboard/pages/OrderListPage';
import { OrderDetailPage } from '../features/dashboard/pages/OrderDetailPage';
import { InvoiceViewPage } from '../features/dashboard/pages/InvoiceViewPage';
import { B2BOrganizationPage } from '../features/dashboard/pages/B2BOrganizationPage';
import { LoyaltyPage } from '../features/dashboard/pages/LoyaltyPage';
import { WishlistPage } from '../features/dashboard/pages/WishlistPage';
import { NotificationListPage } from '../features/dashboard/pages/NotificationListPage';
import { AddressListPage } from '../features/dashboard/pages/AddressListPage';

// Admin Pages
import { AdminOverviewPage } from '../features/admin/pages/AdminOverviewPage';
import { AdminProductsPage } from '../features/admin/pages/AdminProductsPage';
import { AdminCategoriesPage } from '../features/admin/pages/AdminCategoriesPage';
import { AdminOrdersPage } from '../features/admin/pages/AdminOrdersPage';
import { AdminCustomersPage } from '../features/admin/pages/AdminCustomersPage';
import { AdminOrganizationsPage } from '../features/admin/pages/AdminOrganizationsPage';
import { AdminPaymentsPage } from '../features/admin/pages/AdminPaymentsPage';
import { AdminShippingPage } from '../features/admin/pages/AdminShippingPage';
import { AdminInventoryPage } from '../features/admin/pages/AdminInventoryPage';
import { AdminInvoicesPage } from '../features/admin/pages/AdminInvoicesPage';
import { AdminCouponsPage } from '../features/admin/pages/AdminCouponsPage';
import { AdminLoyaltyPage } from '../features/admin/pages/AdminLoyaltyPage';
import { AdminStorefrontPage } from '../features/admin/pages/AdminStorefrontPage';
import { AdminMediaPage } from '../features/admin/pages/AdminMediaPage';
import { AdminNotificationsPage } from '../features/admin/pages/AdminNotificationsPage';
import { AdminReportsPage } from '../features/admin/pages/AdminReportsPage';
import { AdminUsersPage } from '../features/admin/pages/AdminUsersPage';
import { AdminRolesPage } from '../features/admin/pages/AdminRolesPage';
import { AdminSettingsPage } from '../features/admin/pages/AdminSettingsPage';
import { AdminAuditLogsPage } from '../features/admin/pages/AdminAuditLogsPage';

import { ProtectedRoute } from './ProtectedRoute';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* 1. Public E-Commerce Layout */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/b2b" element={<B2BPortalPage />} />
        <Route path="/loyalty" element={<LoyaltyPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/orders" element={<OrderListPage />} />
        <Route path="/orders/:id" element={<OrderDetailPage />} />
        <Route path="/orders/:id/invoice" element={<InvoiceViewPage />} />
      </Route>

      {/* Checkout requires login */}
      <Route element={<ProtectedRoute redirectTo="/login?redirect=/checkout" />}>
        <Route element={<MainLayout />}>
          <Route path="/checkout" element={<CheckoutPage />} />
        </Route>
      </Route>

      {/* 2. Authentication Layout */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* 3. Customer & B2B Dashboard Layout (Protected) */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<CustomerProfilePage />} />
          <Route path="orders" element={<OrderListPage />} />
          <Route path="addresses" element={<AddressListPage />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="loyalty" element={<LoyaltyPage />} />
          <Route path="notifications" element={<NotificationListPage />} />
          <Route path="organization" element={<B2BOrganizationPage />} />
        </Route>
      </Route>

      {/* 4. Admin Dashboard & RBAC Layout (Protected - Super Admin / Admin Only) */}
      <Route element={<ProtectedRoute allowedRoles={['super_admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="organizations" element={<AdminOrganizationsPage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="shipping" element={<AdminShippingPage />} />
          <Route path="inventory" element={<AdminInventoryPage />} />
          <Route path="invoices" element={<AdminInvoicesPage />} />
          <Route path="coupons" element={<AdminCouponsPage />} />
          <Route path="loyalty" element={<AdminLoyaltyPage />} />
          <Route path="storefront" element={<AdminStorefrontPage />} />
          <Route path="media" element={<AdminMediaPage />} />
          <Route path="notifications" element={<AdminNotificationsPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="roles" element={<AdminRolesPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route path="audit-logs" element={<AdminAuditLogsPage />} />
        </Route>
      </Route>

      {/* Catch-all Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
