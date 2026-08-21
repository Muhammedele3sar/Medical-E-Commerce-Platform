import React from 'react';
import { CreditCard, Lock, ShieldCheck, Calendar, User } from 'lucide-react';
import { Input } from '../ui/Input';

interface CardPaymentFormProps {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cvv: string;
  onChange: (fields: { cardNumber?: string; cardHolder?: string; expiryDate?: string; cvv?: string }) => void;
  errors?: { [key: string]: string | undefined };
}

export const CardPaymentForm: React.FC<CardPaymentFormProps> = ({
  cardNumber,
  cardHolder,
  expiryDate,
  cvv,
  onChange,
  errors = {},
}) => {
  // Detect card brand based on prefix
  const getCardBrand = (num: string) => {
    const clean = num.replace(/\s+/g, '');
    if (/^4/.test(clean)) return 'visa';
    if (/^5[1-5]/.test(clean)) return 'mastercard';
    if (/^(588845|457865|968208|636120|968201|417633|484783|588846|440647|440795|446404|457997|458456)/.test(clean)) return 'mada';
    return 'mada'; // Default to Saudi Mada
  };

  const brand = getCardBrand(cardNumber);

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '').substring(0, 16);
    const parts = [];
    for (let i = 0; i < v.length; i += 4) {
      parts.push(v.substring(i, i + 4));
    }
    return parts.join(' ');
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/[^0-9]/gi, '').substring(0, 4);
    if (v.length >= 2) {
      return `${v.substring(0, 2)}/${v.substring(2, 4)}`;
    }
    return v;
  };

  return (
    <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200 space-y-4 text-right dir-rtl">
      {/* Brand Badges Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          بوابة دفع آمنة ومشفرة (PCI-DSS & SFDA Compliant)
        </span>
        <div className="flex items-center gap-2">
          {/* Mada Badge */}
          <span className={`px-2 py-0.5 rounded text-[10px] font-black border transition-all ${
            brand === 'mada' 
              ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs' 
              : 'bg-white text-emerald-700 border-slate-200 opacity-70'
          }`}>
            مدى Mada
          </span>
          {/* Visa Badge */}
          <span className={`px-2 py-0.5 rounded text-[10px] font-black border transition-all ${
            brand === 'visa' 
              ? 'bg-blue-600 text-white border-blue-700 shadow-xs' 
              : 'bg-white text-blue-700 border-slate-200 opacity-70'
          }`}>
            VISA
          </span>
          {/* Mastercard Badge */}
          <span className={`px-2 py-0.5 rounded text-[10px] font-black border transition-all ${
            brand === 'mastercard' 
              ? 'bg-orange-600 text-white border-orange-700 shadow-xs' 
              : 'bg-white text-orange-700 border-slate-200 opacity-70'
          }`}>
            Mastercard
          </span>
        </div>
      </div>

      {/* Inputs */}
      <div className="space-y-3">
        <Input
          label="رقم البطاقة"
          placeholder="0000 0000 0000 0000"
          value={cardNumber}
          onChange={(e) => onChange({ cardNumber: formatCardNumber(e.target.value) })}
          error={errors.cardNumber}
          leftIcon={<CreditCard className="w-4 h-4 text-slate-400" />}
          dir="ltr"
          className="font-mono text-left tracking-wider"
          maxLength={19}
        />

        <Input
          label="اسم حامل البطاقة (كما هو مدون على البطاقة)"
          placeholder="AHMED M ALSAEED"
          value={cardHolder}
          onChange={(e) => onChange({ cardHolder: e.target.value.toUpperCase() })}
          error={errors.cardHolder}
          leftIcon={<User className="w-4 h-4 text-slate-400" />}
          dir="ltr"
          className="font-mono uppercase text-left"
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="تاريخ الانتهاء (MM/YY)"
            placeholder="MM/YY"
            value={expiryDate}
            onChange={(e) => onChange({ expiryDate: formatExpiry(e.target.value) })}
            error={errors.expiryDate}
            leftIcon={<Calendar className="w-4 h-4 text-slate-400" />}
            dir="ltr"
            className="font-mono text-center tracking-widest"
            maxLength={5}
          />

          <Input
            label="رمز الأمان (CVV)"
            placeholder="123"
            type="password"
            value={cvv}
            onChange={(e) => onChange({ cvv: e.target.value.replace(/[^0-9]/g, '').substring(0, 4) })}
            error={errors.cvv}
            leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
            dir="ltr"
            className="font-mono text-center"
            maxLength={4}
          />
        </div>
      </div>
    </div>
  );
};
