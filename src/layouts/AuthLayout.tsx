import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ShieldCheck, HeartPulse } from 'lucide-react';
import { ToastContainer } from '../components/ui/Toast';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 dir-rtl font-cairo">
      {/* Background Glow Accents */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/15 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-medical-600/15 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md space-y-6">
        {/* Logo Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-medical-gradient flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-brand-600/40">
              إ
            </div>
            <div className="text-right">
              <h1 className="text-2xl font-black text-white">إقرأ <span className="text-brand-400 font-extrabold">طبي</span></h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">IQRAA Medical Portal</p>
            </div>
          </Link>
        </div>

        {/* Auth Content Card */}
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-white/20">
          <Outlet />
        </div>

        {/* Footer info */}
        <div className="text-center space-y-2 text-xs text-slate-400">
          <div className="flex items-center justify-center gap-1 text-emerald-400 font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>بوابة موثقة ومحمية للتوريد الطبي المعتمد</span>
          </div>
          <p>© 2026 منصة إقرأ الطبية - جميع الحقوق محفوظة</p>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
};
