import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { 
  User, 
  ShoppingBag, 
  MapPin, 
  Heart, 
  Award, 
  Building2, 
  Bell, 
  ShieldAlert, 
  LogOut 
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Header } from '../components/common/Header';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { CartDrawer } from '../components/common/CartDrawer';
import { SearchModal } from '../components/common/SearchModal';
import { ToastContainer } from '../components/ui/Toast';
import { clsx } from 'clsx';

export const DashboardLayout: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const menuItems = [
    { label: 'الملف الشخصي والحساب', path: '/dashboard', icon: <User className="w-4 h-4" /> },
    { label: 'طلباتي والشحنات الطبية', path: '/dashboard/orders', icon: <ShoppingBag className="w-4 h-4" /> },
    { label: 'دفتر العناوين والتوصيل', path: '/dashboard/addresses', icon: <MapPin className="w-4 h-4" /> },
    { label: 'قائمة المفضلة', path: '/dashboard/wishlist', icon: <Heart className="w-4 h-4 text-rose-500" /> },
    { label: 'نقاط الولاء والمكافآت', path: '/dashboard/loyalty', icon: <Award className="w-4 h-4 text-amber-500" /> },
    { label: 'الإشعارات والتنبيهات', path: '/dashboard/notifications', icon: <Bell className="w-4 h-4" /> },
    ...(user?.role === 'org_admin' ? [
      { label: 'إدارة حساب المؤسسة (B2B)', path: '/dashboard/organization', icon: <Building2 className="w-4 h-4 text-medical-600" /> }
    ] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-cairo dir-rtl">
      <Header />
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Dashboard Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <Card className="p-5 space-y-5 shadow-xs border-slate-200/90 bg-white rounded-2xl">
              {/* User Avatar & Info Header */}
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <img
                  src={user?.avatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=200&q=80'}
                  alt={user?.name}
                  className="w-12 h-12 rounded-2xl object-cover border-2 border-brand-500 ring-2 ring-brand-500/20 shadow-xs"
                />
                <div className="space-y-0.5 min-w-0">
                  <h3 className="text-sm font-extrabold text-slate-900 line-clamp-1">{user?.name}</h3>
                  <p className="text-[11px] text-slate-500 font-mono line-clamp-1">{user?.email}</p>
                  <Badge variant={user?.role === 'org_admin' ? 'medical' : 'primary'} size="sm" className="mt-1 font-bold">
                    {user?.role === 'org_admin' ? 'مؤسسة طبية (B2B)' : 'حساب أفراد (B2C)'}
                  </Badge>
                </div>
              </div>

              {/* Navigation Menu */}
              <nav className="space-y-1.5">
                {menuItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/dashboard'}
                    className={({ isActive }) =>
                      clsx(
                        "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200",
                        isActive
                          ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-md shadow-brand-600/20 font-extrabold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      )
                    }
                  >
                    <span className="shrink-0">{item.icon}</span>
                    <span>{item.label}</span>
                  </NavLink>
                ))}

                <button
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors mt-4 text-right active:scale-95"
                >
                  <LogOut className="w-4 h-4" />
                  <span>تسجيل الخروج</span>
                </button>
              </nav>
            </Card>
          </div>

          {/* Main Dashboard Content View */}
          <div className="lg:col-span-3">
            <Outlet />
          </div>
        </div>
      </main>

      <Footer />
      <CartDrawer />
      <SearchModal />
      <ToastContainer />
    </div>
  );
};
