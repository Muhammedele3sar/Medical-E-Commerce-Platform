import React from 'react';
import { Calendar, CheckCircle, Sparkles, HelpCircle } from 'lucide-react';
import { Badge } from '../ui/Badge';

interface BNPLInstallmentViewProps {
  totalAmount: number;
  provider: 'tabby' | 'tamara';
  onProviderChange?: (provider: 'tabby' | 'tamara') => void;
}

export const BNPLInstallmentView: React.FC<BNPLInstallmentViewProps> = ({
  totalAmount,
  provider,
  onProviderChange,
}) => {
  const installment = (totalAmount / 4).toFixed(2);

  const getDueDate = (monthsToAdd: number) => {
    const d = new Date();
    d.setMonth(d.getMonth() + monthsToAdd);
    return d.toLocaleDateString('ar-SA', { month: 'long', day: 'numeric' });
  };

  return (
    <div className="p-4 bg-slate-50/90 rounded-2xl border border-slate-200 space-y-4 text-right dir-rtl">
      {/* Provider Selector */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onProviderChange && onProviderChange('tabby')}
          className={`p-3 rounded-xl border text-center transition-all ${
            provider === 'tabby'
              ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-500/20 shadow-xs'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 font-black text-sm text-emerald-800">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            تابي Tabby
          </div>
          <span className="text-[11px] text-slate-500 block mt-0.5">قسمها على 4 دفعات بدون فوائد</span>
        </button>

        <button
          type="button"
          onClick={() => onProviderChange && onProviderChange('tamara')}
          className={`p-3 rounded-xl border text-center transition-all ${
            provider === 'tamara'
              ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-500/20 shadow-xs'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 font-black text-sm text-amber-800">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            تمارا Tamara
          </div>
          <span className="text-[11px] text-slate-500 block mt-0.5">سدد على 4 دفعات ميسرة 0% فوائد</span>
        </button>
      </div>

      {/* 4 Installments Timeline */}
      <div className="space-y-2 pt-2 border-t border-slate-200">
        <div className="flex items-center justify-between text-xs text-slate-700 font-bold">
          <span>جدول الأقساط الشهرية:</span>
          <Badge variant="success" size="sm">
            <Sparkles className="w-3 h-3 ml-1" />
            متوافق مع الشريعة الإسلامية 100%
          </Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {/* Payment 1 */}
          <div className="p-2.5 bg-white rounded-xl border border-brand-200 text-center shadow-2xs">
            <span className="text-[10px] font-bold text-brand-600 block">الدفعة 1 (اليوم)</span>
            <span className="text-sm font-black text-slate-900 block mt-0.5">{installment} د.ل</span>
            <span className="text-[9px] text-slate-400 block mt-0.5">عند إتمام الطلب</span>
          </div>

          {/* Payment 2 */}
          <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-center">
            <span className="text-[10px] font-bold text-slate-500 block">الدفعة 2</span>
            <span className="text-sm font-black text-slate-900 block mt-0.5">{installment} د.ل</span>
            <span className="text-[9px] text-slate-400 block mt-0.5">{getDueDate(1)}</span>
          </div>

          {/* Payment 3 */}
          <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-center">
            <span className="text-[10px] font-bold text-slate-500 block">الدفعة 3</span>
            <span className="text-sm font-black text-slate-900 block mt-0.5">{installment} د.ل</span>
            <span className="text-[9px] text-slate-400 block mt-0.5">{getDueDate(2)}</span>
          </div>

          {/* Payment 4 */}
          <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-center">
            <span className="text-[10px] font-bold text-slate-500 block">الدفعة 4</span>
            <span className="text-sm font-black text-slate-900 block mt-0.5">{installment} د.ل</span>
            <span className="text-[9px] text-slate-400 block mt-0.5">{getDueDate(3)}</span>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-1">
        <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        سيتم توجيهك لخدمة {provider === 'tabby' ? 'تابي' : 'تمارا'} للمصادقة عبر رقم الجوال المسجل في أبشر.
      </p>
    </div>
  );
};
