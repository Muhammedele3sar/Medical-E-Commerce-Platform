import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Truck, 
  Clock, 
  Headphones, 
  MessageSquare, 
  Mail, 
  Phone, 
  MapPin,
  Lock,
  Award
} from 'lucide-react';
import { useAdminStore } from '../../store/adminStore';

export const Footer: React.FC = () => {
  const { settings } = useAdminStore();

  return (
    <footer className="bg-slate-950 text-slate-400 pt-14 pb-8 dir-rtl border-t border-slate-800">
      {/* Trust Badges Row */}
      <div className="max-w-7xl mx-auto px-4 mb-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-6 bg-slate-900/90 rounded-3xl border border-slate-800 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">ترخيص وزارة الصحة الليبية</h4>
              <p className="text-xs text-slate-400 mt-0.5">معتمد من مركز الرقابة على الأغذية والأدوية</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0 border border-cyan-500/20">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">شحن طبي مبرد لكافة المدن</h4>
              <p className="text-xs text-slate-400 mt-0.5">توصيل لطرابلس، بنغازي، مصراتة والجنوب</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">ضمان الصيانة والقطع الأصلية</h4>
              <p className="text-xs text-slate-400 mt-0.5">ضمان معتمد سنتين مع توفر مهندسين محليين</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0 border border-purple-500/20">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">دعم المصحات والأطباء 24/7</h4>
              <p className="text-xs text-slate-400 mt-0.5">استجابة سريعة لطلبات التوريد والمناقصات</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
        {/* Col 1: About */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-cyan-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-brand-600/30">
              إ
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-white">إقرأ <span className="text-cyan-400 font-extrabold text-base">طبي</span></span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">دولة ليبيا 🇱🇾</span>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-400 max-w-md">
            {settings.tagline || 'المنصة الطبية الرائدة في تزويد المستشفيات والمصحات والصيدليات الليبية بأحدث المعدات والأجهزة الطبية والمستلزمات المعقمة ذات المعايير الدولية.'}
          </p>

          <div className="pt-2 space-y-2 text-xs">
            <div className="flex items-start gap-2 text-slate-300">
              <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>المقر الرئيسي: {settings.mainAddressTripoli}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
              <span dir="ltr" className="font-mono font-bold text-white">{settings.phonePrimary} | {settings.phoneLandline}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>{settings.contactEmail}</span>
            </div>
          </div>
        </div>

        {/* Col 2: Categories */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white border-r-2 border-cyan-400 pr-2">الأقسام الطبية</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/products?category=diagnostic-devices" className="hover:text-cyan-300 transition-colors">أجهزة التشخيص والمراقبة</Link></li>
            <li><Link to="/products?category=medical-disposables" className="hover:text-cyan-300 transition-colors">المستلزمات المستهلكة والضمادات</Link></li>
            <li><Link to="/products?category=surgical-instruments" className="hover:text-cyan-300 transition-colors">أدوات الجراحة والتعقيم</Link></li>
            <li><Link to="/products?category=hospital-furniture" className="hover:text-cyan-300 transition-colors">تجهيزات العيادات والمستشفيات</Link></li>
            <li><Link to="/products?category=pharmaceuticals" className="hover:text-cyan-300 transition-colors">المستحضرات الدوائية والوريدية</Link></li>
          </ul>
        </div>

        {/* Col 3: Customer Services */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white border-r-2 border-cyan-400 pr-2">خدمات المؤسسات والعيادات</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/dashboard" className="hover:text-cyan-300 transition-colors">لوحة تحكم الحساب والطلبات</Link></li>
            <li><Link to="/b2b" className="hover:text-cyan-300 transition-colors">بوابة المصحات وطلب الائتمان B2B</Link></li>
            <li><Link to="/loyalty" className="hover:text-cyan-300 transition-colors">برنامج مكافآت نقاط إقرأ</Link></li>
            <li><Link to="/orders" className="hover:text-cyan-300 transition-colors">تتبع الشحنات بالمدن الليبية</Link></li>
            <li><a href={`https://wa.me/${settings.phonePrimary.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="hover:text-emerald-400 flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              <span>محادثة واتساب المباشرة</span>
            </a></li>
          </ul>
        </div>

        {/* Col 4: Corporate Info & Legal */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-white border-r-2 border-cyan-400 pr-2">التراخيص والاعتمادات بليبيا</h4>
          <ul className="space-y-2 text-xs">
            <li><span className="text-slate-300">السجل التجاري الليبي: <span className="font-mono text-cyan-300">{settings.commercialRegister}</span></span></li>
            <li><span className="text-slate-300">رخصة وزارة الصحة: <span className="font-mono text-emerald-300">{settings.healthMinistryLicense}</span></span></li>
            <li><span className="text-slate-300">ترخيص مركز الرقابة: <span className="font-mono text-slate-200">{settings.fdclLicense}</span></span></li>
            <li><span className="text-slate-300">الرقم الضريبي: <span className="font-mono text-slate-200">{settings.taxNumber}</span></span></li>
          </ul>
        </div>
      </div>

      {/* Bottom Sub-footer */}
      <div className="max-w-7xl mx-auto px-4 pt-6 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <p className="text-slate-500 text-center md:text-right">
          جميع الحقوق محفوظة © {new Date().getFullYear()} منصة إقرأ للتجهيزات الطبية بليبيا (IQRAA Medical Platform Libya).
        </p>

        <div className="flex flex-wrap items-center gap-4 text-slate-400">
          <span className="flex items-center gap-1 text-[11px]">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            تشفير بنكي آمن 256-bit SSL
          </span>
          <div className="flex flex-wrap items-center gap-1.5 font-bold text-slate-300 text-[11px]">
            <span className="px-2 py-0.5 bg-slate-900 rounded border border-slate-700 text-red-400 font-sans">سداد Sadad</span>
            <span className="px-2 py-0.5 bg-slate-900 rounded border border-slate-700 text-blue-400 font-sans">موبي كاش MobiCash</span>
            <span className="px-2 py-0.5 bg-slate-900 rounded border border-slate-700 text-emerald-400 font-sans">تداول Tadawul</span>
            <span className="px-2 py-0.5 bg-slate-900 rounded border border-slate-700 text-amber-400 font-sans">إدفع لي Edfa3ly</span>
            <span className="px-2 py-0.5 bg-slate-900 rounded border border-slate-700 text-cyan-300 font-sans">بطاقة محلية (نمو)</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
