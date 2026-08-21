import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, LogIn, ShieldAlert } from 'lucide-react';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { useAuthStore } from '../../../store/authStore';
import { useUIStore } from '../../../store/uiStore';

const loginSchema = z.object({
  email: z.string().min(1, 'يرجى إدخال البريد الإلكتروني').email('البريد الإلكتروني غير صحيح'),
  password: z.string().min(6, 'كلمة المرور يجب أن لا تقل عن 6 أحرف'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginWithCredentials } = useAuthStore();
  const { addToast } = useUIStore();

  const searchParams = new URLSearchParams(location.search);
  const redirectParam = searchParams.get('redirect');
  const fromState = location.state?.from?.pathname;
  const isAdminRequired = location.state?.adminRequired;

  const { register, handleSubmit, setValue, setError, formState: { errors, isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: isAdminRequired ? 'admin@iqraa.com' : '',
      password: isAdminRequired ? '' : '',
    }
  });

  const onSubmit = async (data: LoginFormValues) => {
    const result = await loginWithCredentials(data.email, data.password);

    if (result.success) {
      addToast({
        type: 'success',
        title: 'تم تسجيل الدخول بنجاح',
        description: 'أهلاً بك مجدداً في منصة إقرأ الطبية',
      });

      if (result.role === 'super_admin' || result.role === 'admin') {
        navigate('/admin');
      } else {
        // Redirect back to origin page or checkout
        const destination = redirectParam || fromState || '/dashboard';
        navigate(destination, { replace: true });
      }
    } else {
      setError('root', { message: result.message });
      addToast({
        type: 'error',
        title: 'فشل تسجيل الدخول',
        description: result.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
      });
    }
  };

  return (
    <div className="space-y-6 dir-rtl text-right">
      {isAdminRequired && (
        <div className="p-3.5 bg-purple-50 border border-purple-200 rounded-2xl flex items-start gap-2.5 text-xs text-purple-900">
          <ShieldAlert className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">لوحة الإدارة مخصصة لحسابات الأدمن فقط</p>
            <p className="text-[11px] text-purple-700">تم تجهيز بيانات حساب الأدمن (admin@iqraa.med) للمتابعة.</p>
          </div>
        </div>
      )}

      <div className="space-y-1 text-center">
        <h2 className="text-xl font-bold text-slate-900">تسجيل الدخول للمنصة</h2>
        <p className="text-xs text-slate-500">أدخل بيانات حسابك الطبي المعتمد للوصول للخدمات</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="البريد الإلكتروني"
          type="email"
          leftIcon={<Mail className="w-4 h-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="كلمة المرور"
          type="password"
          leftIcon={<Lock className="w-4 h-4" />}
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex items-center justify-between text-xs">
          <Link to="/forgot-password" className="text-brand-600 hover:underline font-semibold">
            نسيت كلمة المرور؟
          </Link>
        </div>

        <Button
          type="submit"
          variant="medical"
          size="lg"
          isLoading={isSubmitting}
          className="w-full font-bold shadow-md"
          rightIcon={<LogIn className="w-4 h-4" />}
        >
          دخول الحساب
        </Button>
      </form>

      <div className="text-center pt-4 border-t border-slate-100 text-xs text-slate-600">
        ليس لديك حساب بعد؟{' '}
        <Link to="/register" className="text-brand-600 hover:underline font-extrabold">
          أنشئ حسابك الطبي الآن
        </Link>
      </div>
    </div>
  );
};
