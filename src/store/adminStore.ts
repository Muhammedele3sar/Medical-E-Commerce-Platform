import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, Category } from '../types/product';
import { Order, OrderStatus, PaymentStatus, Invoice, Coupon, RFQQuotation } from '../types/order';
import { Organization } from '../types/user';
import { StoreSettings, CountryConfig, LibyanCityConfig, LibyanBankAccount, InventoryLog, DashboardStats } from '../types/admin';
import { 
  MOCK_PRODUCTS, 
  MOCK_CATEGORIES, 
  MOCK_ORDERS, 
  DEFAULT_STORE_SETTINGS, 
  MOCK_ORGANIZATIONS, 
  MOCK_COUPONS, 
  MOCK_INVOICES, 
  MOCK_RFQ_QUOTATIONS,
  MOCK_INVENTORY_LOGS
} from '../services/mockData';

interface AdminStoreState {
  // Data State
  products: Product[];
  categories: Category[];
  orders: Order[];
  settings: StoreSettings;
  organizations: Organization[];
  coupons: Coupon[];
  invoices: Invoice[];
  rfqQuotations: RFQQuotation[];
  inventoryLogs: InventoryLog[];
  currency: 'LYD' | 'USD' | 'EUR';

  // Currency Actions
  setCurrency: (currency: 'LYD' | 'USD' | 'EUR') => void;

  // Product Actions (Super Admin Mastery)
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (id: string, quantityChange: number, reason: string, performedBy: string) => void;

  // Category Actions
  addCategory: (category: Omit<Category, 'id'>) => Category;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // Order & Courier Actions
  addOrder: (order: Order) => void;
  updateOrderStatus: (id: string, status: OrderStatus, trackingNumber?: string, courierCompany?: string, estimatedDelivery?: string) => void;
  updateOrderPaymentStatus: (id: string, paymentStatus: PaymentStatus, paymentReference?: string) => void;
  verifyPrescription: (orderId: string, status: 'verified' | 'rejected') => void;

  // Store Settings (Libya Customization Center)
  updateSettings: (newSettings: Partial<StoreSettings>) => void;
  addCountry: (country: CountryConfig) => void;
  updateCountry: (countryId: string, updates: Partial<CountryConfig>) => void;
  deleteCountry: (countryId: string) => void;
  updateCityShipping: (cityId: string, updates: Partial<LibyanCityConfig>) => void;
  addCity: (city: LibyanCityConfig) => void;
  deleteCity: (cityId: string) => void;
  togglePaymentGateway: (gateway: keyof StoreSettings['paymentGateways'], enabled: boolean) => void;
  addBankAccount: (bank: Omit<LibyanBankAccount, 'id'>) => void;
  updateBankAccount: (id: string, updates: Partial<LibyanBankAccount>) => void;
  deleteBankAccount: (id: string) => void;

  // Organization Actions (B2B Approval & Credit)
  approveOrganization: (id: string, creditLimit: number) => void;
  rejectOrganization: (id: string) => void;
  updateOrganizationCredit: (id: string, creditLimit: number) => void;

  // Coupon Actions
  addCoupon: (coupon: Coupon) => void;
  toggleCoupon: (id: string) => void;
  deleteCoupon: (id: string) => void;

  // Invoices
  addInvoice: (invoice: Invoice) => void;
  updateInvoiceStatus: (id: string, status: 'paid' | 'unpaid' | 'overdue') => void;

  // RFQ Hospital Quotations
  submitRFQ: (rfq: Omit<RFQQuotation, 'id' | 'createdAt' | 'status' | 'rfqNumber'>) => RFQQuotation;
  respondToRFQ: (id: string, totalQuoted: number, adminResponse: string, status?: RFQQuotation['status']) => void;

  // Computed Stats Helpers
  getStats: () => DashboardStats;

  // System Reset & Factory Purge
  resetToDefaults: () => void;
  factoryResetSystem: () => void;
  purgeAllAccountsAndOrders: () => void;
}

export const useAdminStore = create<AdminStoreState>()(
  persist(
    (set, get) => ({
      products: MOCK_PRODUCTS,
      categories: MOCK_CATEGORIES,
      orders: [],
      settings: DEFAULT_STORE_SETTINGS,
      organizations: [],
      coupons: [],
      invoices: [],
      rfqQuotations: [],
      inventoryLogs: [],
      currency: 'LYD',

      setCurrency: (currency) => set({ currency }),

      // 1. Products CRUD
      addProduct: (prodData) => {
        const newProduct: Product = {
          ...prodData,
          id: `prod-${Date.now()}`,
          createdAt: new Date().toISOString(),
          rating: 5.0,
          reviewCount: 0,
        };

        set((state) => ({
          products: [newProduct, ...state.products],
          inventoryLogs: [
            {
              id: `log-${Date.now()}`,
              productId: newProduct.id,
              productName: newProduct.name,
              sku: newProduct.sku,
              batchNumber: newProduct.batchNumber,
              warehouseLocation: newProduct.warehouseLocation,
              change: newProduct.stock,
              type: 'restock',
              reason: 'إضافة منتج طبي جديد إلى كتالوج المنصة',
              performedBy: 'سوبر أدمن المنصة',
              createdAt: new Date().toISOString(),
            },
            ...state.inventoryLogs
          ]
        }));
        return newProduct;
      },

      updateProduct: (id, updates) => {
        set((state) => ({
          products: state.products.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        }));
      },

      deleteProduct: (id) => {
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        }));
      },

      adjustStock: (id, quantityChange, reason, performedBy) => {
        set((state) => {
          const product = state.products.find((p) => p.id === id);
          if (!product) return state;

          const updatedStock = Math.max(0, product.stock + quantityChange);
          return {
            products: state.products.map((p) => (p.id === id ? { ...p, stock: updatedStock } : p)),
            inventoryLogs: [
              {
                id: `log-${Date.now()}`,
                productId: product.id,
                productName: product.name,
                sku: product.sku,
                batchNumber: product.batchNumber,
                warehouseLocation: product.warehouseLocation,
                change: quantityChange,
                type: quantityChange >= 0 ? 'restock' : 'adjustment',
                reason,
                performedBy,
                createdAt: new Date().toISOString(),
              },
              ...state.inventoryLogs,
            ],
          };
        });
      },

      // 2. Categories CRUD
      addCategory: (catData) => {
        const newCategory: Category = {
          ...catData,
          id: `cat-${Date.now()}`,
          itemCount: 0,
        };
        set((state) => ({
          categories: [...state.categories, newCategory],
        }));
        return newCategory;
      },

      updateCategory: (id, updates) => {
        set((state) => ({
          categories: state.categories.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        }));
      },

      deleteCategory: (id) => {
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        }));
      },

      // 3. Orders & Couriers
      addOrder: (order) => {
        set((state) => {
          // Generate Invoice automatically
          const newInvoice: Invoice = {
            id: `inv-${Date.now()}`,
            invoiceNumber: `INV-LY-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
            orderId: order.id,
            orderNumber: order.orderNumber,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            customerCity: order.shippingAddress.city,
            taxNumber: state.settings.taxNumber,
            commercialRegister: state.settings.commercialRegister,
            issueDate: new Date().toISOString().split('T')[0],
            dueDate: new Date().toISOString().split('T')[0],
            subtotal: order.subtotal,
            shippingFee: order.shippingFee,
            discountAmount: order.discount,
            taxAmount: order.tax,
            totalAmount: order.total,
            paymentMethod: order.paymentMethod,
            status: order.paymentStatus === 'paid' ? 'paid' : 'unpaid',
            items: order.items,
            notes: order.notes || 'فاتورة معتمدة من منصة إقرأ للتجهيزات الطبية بليبيا',
          };

          return {
            orders: [order, ...state.orders],
            invoices: [newInvoice, ...state.invoices],
          };
        });
      },

      updateOrderStatus: (id, status, trackingNumber, courierCompany, estimatedDelivery) => {
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === id
              ? {
                  ...o,
                  status,
                  ...(trackingNumber ? { trackingNumber } : {}),
                  ...(courierCompany ? { courierCompany } : {}),
                  ...(estimatedDelivery ? { estimatedDelivery } : {}),
                  updatedAt: new Date().toISOString(),
                }
              : o
          ),
        }));
      },

      updateOrderPaymentStatus: (id, paymentStatus, paymentReference) => {
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === id
              ? {
                  ...o,
                  paymentStatus,
                  ...(paymentReference ? { paymentReference } : {}),
                  updatedAt: new Date().toISOString(),
                }
              : o
          ),
          invoices: state.invoices.map((inv) =>
            inv.orderId === id ? { ...inv, status: paymentStatus === 'paid' ? 'paid' : 'unpaid' } : inv
          ),
        }));
      },

      verifyPrescription: (orderId, status) => {
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, prescriptionStatus: status, updatedAt: new Date().toISOString() } : o
          ),
        }));
      },

      // 4. Store Settings (Libya)
      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        }));
      },

      addCountry: (country) => {
        set((state) => ({
          settings: {
            ...state.settings,
            countries: [...(state.settings.countries || []), country],
          },
        }));
      },

      updateCountry: (countryId, updates) => {
        set((state) => ({
          settings: {
            ...state.settings,
            countries: (state.settings.countries || []).map((c) =>
              c.id === countryId ? { ...c, ...updates } : c
            ),
          },
        }));
      },

      deleteCountry: (countryId) => {
        set((state) => ({
          settings: {
            ...state.settings,
            countries: (state.settings.countries || []).filter((c) => c.id !== countryId),
          },
        }));
      },

      updateCityShipping: (cityId, updates) => {
        set((state) => ({
          settings: {
            ...state.settings,
            cities: state.settings.cities.map((c) =>
              c.id === cityId ? { ...c, ...updates } : c
            ),
          },
        }));
      },

      addCity: (city) => {
        set((state) => ({
          settings: {
            ...state.settings,
            cities: [...state.settings.cities, city],
          },
        }));
      },

      deleteCity: (cityId) => {
        set((state) => ({
          settings: {
            ...state.settings,
            cities: state.settings.cities.filter((c) => c.id !== cityId),
          },
        }));
      },

      togglePaymentGateway: (gateway, enabled) => {
        set((state) => ({
          settings: {
            ...state.settings,
            paymentGateways: {
              ...state.settings.paymentGateways,
              [gateway]: enabled,
            },
          },
        }));
      },

      addBankAccount: (bankData) => {
        const newBank: LibyanBankAccount = {
          ...bankData,
          id: `bank-${Date.now()}`,
        };
        set((state) => ({
          settings: {
            ...state.settings,
            bankAccounts: [...state.settings.bankAccounts, newBank],
          },
        }));
      },

      updateBankAccount: (id, updates) => {
        set((state) => ({
          settings: {
            ...state.settings,
            bankAccounts: state.settings.bankAccounts.map((b) => (b.id === id ? { ...b, ...updates } : b)),
          },
        }));
      },

      deleteBankAccount: (id) => {
        set((state) => ({
          settings: {
            ...state.settings,
            bankAccounts: state.settings.bankAccounts.filter((b) => b.id !== id),
          },
        }));
      },

      // 5. B2B Organizations
      approveOrganization: (id, creditLimit) => {
        set((state) => ({
          organizations: state.organizations.map((org) =>
            org.id === id ? { ...org, status: 'verified', creditLimit } : org
          ),
        }));
      },

      rejectOrganization: (id) => {
        set((state) => ({
          organizations: state.organizations.map((org) =>
            org.id === id ? { ...org, status: 'suspended' } : org
          ),
        }));
      },

      updateOrganizationCredit: (id, creditLimit) => {
        set((state) => ({
          organizations: state.organizations.map((org) =>
            org.id === id ? { ...org, creditLimit } : org
          ),
        }));
      },

      // 6. Coupons
      addCoupon: (coupon) => {
        set((state) => ({
          coupons: [coupon, ...state.coupons],
        }));
      },

      toggleCoupon: (id) => {
        set((state) => ({
          coupons: state.coupons.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c)),
        }));
      },

      deleteCoupon: (id) => {
        set((state) => ({
          coupons: state.coupons.filter((c) => c.id !== id),
        }));
      },

      // 7. Invoices
      addInvoice: (invoice) => {
        set((state) => ({
          invoices: [invoice, ...state.invoices],
        }));
      },

      updateInvoiceStatus: (id, status) => {
        set((state) => ({
          invoices: state.invoices.map((inv) => (inv.id === id ? { ...inv, status } : inv)),
        }));
      },

      // 8. RFQ Quotations
      submitRFQ: (rfqData) => {
        const newRFQ: RFQQuotation = {
          ...rfqData,
          id: `rfq-${Date.now()}`,
          rfqNumber: `RFQ-LY-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
          status: 'pending',
          createdAt: new Date().toISOString(),
          validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        };
        set((state) => ({
          rfqQuotations: [newRFQ, ...state.rfqQuotations],
        }));
        return newRFQ;
      },

      respondToRFQ: (id, totalQuoted, adminResponse, status = 'priced') => {
        set((state) => ({
          rfqQuotations: state.rfqQuotations.map((r) =>
            r.id === id ? { ...r, totalQuoted, adminResponse, status } : r
          ),
        }));
      },

      // Computed Dashboard Stats
      getStats: () => {
        const state = get();
        const totalRevenue = state.orders.reduce((sum, o) => sum + (o.paymentStatus === 'paid' ? o.total : 0), 0);
        const pendingOrdersCount = state.orders.filter((o) => o.status === 'pending' || o.status === 'confirmed').length;
        const lowStockCount = state.products.filter((p) => p.stock <= 10).length;
        const expiringBatchesCount = state.products.filter((p) => {
          if (!p.expiryDate) return false;
          const expiryYear = new Date(p.expiryDate).getFullYear();
          return expiryYear <= new Date().getFullYear() + 2;
        }).length;
        const rfqPendingCount = state.rfqQuotations.filter((r) => r.status === 'pending').length;

        return {
          totalRevenue,
          totalOrders: state.orders.length,
          totalCustomers: 640 + state.orders.length,
          totalOrganizations: state.organizations.length,
          revenueGrowth: 22.4,
          ordersGrowth: 15.8,
          customersGrowth: 28.1,
          orgsGrowth: 12.5,
          pendingOrdersCount,
          lowStockCount,
          expiringBatchesCount,
          rfqPendingCount,
        };
      },

      // Reset
      resetToDefaults: () => {
        set({
          products: MOCK_PRODUCTS,
          categories: MOCK_CATEGORIES,
          orders: MOCK_ORDERS,
          settings: DEFAULT_STORE_SETTINGS,
          organizations: MOCK_ORGANIZATIONS,
          coupons: MOCK_COUPONS,
          invoices: MOCK_INVOICES,
          rfqQuotations: MOCK_RFQ_QUOTATIONS,
          inventoryLogs: MOCK_INVENTORY_LOGS,
          currency: 'LYD',
        });
      },

      // Complete System Purge & Factory Reset (تصفير كامل للسيستم والحسابات)
      factoryResetSystem: () => {
        try {
          localStorage.removeItem('iqraa_token');
          localStorage.removeItem('iqraa_user');
          localStorage.removeItem('iqraa_role');
          localStorage.removeItem('iqraa-medical-cart-v2');
          localStorage.removeItem('iqraa-medical-wishlist-v2');
          localStorage.removeItem('iqraa-medical-libya-store-v2');
        } catch (e) {
          console.error(e);
        }
        set({
          products: MOCK_PRODUCTS,
          categories: MOCK_CATEGORIES,
          orders: [],
          settings: DEFAULT_STORE_SETTINGS,
          organizations: MOCK_ORGANIZATIONS,
          coupons: MOCK_COUPONS,
          invoices: [],
          rfqQuotations: [],
          inventoryLogs: [],
          currency: 'LYD',
        });
      },

      purgeAllAccountsAndOrders: () => {
        try {
          localStorage.removeItem('iqraa_token');
          localStorage.removeItem('iqraa_user');
          localStorage.removeItem('iqraa_role');
        } catch (e) {
          console.error(e);
        }
        set({
          orders: [],
          invoices: [],
          rfqQuotations: [],
          inventoryLogs: [],
        });
      },
    }),
    {
      name: 'iqraa-medical-libya-store-v2',
    }
  )
);
