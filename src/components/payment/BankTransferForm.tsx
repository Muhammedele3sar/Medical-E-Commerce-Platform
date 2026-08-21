import React, { useState } from 'react';
import { Building2, Copy, Check, Upload, FileText, AlertCircle, ShieldCheck } from 'lucide-react';
import { Input } from '../ui/Input';

interface BankTransferFormProps {
  selectedBank: string;
  senderName: string;
  transferReference: string;
  receiptFile: string | null;
  onBankChange: (bank: string) => void;
  onFieldChange: (fields: { senderName?: string; transferReference?: string; receiptFile?: string | null }) => void;
}

const SAUDI_BANKS = [
  {
    id: 'rajhi',
    name: 'مصرف الراجحي (Al Rajhi Bank)',
    accountName: 'شركة إقرأ لتجارة المستلزمات الطبية ذ.م.م',
    accountNumber: '445000012345678',
    iban: 'SA4480000445000012345678',
    color: 'border-blue-500 bg-blue-50/40 text-blue-900',
  },
  {
    id: 'snb',
    name: 'البنك الأهلي السعودي (SNB AlAhli)',
    accountName: 'شركة إقرأ للتجهيزات والسلع الطبية',
    accountNumber: '101000987654321',
    iban: 'SA0310000010100098765432',
    color: 'border-emerald-500 bg-emerald-50/40 text-emerald-900',
  },
  {
    id: 'riyad',
    name: 'بنك الرياض (Riyad Bank)',
    accountName: 'شركة إقرأ لتجارة الأدوية والمستلزمات',
    accountNumber: '220000554433221',
    iban: 'SA2020000022000055443322',
    color: 'border-amber-500 bg-amber-50/40 text-amber-900',
  },
];

export const BankTransferForm: React.FC<BankTransferFormProps> = ({
  selectedBank,
  senderName,
  transferReference,
  receiptFile,
  onBankChange,
  onFieldChange,
}) => {
  const [copiedIban, setCopiedIban] = useState<string | null>(null);

  const activeBank = SAUDI_BANKS.find(b => b.id === selectedBank) || SAUDI_BANKS[0];

  const handleCopy = (iban: string) => {
    navigator.clipboard.writeText(iban);
    setCopiedIban(iban);
    setTimeout(() => setCopiedIban(null), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create local preview URL
      const url = URL.createObjectURL(file);
      onFieldChange({ receiptFile: url });
    }
  };

  return (
    <div className="p-4 bg-slate-50/90 rounded-2xl border border-slate-200 space-y-4 text-right dir-rtl">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <Building2 className="w-4 h-4 text-brand-600" />
          الحسابات البنكية الرسمية المعتمدة لشركة إقرأ الطبية
        </span>
      </div>

      {/* Bank Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {SAUDI_BANKS.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => onBankChange(b.id)}
            className={`p-3 rounded-xl border text-right transition-all ${
              selectedBank === b.id
                ? 'border-brand-600 bg-brand-50/60 shadow-xs'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <span className="font-bold text-xs text-slate-900 block">{b.name}</span>
            <span className="text-[10px] text-slate-500 font-mono block mt-1">حساب تجاري رسمي</span>
          </button>
        ))}
      </div>

      {/* Active Bank Details Card */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3">
        <div className="flex justify-between items-start text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">اسم المستفيد:</span>
            <span className="font-bold text-slate-800">{activeBank.accountName}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">رقم الحساب:</span>
            <span className="font-mono font-bold text-slate-800">{activeBank.accountNumber}</span>
          </div>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold text-slate-400 block">رقم الآيبان الدولي (IBAN):</span>
            <span className="font-mono font-black text-xs text-slate-900 tracking-wider" dir="ltr">
              {activeBank.iban}
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(activeBank.iban)}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-brand-600 text-white rounded-lg text-xs font-bold hover:bg-brand-700 transition-colors shrink-0"
          >
            {copiedIban === activeBank.iban ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ IBAN</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Verification & Receipt Upload Form */}
      <div className="space-y-3 pt-2 border-t border-slate-200">
        <span className="text-xs font-bold text-slate-800 block">بيانات الحوالة وإرفاق الإيصال:</span>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Input
            label="اسم صاحب الحساب المحوِّل"
            placeholder="د. أحمد محمود"
            value={senderName}
            onChange={(e) => onFieldChange({ senderName: e.target.value })}
          />

          <Input
            label="الرقم المرجعي للحوالة البنكية (اختياري)"
            placeholder="REF-98765432"
            value={transferReference}
            onChange={(e) => onFieldChange({ transferReference: e.target.value })}
          />
        </div>

        {/* File Upload Box */}
        <div className="p-4 bg-white rounded-xl border-2 border-dashed border-slate-300 text-center space-y-2 hover:border-brand-500 transition-colors">
          {receiptFile ? (
            <div className="flex items-center justify-between p-2 bg-emerald-50 rounded-lg border border-emerald-200 text-xs">
              <div className="flex items-center gap-2 text-emerald-800 font-bold">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>تم إرفاق صورة إيصال التحويل بنجاح</span>
              </div>
              <button
                type="button"
                onClick={() => onFieldChange({ receiptFile: null })}
                className="text-red-600 hover:underline font-bold text-xs"
              >
                حذف
              </button>
            </div>
          ) : (
            <label className="cursor-pointer block">
              <Upload className="w-6 h-6 text-slate-400 mx-auto" />
              <span className="text-xs font-bold text-slate-700 block mt-1">
                اضغط هنا لرفع صورة إيصال التحويل البنكي (JPG / PNG / PDF)
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">الحد الأقصى 5 ميجابايت</span>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
          )}
        </div>
      </div>
    </div>
  );
};
