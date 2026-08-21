import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Building2, 
  CreditCard, 
  ShieldCheck, 
  Users, 
  FileText, 
  Truck, 
  ArrowLeft, 
  Award,
  CheckCircle2
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { useAuthStore } from '../store/authStore';

export const B2BPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();

  return (
    <div className="space-y-12 dir-rtl text-right">
      <Breadcrumb items={[{ label: 'بوابة التوريد للمستشفيات والمؤسسات (B2B)' }]} />

      {/* Hero Header Banner */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-medical-950 via-slate-900 to-medical-900 text-white p-8 md:p-14 shadow-2xl border border-medical-800">
        <div className="relative z-10 max-w-3xl space-y-6">
          <Badge variant="medical" size="md" className="bg-medical-500/20 text-medical-200 border-medical-500/30">
            <Building2 className="w-4 h-4 text-medical-300" />
            منصة التوريد المباشر للمستشفيات والمجاميع الطبية B2B
          </Badge>

          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
            حلول التوريد والتجهيز الطبي للمؤسسات الصحية بالآجل
          </h1>

          <p className="text-sm md:text-base text-slate-300 leading-relaxed">
            احصل على خط اائتماني مخصص لمستشفاك حتى 250,000 ريال مع ربط فريق المشتريات، الموافقات المتعددة، والفواتير الضريبية الإلكترونية المعتمدة.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              variant="medical"
              size="lg"
              onClick={() => {
                login('b2b');
                navigate('/dashboard/organization');
              }}
              rightIcon={<ArrowLeft className="w-5 h-5" />}
              className="font-bold text-sm shadow-xl"
            >
              تجربة حساب مؤسسة B2B فوري
            </Button>

            <Link to="/register">
              <Button
                variant="outline"
                size="lg"
                className="bg-white/10 hover:bg-white/20 text-white border-white/20 font-bold text-sm"
              >
                تقديم طلب اعتمادات جديد
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 4 Core Pillar Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 bg-white border-slate-200 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-medical-50 text-medical-600 flex items-center justify-center font-bold">
            <CreditCard className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">تسهيلات ائتمانية شهرية</h3>
          <p className="text-xs text-slate-500 leading-relaxed">خطط دفع بالآجل 30 إلى 60 يوماً تناسب الدورة المالية للمستشفى.</p>
        </Card>

        <Card className="p-6 bg-white border-slate-200 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">إدارة أدوار وفريق المشتريات</h3>
          <p className="text-xs text-slate-500 leading-relaxed">تعيين من له صلاحيات تقديم الطلب، ومن له صلاحية الاعتماد النهائي.</p>
        </Card>

        <Card className="p-6 bg-white border-slate-200 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">فواتير ضريبية معتمدة ZATCA</h3>
          <p className="text-xs text-slate-500 leading-relaxed">إصدار آلي للفواتير الضريبية الإلكترونية مع رمز الاستجابة السريع.</p>
        </Card>

        <Card className="p-6 bg-white border-slate-200 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Truck className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">شحن طبي مبرد ومضمون</h3>
          <p className="text-xs text-slate-500 leading-relaxed">أسطول سيارات مجهزة هيدروليكياً بنظام ضبط الحرارة للحفاظ على سلامة الشحنات.</p>
        </Card>
      </div>
    </div>
  );
};
