import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { Button } from '../ui/Button';

interface ThreeDSecureModalProps {
  isOpen: boolean;
  amount: number;
  cardNumber: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export const ThreeDSecureModal: React.FC<ThreeDSecureModalProps> = ({
  isOpen,
  amount,
  cardNumber,
  onSuccess,
  onCancel,
}) => {
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(120);

  useEffect(() => {
    if (!isOpen) return;
    setOtp('123456'); // Pre-fill mock OTP for convenience
    setCountdown(120);
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  const maskedCard = cardNumber ? `•••• ${cardNumber.slice(-4)}` : '•••• 4584';

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 4) {
      setError('يرجى إدخال رمز التحقق بشكل صحيح');
      return;
    }

    setIsLoading(true);
    setError(null);

    setTimeout(() => {
      setIsLoading(false);
      onSuccess();
    }, 1000);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs dir-rtl text-right">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header with Bank / Mada Logo Simulation */}
        <div className="bg-gradient-to-r from-emerald-700 via-brand-700 to-emerald-800 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-black">التحقق الأمني الموحد (3D Secure)</h3>
              <span className="text-[11px] text-emerald-100">شبكة المدفوعات السعودية Mada / Visa</span>
            </div>
          </div>
          <button 
            onClick={onCancel}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleVerify} className="p-6 space-y-5">
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">المتجر الطبي:</span>
              <span className="font-bold text-slate-800">منصة إقرأ الطبية للتجهيزات</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">المبلغ المطلوب خصمه:</span>
              <span className="font-black text-emerald-700">{amount.toLocaleString()} د.ل</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">البطاقة المستخدمة:</span>
              <span className="font-mono font-bold text-slate-800" dir="ltr">{maskedCard}</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 block">
              رمز التحقق لمرة واحدة (OTP) المرسل لهاتفك:
            </label>
            <p className="text-[11px] text-slate-500">
              تم إرسال رمز التحقق برسالة نصية SMS إلى رقم جوالك المسجل لدى البنك.
            </p>

            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="123456"
              maxLength={6}
              className="w-full text-center text-2xl font-mono tracking-widest font-black py-3 px-4 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-hidden bg-slate-50"
              autoFocus
            />

            {error && (
              <span className="text-xs font-bold text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {error}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>صلاحية الرمز: <strong className="font-mono text-slate-800">{formatTime(countdown)}</strong></span>
            <button
              type="button"
              disabled={countdown > 0}
              onClick={() => setCountdown(120)}
              className={`font-bold ${countdown === 0 ? 'text-brand-600 hover:underline' : 'text-slate-400'}`}
            >
              إعادة إرسال الرمز
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onCancel}
            >
              إلغاء العملية
            </Button>

            <Button
              type="submit"
              variant="medical"
              size="md"
              isLoading={isLoading}
              className="font-bold shadow-md"
            >
              تأكيد الدفع
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
