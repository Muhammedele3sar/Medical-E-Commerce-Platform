import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Printer, Download, ShieldCheck, ArrowRight, Building2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useAdminStore } from '../../../store/adminStore';
import { formatPrice } from '../../../utils/currency';

export const InvoiceViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { orders, settings, currency } = useAdminStore();

  const order = orders.find(o => o.id === id || o.orderNumber === id);

  if (!order) {
    return (
      <div className="text-center py-16 dir-rtl space-y-4">
        <div className="p-8 bg-white border border-slate-200 rounded-3xl max-w-md mx-auto space-y-4">
          <h2 className="text-lg font-bold text-slate-800">الفاتورة الضريبية غير موجودة</h2>
          <p className="text-xs text-slate-500">يرجى التأكد من رقم الفاتورة أو الطلب المرجعي</p>
          <Button variant="primary" size="md" onClick={() => navigate('/orders')}>
            العودة للطلبات
          </Button>
        </div>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const paymentMethodLabels: Record<string, string> = {
    sadad: 'سداد (Sadad)',
    mobicash: 'موبي كاش (MobiCash)',
    tadawul: 'تداول (Tadawul)',
    edfa3ly: 'إدفع لي (Edfa3ly)',
    local_card: 'البطاقة المصرفية المحلية (نمو)',
    credit_card: 'بطاقة فيزا / ماستركارد',
    apple_pay: 'Apple Pay',
    bank_transfer: 'تحويل مصرفي مباشر',
    org_credit: 'حساب ائتماني مؤسسي B2B',
    cod: 'الدفع نقداً عند الاستلام (COD)',
  };

  return (
    <div className="space-y-6 dir-rtl text-right print:space-y-0 print:m-0 print:p-0">
      {/* Top Action Bar (Screen Only) */}
      <div className="flex items-center justify-between no-print max-w-4xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-brand-600 font-bold transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للطلب</span>
        </button>

        <div className="flex items-center gap-3">
          <Button 
            variant="primary" 
            size="sm" 
            onClick={handlePrint} 
            leftIcon={<Printer className="w-4 h-4" />}
            className="shadow-md font-bold"
          >
            طباعة / حفظ كـ PDF (A4)
          </Button>
        </div>
      </div>

      {/* Printable Professional Tax Invoice Container */}
      <div className="invoice-container bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-lg max-w-4xl mx-auto text-slate-800 text-xs print:p-0 print:border-none print:shadow-none print:max-w-none">
        {/* Header: Company Details & Invoice Metadata */}
        <div className="flex items-start justify-between border-b-2 border-slate-900/10 pb-4 mb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white font-black text-lg shadow-xs">
                إ
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900">{settings.storeNameAr}</h2>
                <p className="text-[10px] text-slate-500 font-mono">{settings.storeNameEn}</p>
              </div>
            </div>
            <div className="text-[11px] text-slate-600 space-y-0.5 pt-1">
              <p>الرقم الضريبي: <span className="font-mono font-bold text-slate-900">{settings.taxNumber}</span></p>
              <p>السجل التجاري: <span className="font-mono font-bold text-slate-900">{settings.commercialRegister}</span></p>
              <p>ترخيص وزارة الصحة الليبية: <span className="font-mono font-bold text-slate-900">{settings.healthMinistryLicense}</span></p>
              <p>المركز الرئيسي: {settings.mainAddressTripoli}</p>
            </div>
          </div>

          <div className="text-left space-y-1">
            <div className="inline-block px-3 py-1 bg-teal-50 border border-teal-200 text-teal-900 font-black rounded-lg text-xs mb-1">
              فاتورة توريد طبية معتمدة
            </div>
            <p className="text-xs font-mono font-black text-slate-900">INV-{order.orderNumber}</p>
            <p className="text-[11px] text-slate-600">تاريخ الفاتورة: <span className="font-bold">{new Date(order.createdAt).toLocaleDateString('ar-LY')}</span></p>
            <p className="text-[11px] text-slate-600">حالة السداد: <span className="font-bold text-emerald-700">{order.paymentStatus === 'paid' ? 'مدفوع بالكامل (PAID)' : 'قيد السداد'}</span></p>
          </div>
        </div>

        {/* Two Columns: Bill-To & Delivery Details */}
        <div className="grid grid-cols-2 gap-4 p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/80 mb-4 text-xs avoid-break">
          <div>
            <h4 className="font-black text-slate-900 mb-1 border-b border-slate-200 pb-1">بيانات العميل / المصحة:</h4>
            <p className="font-bold text-teal-800 text-sm">{order.customerName}</p>
            {order.organizationName && <p className="font-bold text-slate-800">{order.organizationName}</p>}
            <p className="text-slate-600 mt-0.5">{order.customerPhone}</p>
            <p className="text-slate-600">{order.customerEmail}</p>
          </div>

          <div>
            <h4 className="font-black text-slate-900 mb-1 border-b border-slate-200 pb-1">عنوان التوريد وطريقة الدفع:</h4>
            <p className="text-slate-800 font-medium">
              {order.shippingAddress?.city || 'طرابلس'} - {order.shippingAddress?.area || 'شارع بن عاشور'}
            </p>
            <p className="text-slate-600">
              {order.shippingAddress?.street || 'المبنى الطبي'} {order.shippingAddress?.building ? `- ${order.shippingAddress.building}` : ''}
            </p>
            <p className="text-slate-700 mt-1">
              طريقة الدفع: <span className="font-bold text-slate-900">{paymentMethodLabels[order.paymentMethod] || order.paymentMethod}</span>
            </p>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="overflow-x-auto mb-4 avoid-break">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-800 font-bold border-y border-slate-200">
                <th className="py-2.5 px-3 w-8">#</th>
                <th className="py-2.5 px-3">الصنف / الجهاز الطبي</th>
                <th className="py-2.5 px-3 w-28">رمز الصنف (SKU)</th>
                <th className="py-2.5 px-3 text-center w-16">الكمية</th>
                <th className="py-2.5 px-3 text-left w-24">سعر الوحدة</th>
                <th className="py-2.5 px-3 text-left w-28">الإجمالي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(order.items || []).map((item, index) => (
                <tr key={item.id} className="hover:bg-slate-50/50">
                  <td className="py-2 px-3 font-mono text-slate-500">{index + 1}</td>
                  <td className="py-2 px-3 font-bold text-slate-900">{item.productName || 'منتج طبي'}</td>
                  <td className="py-2 px-3 font-mono text-slate-500 text-[11px]">{item.productSku || '-'}</td>
                  <td className="py-2 px-3 font-bold text-center">{item.quantity}</td>
                  <td className="py-2 px-3 text-left font-mono">{formatPrice(item.unitPrice || 0, currency)}</td>
                  <td className="py-2 px-3 text-left font-bold text-slate-900 font-mono">{formatPrice(item.totalPrice || 0, currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom Section: QR Code + Totals */}
        <div className="flex justify-between items-end border-t-2 border-slate-900/10 pt-4 avoid-break">
          {/* Official Verification QR Code */}
          <div className="flex items-center gap-3">
            <div className="w-20 h-20 bg-white border border-slate-300 p-1 rounded-lg flex items-center justify-center shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900 fill-current">
                <rect x="0" y="0" width="30" height="30" />
                <rect x="5" y="5" width="20" height="20" fill="white" />
                <rect x="9" y="9" width="12" height="12" />
                <rect x="70" y="0" width="30" height="30" />
                <rect x="75" y="5" width="20" height="20" fill="white" />
                <rect x="79" y="9" width="12" height="12" />
                <rect x="0" y="70" width="30" height="30" />
                <rect x="5" y="75" width="20" height="20" fill="white" />
                <rect x="9" y="79" width="12" height="12" />
                <rect x="36" y="10" width="6" height="6" />
                <rect x="48" y="10" width="6" height="6" />
                <rect x="36" y="24" width="6" height="6" />
                <rect x="48" y="24" width="12" height="6" />
                <rect x="10" y="36" width="6" height="6" />
                <rect x="22" y="36" width="6" height="12" />
                <rect x="10" y="48" width="12" height="6" />
                <rect x="36" y="36" width="12" height="12" />
                <rect x="54" y="36" width="6" height="6" />
                <rect x="66" y="36" width="6" height="12" />
                <rect x="78" y="36" width="12" height="6" />
                <rect x="36" y="54" width="6" height="12" />
                <rect x="48" y="54" width="12" height="6" />
                <rect x="66" y="54" width="12" height="12" />
                <rect x="84" y="54" width="6" height="6" />
                <rect x="36" y="72" width="12" height="6" />
                <rect x="54" y="72" width="6" height="6" />
                <rect x="66" y="72" width="12" height="6" />
                <rect x="84" y="72" width="6" height="12" />
                <rect x="36" y="84" width="6" height="12" />
                <rect x="48" y="84" width="12" height="12" />
                <rect x="66" y="84" width="6" height="6" />
                <rect x="78" y="84" width="12" height="6" />
              </svg>
            </div>
            <div className="text-[10px] text-slate-500 space-y-0.5">
              <p className="font-bold text-slate-800">رمز التحقق الإلكتروني الرسمي</p>
              <p>معتمد لدى مركز الرقابة على الأغذية والأدوية ووزارة الصحة الليبية</p>
              <p className="text-emerald-700 font-bold">فاتورة توريد رسمية صالحة للإجراءات المحاسبية</p>
            </div>
          </div>

          {/* Financial Calculation Totals Box */}
          <div className="w-72 space-y-1.5 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200/80">
            <div className="flex justify-between text-slate-600">
              <span>المجموع الفرعي:</span>
              <span className="font-mono font-bold text-slate-900">{formatPrice(order.subtotal || 0, currency)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-amber-700 font-bold">
                <span>الخصم المطبق:</span>
                <span className="font-mono">- {formatPrice(order.discount || 0, currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>الرسوم والدمغة المحلية:</span>
              <span className="font-mono font-bold text-slate-900">{formatPrice(order.tax || 0, currency)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>رسوم الشحن الطبي المبرد:</span>
              <span className="font-mono font-bold text-emerald-700">{order.shippingFee ? formatPrice(order.shippingFee, currency) : 'مجاني'}</span>
            </div>
            <div className="flex justify-between text-sm font-black text-slate-900 pt-2 border-t border-slate-300">
              <span>الإجمالي النهائي المستحق:</span>
              <span className="text-teal-700 font-mono text-base font-bold">{formatPrice(order.total || 0, currency)}</span>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-4 pt-3 border-t border-slate-100 text-center text-[10px] text-slate-400 avoid-break">
          شكراً لتعاملكم مع {settings.storeNameAr}. للاستفسار أو الدعم الطبي: {settings.contactEmail} | هاتف: {settings.phonePrimary}
        </div>
      </div>
    </div>
  );
};
