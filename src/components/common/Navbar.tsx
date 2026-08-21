import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Building2, 
  Award, 
  Activity, 
  Stethoscope, 
  Scissors, 
  Bed, 
  LayoutDashboard
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { clsx } from 'clsx';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuthStore();
  const currentUrl = location.pathname + location.search;

  const navLinks = [
    { label: 'الرئيسية', path: '/' },
    { label: 'جميع المنتجات الطبية', path: '/products' },
    { label: 'أجهزة التشخيص', path: '/products?category=diagnostic-devices', icon: <Activity className="w-4 h-4 text-cyan-500" /> },
    { label: 'المستلزمات المستهلكة', path: '/products?category=medical-disposables', icon: <Stethoscope className="w-4 h-4 text-blue-500" /> },
    { label: 'أدوات الجراحة', path: '/products?category=surgical-instruments', icon: <Scissors className="w-4 h-4 text-indigo-500" /> },
    { label: 'تجهيزات العيادات', path: '/products?category=hospital-furniture', icon: <Bed className="w-4 h-4 text-sky-500" /> },
    { label: 'برنامج الولاء', path: '/loyalty', icon: <Award className="w-4 h-4 text-amber-500" /> },
  ];

  return (
    <nav className="bg-white/80 backdrop-blur-xs border-b border-slate-200/60 text-slate-700 text-xs font-bold dir-rtl">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between overflow-x-auto no-scrollbar gap-4">
        <div className="flex items-center gap-1.5 py-1.5 whitespace-nowrap">
          {navLinks.map((link) => {
            const isActive = link.path === '/products' 
              ? location.pathname === '/products' && !location.search
              : currentUrl === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={clsx(
                  "flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all duration-200 text-xs",
                  isActive
                    ? 'bg-brand-50 text-brand-700 font-extrabold shadow-2xs border border-brand-200/60'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                )}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>

        {/* B2B & Admin Quick Action Pill */}
        <div className="flex items-center gap-2 py-1.5 shrink-0">
          <Link
            to="/b2b"
            className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-brand-600 to-medical-500 hover:from-brand-700 hover:to-medical-600 text-white rounded-xl font-bold shadow-sm shadow-brand-600/20 transition-all active:scale-95 text-xs"
          >
            <Building2 className="w-4 h-4" />
            <span>بوابة التوريد للمستشفيات (B2B)</span>
          </Link>

          {(user?.role === 'super_admin' || user?.permissions?.includes('all')) && (
            <Link
              to="/admin"
              className="flex items-center gap-1.5 px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl font-bold transition-all text-xs active:scale-95"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>لوحة الأدمن</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};
