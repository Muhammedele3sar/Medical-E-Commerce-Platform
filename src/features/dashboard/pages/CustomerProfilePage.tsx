import React from 'react';
import { useForm } from 'react-hook-form';
import { User, Mail, Phone, ShieldCheck, Award } from 'lucide-react';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { useAuthStore } from '../../../store/authStore';
import { useUIStore } from '../../../store/uiStore';

export const CustomerProfilePage: React.FC = () => {
  const { user, setUser } = useAuthStore();
  const { addToast } = useUIStore();

  const { register, handleSubmit } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    }
  });

  const onSubmit = (data: any) => {
    if (user) {
      setUser({ ...user, ...data });
      addToast({
        type: 'success',
        title: 'تم تحديث الملف الشخصي',
        description: 'حُفظت التغييرات بنجاح',
      });
    }
  };

  return (
    <div className="space-y-6 dir-rtl text-right">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">الملف الشخصي والحساب الطبي</h1>
          <p className="text-xs text-slate-500">إدارة معلومات التواصل والترخيص الطبي المعتمد</p>
        </div>
        <Badge variant="medical" size="md">
          {user?.role === 'org_admin' ? 'حساب B2B موثق' : 'طبيب معتمد'}
        </Badge>
      </div>

      <Card className="p-6 bg-white border-slate-200 space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=200&q=80'}
            alt=""
            className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-500 shadow-sm"
          />
          <div>
            <h3 className="text-base font-bold text-slate-900">{user?.name}</h3>
            <span className="text-xs text-slate-500">{user?.email}</span>
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                <ShieldCheck className="w-3.5 h-3.5" />
                حساب موثق SFDA
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                <Award className="w-3.5 h-3.5" />
                {user?.loyaltyPoints || 340} نقطة ولاء
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="الاسم الكامل"
              leftIcon={<User className="w-4 h-4" />}
              {...register('name')}
            />
            <Input
              label="البريد الإلكتروني"
              type="email"
              leftIcon={<Mail className="w-4 h-4" />}
              {...register('email')}
            />
          </div>

          <Input
            label="رقم الجوال والتواصل"
            leftIcon={<Phone className="w-4 h-4" />}
            {...register('phone')}
          />

          <Button type="submit" variant="primary" size="md" className="font-bold">
            حفظ التغييرات
          </Button>
        </form>
      </Card>
    </div>
  );
};
