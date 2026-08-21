import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Phone, Lock, Building2, FileText, CheckCircle2 } from 'lucide-react';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { Radio } from '../../../components/ui/Radio';
import { Checkbox } from '../../../components/ui/Checkbox';
import { useAuthStore } from '../../../store/authStore';
import { useUIStore } from '../../../store/uiStore';

const registerSchema = z.object({
  accountType: z.enum(['individual', 'organization']),
  name: z.string().min(3, 'الاسم الكامل مطلوب'),
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  phone: z.string().min(8, 'رقم الجوال مطلوب'),
  password: z.string().min(6, 'كلمة المرور يجب أن لا تقل عن 6 أحرف'),
  confirmPassword: z.string().min(6, 'تأكيد كلمة المرور مطلوب'),
  orgName: z.string().optional(),
  taxNumber: z.string().optional(),
  medicalLicenseNo: z.string().optional(),
  terms: z.boolean().refine(val => val === true, 'يجب الموافقة على الشروط والأحكام'),
}).refine(data => data.password === data.confirmPassword, {
  message: 'كلمتا المرور غير متطابقتين',
  path: ['confirmPassword'],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { registerUser } = useAuthStore();
  const { addToast } = useUIStore();
  const [accountType, setAccountType] = useState<'individual' | 'organization'>('individual');

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      accountType: 'individual',
      terms: true,
    }
  });

  const onSubmit = async (data: RegisterFormValues) => {
    const payload = {
      ...data,
      accountType,
    };

    const result = await registerUser(payload);

    if (result.success) {
      addToast({
        type: 'success',
        title: 'تم إنشاء الحساب بنجاح',
        description: accountType === 'organization' 
          ? 'تم تسجيل طلب الاعتماد للمؤسسة الطبية، أهلاً بك'
          : 'أهلاً بك في منصة إقرأ للتجهيزات الطبية',
      });
      navigate(accountType === 'organization' ? '/dashboard/organization' : '/dashboard');
    } else {
      setError('root', { message: result.message });
      addToast({
        type: 'error',
        title: 'فشل إنشاء الحساب',
        description: result.message || 'حدث خطأ أثناء إنشاء الحساب',
      });
    }
  };

  return (
    <div className="space-y-6 dir-rtl text-right">
      <div className="space-y-1 text-center">
        <h2 className="text-xl font-bold text-slate-900">إنشاء حساب طبي جديد</h2>
        <p className="text-xs text-slate-500">اختر نوع الحساب وأدخل بيانات التوثيق الرسمية</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Account Type Selector */}
        <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 rounded-2xl">
          <button
            type="button"
            onClick={() => setAccountType('individual')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
              accountType === 'individual' ? 'bg-white text-brand-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <User className="w-4 h-4" />
            <span>حساب فردي / طبيب (B2C)</span>
          </button>

          <button
            type="button"
            onClick={() => setAccountType('organization')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
              accountType === 'organization' ? 'bg-white text-medical-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>مؤسسة / مستشفى (B2B)</span>
          </button>
        </div>

        <Input
          label="الاسم الكامل أو اسم المسؤول"
          placeholder="د. سارة الفاضل"
          leftIcon={<User className="w-4 h-4" />}
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          label="البريد الإلكتروني العملي"
          type="email"
          placeholder="doctor@hospital.com"
          leftIcon={<Mail className="w-4 h-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="رقم الجوال والتواصل"
          placeholder="+966 50 123 4567"
          leftIcon={<Phone className="w-4 h-4" />}
          error={errors.phone?.message}
          {...register('phone')}
        />

        {/* Organization Fields if B2B */}
        {accountType === 'organization' && (
          <div className="p-4 bg-medical-50/60 rounded-2xl border border-medical-100 space-y-3">
            <h4 className="text-xs font-extrabold text-medical-900 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-medical-600" />
              بيانات التوثيق للمؤسسة الطبية
            </h4>
            
            <Input
              label="اسم المستشفى / المجمع الطبي"
              placeholder="مستشفى الأمل التخصصي"
              error={errors.orgName?.message}
              {...register('orgName')}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                label="الرقم الضريبي VAT"
                placeholder="300459871200003"
                error={errors.taxNumber?.message}
                {...register('taxNumber')}
              />
              <Input
                label="رقم الرخصة الطبية / السجل"
                placeholder="ML-99824-SA"
                error={errors.medicalLicenseNo?.message}
                {...register('medicalLicenseNo')}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Input
            label="كلمة المرور"
            type="password"
            leftIcon={<Lock className="w-4 h-4" />}
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="تأكيد كلمة المرور"
            type="password"
            leftIcon={<Lock className="w-4 h-4" />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
        </div>

        <Checkbox
          label="أوافق على الشروط والأحكام وسياسة الخصوصية والتوريد الطبي"
          error={errors.terms?.message}
          {...register('terms')}
        />

        <Button
          type="submit"
          variant="medical"
          size="lg"
          isLoading={isSubmitting}
          className="w-full font-bold shadow-md"
        >
          تسجيل وتأكيد الحساب
        </Button>
      </form>

      <div className="text-center pt-4 border-t border-slate-100 text-xs text-slate-600">
        لديك حساب بالفعل؟{' '}
        <Link to="/login" className="text-brand-600 hover:underline font-extrabold">
          سجل الدخول هنا
        </Link>
      </div>
    </div>
  );
};
