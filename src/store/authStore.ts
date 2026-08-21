import { create } from 'zustand';
import { User, Organization } from '../types/user';
import { MOCK_USERS } from '../services/mockData';
import { apiClient } from '../services/api';

interface AuthState {
  user: User | null;
  organization: Organization | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (userRole?: 'customer' | 'b2b' | 'admin') => void;
  loginWithCredentials: (email: string, password: string) => Promise<{ success: boolean; message?: string; role?: string }>;
  registerUser: (formData: any) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  resetAllAccountsAndSessions: () => void;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  hasPermission: (permission: string) => boolean;
}

const savedToken = localStorage.getItem('iqraa_token');
const savedUserRaw = localStorage.getItem('iqraa_user');
const initialUser: User | null = (savedToken && savedUserRaw) ? JSON.parse(savedUserRaw) : null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: initialUser,
  organization: initialUser?.role === 'org_admin' ? {
    id: 'org-101',
    name: 'مستشفى الأمل التخصصي',
    taxNumber: '300459871200003',
    commercialRegister: '1010489512',
    medicalLicenseNo: 'ML-99824-SA',
    contactEmail: 'procurement@alamal-hospital.com',
    contactPhone: '+966114567890',
    address: 'طريق الملك فهد، الرياض 13315',
    status: 'verified',
    creditLimit: 250000,
    usedCredit: 68400,
    memberCount: 5,
    createdAt: '2025-08-15T09:00:00Z',
  } : null,
  token: savedToken || null,
  isAuthenticated: !!savedToken && !!initialUser,
  isLoading: false,

  login: (roleType = 'customer') => {
    const selectedUser = MOCK_USERS[roleType] || MOCK_USERS.customer;
    localStorage.setItem('iqraa_token', 'mock-jwt-token-active');
    localStorage.setItem('iqraa_user', JSON.stringify(selectedUser));
    localStorage.setItem('iqraa_role', roleType);

    set({
      user: selectedUser,
      token: 'mock-jwt-token-active',
      isAuthenticated: true,
      organization: selectedUser.role === 'org_admin' ? {
        id: 'org-101',
        name: 'مستشفى الأمل التخصصي',
        taxNumber: '300459871200003',
        commercialRegister: '1010489512',
        medicalLicenseNo: 'ML-99824-SA',
        contactEmail: 'procurement@alamal-hospital.com',
        contactPhone: '+966114567890',
        address: 'طريق الملك فهد، الرياض 13315',
        status: 'verified',
        creditLimit: 250000,
        usedCredit: 68400,
        memberCount: 5,
        createdAt: '2025-08-15T09:00:00Z',
      } : null,
    });
  },

  loginWithCredentials: async (email, password) => {
    set({ isLoading: true });
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      const { token, user } = response.data.data;

      localStorage.setItem('iqraa_token', token);
      localStorage.setItem('iqraa_user', JSON.stringify(user));
      localStorage.setItem('iqraa_role', user.role === 'super_admin' || user.role === 'admin' ? 'admin' : user.role === 'org_admin' ? 'b2b' : 'customer');

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        organization: user.organization || null,
      });

      return {
        success: true,
        message: response.data.message || 'تم تسجيل الدخول بنجاح',
        role: user.role,
      };
    } catch (error: any) {
      set({ isLoading: false });
      const message = error.message || error.response?.data?.message || 'بيانات الدخول غير صحيحة';
      return {
        success: false,
        message,
      };
    }
  },

  registerUser: async (formData) => {
    set({ isLoading: true });
    try {
      const response = await apiClient.post('/auth/register', formData);
      const { token, user } = response.data.data;

      localStorage.setItem('iqraa_token', token);
      localStorage.setItem('iqraa_user', JSON.stringify(user));
      localStorage.setItem('iqraa_role', user.role === 'super_admin' || user.role === 'admin' ? 'admin' : user.role === 'org_admin' ? 'b2b' : 'customer');

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        organization: user.organization || null,
      });

      return {
        success: true,
        message: response.data.message || 'تم إنشاء الحساب بنجاح',
      };
    } catch (error: any) {
      set({ isLoading: false });
      const message = error.message || error.response?.data?.message || 'فشل في إنشاء الحساب';
      return {
        success: false,
        message,
      };
    }
  },

  logout: () => {
    localStorage.removeItem('iqraa_token');
    localStorage.removeItem('iqraa_user');
    localStorage.removeItem('iqraa_role');
    set({
      user: null,
      organization: null,
      token: null,
      isAuthenticated: false,
    });
  },

  resetAllAccountsAndSessions: () => {
    localStorage.removeItem('iqraa_token');
    localStorage.removeItem('iqraa_user');
    localStorage.removeItem('iqraa_role');
    localStorage.removeItem('iqraa-medical-cart-v2');
    localStorage.removeItem('iqraa-medical-wishlist-v2');
    set({
      user: null,
      organization: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },

  setUser: (user) => {
    if (user) {
      localStorage.setItem('iqraa_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('iqraa_user');
    }
    set({ user, isAuthenticated: !!user });
  },

  setToken: (token) => {
    if (token) {
      localStorage.setItem('iqraa_token', token);
    } else {
      localStorage.removeItem('iqraa_token');
    }
    set({ token });
  },

  hasPermission: (permission: string) => {
    const { user } = get();
    if (!user) return false;
    if (user.permissions.includes('all')) return true;
    return user.permissions.includes(permission);
  }
}));
