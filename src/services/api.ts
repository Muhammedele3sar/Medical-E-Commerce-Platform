import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ApiResponse } from '../types/api';
import { 
  MOCK_PRODUCTS, 
  MOCK_CATEGORIES, 
  MOCK_ORDERS, 
  MOCK_USERS, 
  MOCK_ORGANIZATION, 
  MOCK_COUPONS,
  MOCK_REWARDS,
  MOCK_LOYALTY_HISTORY,
  MOCK_DASHBOARD_STATS,
  MOCK_SALES_CHART
} from './mockData';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 10000,
});

// Request Interceptor: Attach Auth Bearer Token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('iqraa_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Backend API Standard Envelope & Errors
apiClient.interceptors.response.use(
  (response) => {
    // Return backend data envelope directly if present
    return response;
  },
  async (error: AxiosError<ApiResponse>) => {
    // If backend server is offline or unreachable, handle via local fallback mode
    if (!error.response) {
      console.warn('API Server unreachable. Handling request via local client fallback system.');
      return handleMockFallback(error.config);
    }

    const { status, data } = error.response;

    if (status === 401) {
      localStorage.removeItem('iqraa_token');
      localStorage.removeItem('iqraa_user');
      window.dispatchEvent(new CustomEvent('unauthorized_access'));
    }

    return Promise.reject(data || { success: false, message: 'حدث خطأ في الاتصال بالسيرفر', errors: null });
  }
);

// Mock Fallback Interceptor for immediate out-of-the-box operation
async function handleMockFallback(config: any): Promise<any> {
  const url = config?.url || '';
  const method = (config?.method || 'get').toLowerCase();

  // Helper delay to simulate real network request latency
  await new Promise(resolve => setTimeout(resolve, 250));

  // --- AUTH ENDPOINTS ---
  if (url.includes('/auth/register')) {
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    const email = (body?.email || '').trim().toLowerCase();
    const name = body?.name || 'مستخدم جديد';
    const phone = body?.phone || '';
    const accountType = body?.accountType || 'individual';
    const password = body?.password || '';

    // Retrieve registered users list from localStorage
    const registeredUsers = JSON.parse(localStorage.getItem('iqraa_registered_users') || '[]');

    if (registeredUsers.some((u: any) => u.email.toLowerCase() === email)) {
      return Promise.reject({
        success: false,
        message: 'البريد الإلكتروني مسجل مسبقاً',
        errors: { email: ['البريد الإلكتروني مسجل مسبقاً'] }
      });
    }

    const isOrg = accountType === 'organization' || !!body?.orgName;
    const newUser: any = {
      id: `usr-${Date.now()}`,
      name,
      email,
      phone,
      password, // Stored locally in mock fallback mode for credential validation
      role: isOrg ? 'org_admin' : 'customer',
      avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80',
      isVerified: true,
      permissions: isOrg ? ['b2b.order', 'b2b.members', 'b2b.credit'] : ['order.create', 'profile.edit'],
      loyaltyPoints: 50,
      createdAt: new Date().toISOString(),
      organization: isOrg ? {
        id: `org-${Date.now()}`,
        name: body?.orgName || 'المؤسسة الطبية الجديدة',
        taxNumber: body?.taxNumber || '300000000000003',
        commercialRegister: body?.medicalLicenseNo || '1010000000',
        medicalLicenseNo: body?.medicalLicenseNo || 'ML-1000-SA',
        contactEmail: email,
        contactPhone: phone,
        address: 'المملكة العربية السعودية',
        status: 'verified',
        creditLimit: 100000,
        usedCredit: 0,
        memberCount: 1,
        createdAt: new Date().toISOString(),
      } : undefined
    };

    registeredUsers.push(newUser);
    localStorage.setItem('iqraa_registered_users', JSON.stringify(registeredUsers));

    // Strip password before returning user object
    const { password: _, ...userSafe } = newUser;

    return {
      data: {
        success: true,
        message: 'تم إنشاء الحساب بنجاح',
        data: {
          token: `mock-jwt-token-${Date.now()}`,
          user: userSafe,
        },
        errors: null
      }
    };
  }

  if (url.includes('/auth/login')) {
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    const email = (body?.email || '').trim().toLowerCase();
    const password = body?.password || '';

    // 1. Check in locally registered users
    const registeredUsers = JSON.parse(localStorage.getItem('iqraa_registered_users') || '[]');
    const matchedUser = registeredUsers.find((u: any) => u.email.toLowerCase() === email);

    if (matchedUser) {
      if (matchedUser.password && matchedUser.password !== password) {
        return Promise.reject({
          success: false,
          message: 'كلمة المرور غير صحيحة',
          errors: { password: ['كلمة المرور غير مطابقة للحساب'] }
        });
      }

      const { password: _, ...userSafe } = matchedUser;
      return {
        data: {
          success: true,
          message: 'تم تسجيل الدخول بنجاح',
          data: {
            token: `mock-jwt-token-${Date.now()}`,
            user: userSafe,
          },
          errors: null
        }
      };
    }

    // 2. Check built-in admin account
    if (email === 'admin@iqraa.com' && password === 'Iqraa@2026Admin') {
      return {
        data: {
          success: true,
          message: 'تم تسجيل الدخول بنجاح',
          data: {
            token: 'mock-jwt-token-iqraa-admin-2026',
            user: MOCK_USERS.admin,
          },
          errors: null
        }
      };
    }

    // 3. If credentials do not match any registered account or valid demo account, reject
    return Promise.reject({
      success: false,
      message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
      errors: { email: ['بيانات الاعتماد غير مطابقة لأي حساب مسجل'] }
    });
  }

  if (url.includes('/auth/me')) {
    const savedUser = localStorage.getItem('iqraa_user');
    const user = savedUser ? JSON.parse(savedUser) : MOCK_USERS.customer;
    return {
      data: {
        success: true,
        message: 'تم استرجاع البيانات',
        data: user,
        errors: null
      }
    };
  }

  // --- PRODUCTS ENDPOINTS ---
  if (url.includes('/products')) {
    if (method === 'get') {
      const parts = url.split('/');
      const lastPart = parts[parts.length - 1];

      // Single product by ID or Slug
      if (lastPart && !lastPart.includes('products') && !lastPart.includes('?')) {
        const prod = MOCK_PRODUCTS.find(p => p.id === lastPart || p.slug === lastPart) || MOCK_PRODUCTS[0];
        return {
          data: {
            success: true,
            message: 'تم جلب تفاصيل المنتج بنجاح',
            data: prod,
            errors: null
          }
        };
      }

      // Filtered products list
      return {
        data: {
          success: true,
          message: 'تم جلب المنتجات بنجاح',
          data: {
            items: MOCK_PRODUCTS,
            total: MOCK_PRODUCTS.length,
            page: 1,
            limit: 20,
            totalPages: 1
          },
          errors: null
        }
      };
    }
  }

  // --- CATEGORIES ENDPOINTS ---
  if (url.includes('/categories')) {
    return {
      data: {
        success: true,
        message: 'تم جلب التصنيفات بنجاح',
        data: MOCK_CATEGORIES,
        errors: null
      }
    };
  }

  // --- ORDERS ENDPOINTS ---
  if (url.includes('/orders')) {
    if (method === 'post') {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
      const paymentMethod = body?.paymentMethod || 'credit_card';
      const paymentMeta = body?.paymentMeta || {};
      const subtotal = Number(body?.subtotal || 1000);
      const discount = Number(body?.discount || 0);
      const shippingFee = 50;
      const tax = subtotal * 0.15;
      const total = Math.max(0, subtotal + tax + shippingFee - discount);

      const isBankTransfer = paymentMethod === 'bank_transfer';
      const isCod = paymentMethod === 'cod';

      // Transform cart items to OrderItem format
      const cartItems = body?.items || [];
      const orderItems = cartItems.map((ci: any, idx: number) => ({
        id: `oi-new-${idx}`,
        productId: ci.productId || ci.product?.id || ci.id,
        productName: ci.product?.name || ci.productName || 'منتج طبي',
        productSku: ci.product?.sku || ci.productSku || `IQR-SKU-${idx}`,
        productImage: ci.product?.thumbnail || ci.product?.images?.[0] || ci.productImage || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
        quantity: ci.quantity || 1,
        unitPrice: ci.price || ci.unitPrice || 0,
        totalPrice: (ci.price || ci.unitPrice || 0) * (ci.quantity || 1),
      }));

      const newOrder = {
        id: `ord-${Date.now()}`,
        orderNumber: `IQR-2026-${Math.floor(100 + Math.random() * 900)}`,
        customerName: body?.address?.recipientName || 'عميل إقرأ',
        customerEmail: body?.email || 'customer@example.com',
        customerPhone: body?.address?.phone || '+966500000000',
        items: orderItems,
        shippingAddress: body?.address || { recipientName: 'عميل', phone: '', city: 'الرياض', area: '', street: '', building: '' },
        shippingMethod: { id: 'sm-1', name: 'الشحن الطبي السريع المبرد', description: 'توصيل مبرد معقم للمستلزمات الطبية', price: 50, estimatedDays: '1-2 أيام' },
        paymentMethod,
        paymentMeta,
        paymentStatus: isBankTransfer || isCod ? 'pending' : 'paid',
        status: 'pending',
        subtotal,
        discount,
        shippingFee,
        tax,
        total,
        loyaltyPointsEarned: Math.floor(subtotal / 10),
        trackingNumber: `TRK-IQRAA-${Math.floor(100000 + Math.random() * 900000)}`,
        estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        notes: body?.notes || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      MOCK_ORDERS.unshift(newOrder as any);

      return {
        data: {
          success: true,
          message: 'تم إنشاء الطلب بنجاح وتأكيد الشحنة',
          data: newOrder,
          errors: null
        }
      };
    }

    return {
      data: {
        success: true,
        message: 'تم جلب الطلبات بنجاح',
        data: MOCK_ORDERS,
        errors: null
      }
    };
  }

  // --- PAYMENTS ENDPOINTS ---
  if (url.includes('/payments')) {
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    return {
      data: {
        success: true,
        message: 'تمت معالجة الدفع بنجاح',
        data: {
          id: `pay-${Date.now()}`,
          orderId: body?.orderId || 'ord-101',
          method: body?.paymentMethod || 'credit_card',
          status: 'completed',
          amount: body?.amount || 1000,
          currency: 'SAR',
          transactionId: `TX-${Date.now()}`,
        },
        errors: null
      }
    };
  }

  // --- COUPONS ENDPOINTS ---
  if (url.includes('/coupons/validate')) {
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    const code = (body?.code || '').toUpperCase();
    const coupon = MOCK_COUPONS.find(c => c.code === code);

    if (coupon) {
      return {
        data: {
          success: true,
          message: 'تم تطبيق كود الخصم بنجاح',
          data: coupon,
          errors: null
        }
      };
    }

    return Promise.reject({
      success: false,
      message: 'كود الخصم غير صالح أو منتهي الصلاحية',
      errors: { code: ['رمز الخصم المدخل غير صحيح'] }
    });
  }

  // --- B2B ORGANIZATION ENDPOINTS ---
  if (url.includes('/organizations')) {
    return {
      data: {
        success: true,
        message: 'تم جلب تفاصيل المؤسسة الطبية بنجاح',
        data: MOCK_ORGANIZATION,
        errors: null
      }
    };
  }

  // --- LOYALTY ENDPOINTS ---
  if (url.includes('/loyalty')) {
    return {
      data: {
        success: true,
        message: 'تم جلب نقاط الولاء والحساب',
        data: {
          points: 340,
          rewards: MOCK_REWARDS,
          history: MOCK_LOYALTY_HISTORY,
        },
        errors: null
      }
    };
  }

  // --- ADMIN ENDPOINTS ---
  if (url.includes('/admin/stats') || url.includes('/admin/dashboard')) {
    return {
      data: {
        success: true,
        message: 'تم جلب إحصائيات لوحة التحكم بنجاح',
        data: {
          stats: MOCK_DASHBOARD_STATS,
          salesChart: MOCK_SALES_CHART
        },
        errors: null
      }
    };
  }

  if (url.includes('/admin/settings') || url.includes('/settings/public')) {
    return {
      data: {
        success: true,
        message: 'تم جلب الإعدادات بنجاح',
        data: {
          store_name_ar: 'منصة إقرأ للمستلزمات الطبية',
          store_name_en: 'IQRAA Medical Supplies Platform',
          contact_email: 'info@iqraa.med',
          contact_phone: '+966112345678',
          default_currency: 'SAR',
          enable_tax: true,
          tax_percentage: 15.0,
          free_shipping_min: 500.0,
          loyalty_enabled: true,
          maintenance_mode: false,
        },
        errors: null
      }
    };
  }

  if (url.includes('/admin/whatsapp')) {
    return {
      data: {
        success: true,
        message: 'تمت معالجة طلب واتساب بنجاح',
        data: {
          whatsapp_enabled: true,
          whatsapp_provider: 'meta',
          whatsapp_phone_number: '+966500000000',
        },
        errors: null
      }
    };
  }

  // Default fallback response for any unspecified GET/POST
  return {
    data: {
      success: true,
      message: 'العملية تمت بنجاح',
      data: [],
      errors: null
    }
  };
}

export default apiClient;
