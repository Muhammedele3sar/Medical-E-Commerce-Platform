import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, 
  Heart, 
  User as UserIcon, 
  Search, 
  ShieldCheck, 
  Building2, 
  LogOut, 
  SlidersHorizontal,
  ChevronDown,
  Phone,
  Coins
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { useWishlistStore } from '../../store/wishlistStore';
import { useUIStore } from '../../store/uiStore';
import { useAdminStore } from '../../store/adminStore';
import { Dropdown } from '../ui/Dropdown';
import { CURRENCY_SYMBOLS, CURRENCY_NAMES } from '../../utils/currency';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { getItemCount, toggleDrawer } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const { setSearchModalOpen } = useUIStore();
  const { settings, currency, setCurrency } = useAdminStore();

  const cartCount = getItemCount();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSearchModalOpen]);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/70 shadow-xs dir-rtl transition-all">
      {/* Top Announcement Bar (Configured dynamically by Super Admin) */}
      {settings.announcement.enabled && (
        <div className="bg-gradient-to-r from-slate-950 via-brand-950 to-slate-950 text-slate-300 text-xs py-1.5 px-4 border-b border-slate-800/80">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 truncate">
              <span className="inline-flex items-center gap-1.5 text-cyan-300 font-medium truncate">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                {settings.announcement.text}
              </span>
              <span className="hidden lg:inline text-slate-600">|</span>
              <span className="hidden lg:inline text-slate-300">
                رقم السجل التجاري الليبي: <span className="font-mono text-cyan-300">{settings.commercialRegister}</span>
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-1 text-slate-400 text-[11px]">
                <Phone className="w-3 h-3 text-cyan-400" />
                <span dir="ltr" className="font-mono font-bold text-white">{settings.phonePrimary}</span>
              </div>

              {/* Currency Selector */}
              <div className="flex items-center gap-1 bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-800 text-[11px]">
                <Coins className="w-3 h-3 text-amber-400" />
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as any)}
                  className="bg-transparent text-white font-bold cursor-pointer focus:outline-none"
                >
                  <option value="LYD" className="bg-slate-900 text-white">الدينار الليبي (د.ل)</option>
                  <option value="USD" className="bg-slate-900 text-white">الدولار ($ USD)</option>
                  <option value="EUR" className="bg-slate-900 text-white">اليورو (€ EUR)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 shrink-0 group">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-brand-600/25 group-hover:scale-105 transition-transform duration-200">
            <span className="font-black text-2xl tracking-tighter">إ</span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-2xl font-black text-slate-900 tracking-tight leading-none group-hover:text-brand-600 transition-colors">
                إقرأ <span className="text-brand-600 font-extrabold text-lg">طبي</span>
              </span>
              <span className="text-[10px] font-black bg-cyan-100 text-cyan-800 px-1.5 py-0.2 rounded border border-cyan-300">
                ليبيا 🇱🇾
              </span>
            </div>
            <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mt-0.5 font-mono">
              IQRAA MEDICAL LIBYA
            </span>
          </div>
        </Link>

        {/* Global Search Bar */}
        <div className="flex-1 max-w-2xl hidden md:block">
          <div 
            onClick={() => setSearchModalOpen(true)}
            className="flex items-center gap-3 px-4 py-2.5 bg-slate-100/90 hover:bg-slate-100 hover:border-brand-300 border border-slate-200/80 rounded-2xl text-slate-400 text-sm cursor-pointer transition-all shadow-xs group"
          >
            <Search className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition-colors" />
            <span className="flex-1 text-right text-xs lg:text-sm text-slate-500 group-hover:text-slate-700 transition-colors">
              ابحث عن أجهزة طبية، قفازات، أدوات جراحة، أجهزة تنفس، أو كود SKU...
            </span>
            <kbd className="hidden lg:inline-block px-2 py-0.5 text-[10px] font-mono font-bold bg-white border border-slate-200 rounded-lg text-slate-500 shadow-2xs">
              Ctrl + K
            </kbd>
          </div>
        </div>

        {/* User Action Controls */}
        <div className="flex items-center gap-2.5">
          {/* Search Trigger for Mobile */}
          <button 
            onClick={() => setSearchModalOpen(true)}
            className="md:hidden p-2.5 text-slate-600 hover:text-brand-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Wishlist Button */}
          <Link
            to="/wishlist"
            className="relative p-2.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-2xl transition-all"
            title="المفضلة"
          >
            <Heart className="w-5 h-5" />
            {wishlistItems.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-in zoom-in-50">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          {/* Cart Drawer Trigger Button */}
          <button
            onClick={toggleDrawer}
            className="relative flex items-center gap-2 px-3.5 py-2 bg-brand-50/80 hover:bg-brand-100 text-brand-700 border border-brand-200/80 rounded-2xl transition-all font-bold text-sm shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5 text-brand-600" />
            <span className="hidden sm:inline">السلة</span>
            <span className="w-5 h-5 bg-brand-600 text-white text-xs font-extrabold rounded-full flex items-center justify-center shadow-xs">
              {cartCount}
            </span>
          </button>

          {/* Auth Profile Dropdown or Login */}
          {isAuthenticated && user ? (
            <Dropdown
              align="left"
              trigger={
                <div className="flex items-center gap-2 p-1.5 hover:bg-slate-100 rounded-2xl transition-colors cursor-pointer border border-transparent hover:border-slate-200">
                  <img
                    src={user.avatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=200&q=80'}
                    alt={user.name}
                    className="w-9 h-9 rounded-xl object-cover border border-slate-200 ring-2 ring-brand-500/20"
                  />
                  <div className="hidden lg:flex flex-col text-right leading-tight">
                    <span className="text-xs font-bold text-slate-800 line-clamp-1">{user.name}</span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      {user.role === 'org_admin' ? 'مؤسسة طبية (B2B)' : user.role === 'super_admin' ? 'مدير النظام السوبر أدمن' : 'حساب طبيب'}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </div>
              }
              items={[
                {
                  id: 'profile',
                  label: 'لوحة حسابي',
                  icon: <UserIcon className="w-4 h-4" />,
                  onClick: () => navigate('/dashboard'),
                },
                ...(user.role === 'org_admin' ? [{
                  id: 'org',
                  label: 'إدارة المنشأة والمصحة (B2B)',
                  icon: <Building2 className="w-4 h-4 text-medical-600" />,
                  onClick: () => navigate('/dashboard/organization'),
                }] : []),
                ...(user.role === 'super_admin' || user.permissions?.includes('all') ? [{
                  id: 'admin',
                  label: 'لوحة التحكم والسيادة (Super Admin)',
                  icon: <SlidersHorizontal className="w-4 h-4 text-purple-600" />,
                  onClick: () => navigate('/admin'),
                }] : []),
                {
                  id: 'logout',
                  label: 'تسجيل الخروج',
                  icon: <LogOut className="w-4 h-4" />,
                  danger: true,
                  onClick: () => {
                    logout();
                    navigate('/login');
                  },
                },
              ]}
            />
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-brand-700 hover:to-brand-600 text-white rounded-2xl font-bold text-xs shadow-sm hover:shadow-md transition-all active:scale-95"
            >
              <UserIcon className="w-4 h-4" />
              <span>تسجيل الدخول</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
