import React from 'react';
import { Building2, FileCheck, AlertTriangle, ShieldCheck, Clock } from 'lucide-react';
import { Input } from '../ui/Input';
import { Organization } from '../../types/user';

interface B2BCreditPaymentFormProps {
  organization: Organization;
  totalAmount: number;
  poNumber: string;
  signatoryName: string;
  invoiceTerms: '30' | '60' | '90';
  onFieldChange: (fields: { poNumber?: string; signatoryName?: string; invoiceTerms?: '30' | '60' | '90' }) => void;
}

export const B2BCreditPaymentForm: React.FC<B2BCreditPaymentFormProps> = ({
  organization,
  totalAmount,
  poNumber,
  signatoryName,
  invoiceTerms,
  onFieldChange,
}) => {
  const availableCredit = organization.creditLimit - organization.usedCredit;
  const isCreditSufficient = availableCredit >= totalAmount;

  return (
    <div className="p-4 bg-medical-50/70 rounded-2xl border border-medical-200 space-y-4 text-right dir-rtl">
      <div className="flex items-center justify-between pb-3 border-b border-medical-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-medical-600 text-white flex items-center justify-center">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-medical-950">{organization.name}</h4>
            <span className="text-[10px] text-medical-700">حساب مشتريات معتمد B2B - السجل: {organization.commercialRegister}</span>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-black border border-emerald-300">
          معتمد للتسهيلات الائتمانية
        </span>
      </div>

      {/* Credit Status Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-center">
          <span className="text-[10px] text-slate-500 block">سقف الائتمان الكلي:</span>
          <span className="text-xs font-black text-slate-900 mt-0.5 block">{organization.creditLimit.toLocaleString()} د.ل</span>
        </div>

        <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-center">
          <span className="text-[10px] text-slate-500 block">المستخدم حالياً:</span>
          <span className="text-xs font-bold text-amber-700 mt-0.5 block">{organization.usedCredit.toLocaleString()} د.ل</span>
        </div>

        <div className={`p-2.5 rounded-xl border text-center ${
          isCreditSufficient 
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900' 
            : 'bg-red-50 border-red-300 text-red-900'
        }`}>
          <span className="text-[10px] font-bold block">الرصيد المتاح للطلب:</span>
          <span className="text-xs font-black mt-0.5 block">{availableCredit.toLocaleString()} د.ل</span>
        </div>
      </div>

      {!isCreditSufficient && (
        <div className="p-3 bg-red-100 border border-red-300 rounded-xl text-red-800 text-xs flex items-center gap-2 font-bold">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>تنبيه: قيمة الطلب ({totalAmount.toLocaleString()} د.ل) تتجاوز الرصيد الائتماني المتاح. يرجى سداد فواتير سابقة أو استخدام بطاقة بنكية.</span>
        </div>
      )}

      {/* Form Fields for PO and Terms */}
      <div className="space-y-3 pt-2 border-t border-medical-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Input
            label="رقم أمر الشراء الرسمي (PO Number)"
            placeholder="PO-2026-MED-998"
            value={poNumber}
            onChange={(e) => onFieldChange({ poNumber: e.target.value })}
            leftIcon={<FileCheck className="w-4 h-4 text-slate-400" />}
          />

          <Input
            label="اسم المسؤول المفوض بالاعتماد"
            placeholder="مدير المشتريات / الصيدلية"
            value={signatoryName}
            onChange={(e) => onFieldChange({ signatoryName: e.target.value })}
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-medical-600" />
            مدة استحقاق الفاتورة الآجلة:
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { days: '30', label: '30 يوماً صافي' },
              { days: '60', label: '60 يوماً صافي' },
              { days: '90', label: '90 يوماً صافي' },
            ].map((term) => (
              <button
                key={term.days}
                type="button"
                onClick={() => onFieldChange({ invoiceTerms: term.days as any })}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                  invoiceTerms === term.days
                    ? 'bg-medical-700 text-white border-medical-800 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {term.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
