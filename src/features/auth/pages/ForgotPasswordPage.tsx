import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubmitted(true);
    }
  };

  return (
    <div className="space-y-6 dir-rtl text-right">
      <div className="space-y-1 text-center">
        <h2 className="text-xl font-bold text-slate-900">استعادة كلمة المرور</h2>
        <p className="text-xs text-slate-500">أدخل بريدك الإلكتروني المسجل لإرسال رابط الاستعادة</p>
      </div>

      {isSubmitted ? (
        <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-200 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">تم إرسال رابط الاستعادة</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            تم إرسال تعليمات إعادة تعيين كلمة المرور إلى البريد <span className="font-bold text-slate-900">{email}</span>. يرجى مراجعة صندوق الوارد.
          </p>
          <Link to="/login">
            <Button variant="outline" size="sm" className="w-full mt-2">
              العودة لصفحة الدخول
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="البريد الإلكتروني المسجل"
            type="email"
            placeholder="doctor@example.com"
            leftIcon={<Mail className="w-4 h-4" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Button type="submit" variant="medical" size="lg" className="w-full font-bold">
            إرسال رابط الاستعادة
          </Button>

          <div className="text-center pt-2">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-brand-600 font-semibold">
              <ArrowRight className="w-3.5 h-3.5" />
              العودة إلى تسجيل الدخول
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};
