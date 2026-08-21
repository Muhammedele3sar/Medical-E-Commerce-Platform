import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '../ui/Button';

interface ApplePayButtonProps {
  totalAmount: number;
  onSuccess: (details: { transactionId: string }) => void;
}

export const ApplePayButton: React.FC<ApplePayButtonProps> = ({
  totalAmount,
  onSuccess,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleApplePayClick = () => {
    setIsAuthenticating(true);
    // Simulate Apple Pay FaceID / TouchID biometric prompt
    setTimeout(() => {
      setIsAuthenticating(false);
      setIsProcessing(true);
      setTimeout(() => {
        setIsProcessing(false);
        onSuccess({ transactionId: `APAY-TX-${Date.now()}` });
      }, 1200);
    }, 1500);
  };

  return (
    <div className="p-4 bg-slate-900 text-white rounded-2xl border border-slate-800 space-y-3 text-right dir-rtl">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-300">الدفع السريع المعتمد</span>
        <span className="text-xs font-black tracking-wider text-white">Apple Pay</span>
      </div>

      <p className="text-xs text-slate-400">
        أكمل عملية الشراء الطبية بأمان تام باستخدام Face ID أو Touch ID بدون الحاجة لإدخال بيانات البطاقة يدوياً.
      </p>

      {isAuthenticating ? (
        <div className="p-4 bg-slate-800 rounded-xl border border-slate-700 text-center space-y-2 animate-pulse">
          <div className="w-10 h-10 rounded-full border-2 border-brand-400 border-t-transparent animate-spin mx-auto" />
          <span className="text-xs font-bold text-white block">جاري المصادقة عبر Face ID / Touch ID...</span>
        </div>
      ) : (
        <button
          type="button"
          disabled={isProcessing}
          onClick={handleApplePayClick}
          className="w-full py-3.5 px-4 bg-white text-black hover:bg-slate-100 active:scale-[0.99] rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-black" />
              <span>جاري معالجة {totalAmount.toLocaleString()} د.ل...</span>
            </>
          ) : (
            <>
              <span>الدفع بواسطة</span>
              <span className="font-sans text-base">Pay</span>
              <span className="text-xs font-bold font-mono">({totalAmount.toLocaleString()} د.ل)</span>
            </>
          )}
        </button>
      )}

      <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span>مشفر ومحمي عبر Secure Enclave</span>
      </div>
    </div>
  );
};
