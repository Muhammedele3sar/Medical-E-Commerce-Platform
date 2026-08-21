import React from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  FolderTree, 
  ShoppingBag, 
  Users, 
  Building2, 
  Boxes, 
  FileText, 
  Tag, 
  Award, 
  BarChart3, 
  ShieldCheck, 
  Settings, 
  LogOut,
  ArrowRight,
  Bell,
  CreditCard,
  Truck,
  LayoutTemplate,
  Image as ImageIcon,
  ShieldAlert,
  UserCheck
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { ToastContainer } from '../components/ui/Toast';
import { clsx } from 'clsx';

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const adminMenu = [
    { label: 'نظرة عامة وإحصائيات', path: '/admin', icon: <LayoutDashboard className="w-4 h-4 text-cyan-400" /> },
    { label: 'المنتجات الطبية والكتالوج', path: '/admin/products', icon: <Package className="w-4 h-4 text-blue-400" /> },
    { label: 'تصنيفات السلع الطبية', path: '/admin/categories', icon: <FolderTree className="w-4 h-4 text-emerald-400" /> },
    { label: 'إدارة المخزون والتنبيهات', path: '/admin/inventory', icon: <Boxes className="w-4 h-4 text-amber-400" /> },
    { label: 'إدارة الطلبات والشحنات', path: '/admin/orders', icon: <ShoppingBag className="w-4 h-4 text-indigo-400" /> },
    { label: 'العملاء والأطباء (B2C)', path: '/admin/customers', icon: <Users className="w-4 h-4 text-teal-400" /> },
    { label: 'المؤسسات والمستشفيات (B2B)', path: '/admin/organizations', icon: <Building2 className="w-4 h-4 text-sky-400" /> },
    { label: 'بوابات وطرق الدفع', path: '/admin/payments', icon: <CreditCard className="w-4 h-4 text-emerald-400" /> },
    { label: 'الشحن والخدمات اللوجستية', path: '/admin/shipping', icon: <Truck className="w-4 h-4 text-cyan-400" /> },
    { label: 'الفواتير والمطالبات', path: '/admin/invoices', icon: <FileText className="w-4 h-4 text-rose-400" /> },
    { label: 'كوبونات الخصم', path: '/admin/coupons', icon: <Tag className="w-4 h-4 text-purple-400" /> },
    { label: 'برنامج الولاء والمكافآت', path: '/admin/loyalty', icon: <Award className="w-4 h-4 text-amber-400" /> },
    { label: 'واجهة المتجر (CMS)', path: '/admin/storefront', icon: <LayoutTemplate className="w-4 h-4 text-pink-400" /> },
    { label: 'مكتبة الوسائط والصور', path: '/admin/media', icon: <ImageIcon className="w-4 h-4 text-blue-400" /> },
    { label: 'الإشعارات والواتساب', path: '/admin/notifications', icon: <Bell className="w-4 h-4 text-amber-400" /> },
    { label: 'التقارير والتحليلات المالية', path: '/admin/reports', icon: <BarChart3 className="w-4 h-4 text-cyan-400" /> },
    { label: 'مسؤولو النظام والموظفون', path: '/admin/users', icon: <UserCheck className="w-4 h-4 text-indigo-400" /> },
    { label: 'الأدوار والصلاحيات (RBAC)', path: '/admin/roles', icon: <ShieldCheck className="w-4 h-4 text-teal-400" /> },
    { label: 'إعدادات المنصة والمتجر', path: '/admin/settings', icon: <Settings className="w-4 h-4 text-slate-400" /> },
    { label: 'الأمان وسجل التدقيق', path: '/admin/audit-logs', icon: <ShieldAlert className="w-4 h-4 text-rose-400" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex dir-rtl font-cairo selection:bg-brand-500 selection:text-white">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900/95 backdrop-blur-xl border-l border-slate-800/80 flex flex-col justify-between shrink-0 hidden lg:flex">
        <div className="p-5 space-y-4 flex flex-col h-[calc(100vh-80px)]">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group shrink-0 pb-2 border-b border-slate-800/60">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-medical-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-brand-600/30 group-hover:scale-105 transition-transform">
              إ
            </div>
            <div>
              <h2 className="text-sm font-black text-white leading-none">لوحة التحكم المركزية</h2>
              <span className="text-[10px] text-cyan-400 font-mono tracking-wider">IQRAA STORE OWNER CONSOLE</span>
            </div>
          </Link>

          {/* Nav List */}
          <nav className="space-y-1 overflow-y-auto flex-1 pr-0.5 no-scrollbar">
            {adminMenu.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/admin'}
                className={({ isActive }) =>
                  clsx(
                    "flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-150",
                    isActive
                      ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-md shadow-brand-600/25 border-r-2 border-cyan-400'
                      : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                  )
                }
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-900/80 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
              alt={user?.name}
              className="w-9 h-9 rounded-xl object-cover border border-cyan-500/50 ring-2 ring-brand-500/20"
            />
            <div className="text-right">
              <p className="text-xs font-bold text-white line-clamp-1">{user?.name || 'مالك المتجر'}</p>
              <span className="text-[10px] text-cyan-400 font-semibold font-mono">مالك المتجر (Super Admin)</span>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors"
            title="تسجيل الخروج"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Admin Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-950">
        {/* Top Admin Header Bar */}
        <header className="h-16 bg-slate-900/90 backdrop-blur-md border-b border-slate-800/80 px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2 text-xs text-cyan-300 hover:text-cyan-200 font-bold bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 px-3.5 py-1.5 rounded-xl shadow-xs transition-all active:scale-95">
              <ArrowRight className="w-4 h-4" />
              <span>العودة لمتجر إقرأ الرئيسي</span>
            </Link>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/60 border border-slate-700/60 rounded-xl text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-bold">المتجر والمخزون نشط</span>
            </div>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400 font-mono font-bold">منصة إقرأ الطبية v3.0</span>
          </div>
        </header>

        {/* View Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <ToastContainer />
    </div>
  );
};
