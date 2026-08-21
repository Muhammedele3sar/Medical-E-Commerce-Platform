import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Truck, CheckCircle2, Clock, MapPin, FileText, ArrowRight, ShieldCheck } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { useAdminStore } from '../../../store/adminStore';
import { formatPrice } from '../../../utils/currency';

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { orders, currency } = useAdminStore();

  const order = orders.find(o => o.id === id || o.orderNumber === id);

  if (!order) {
    return (
      <div className="text-center py-16 dir-rtl space-y-4">
        <Card className="p-8 bg-white border-slate-200 max-w-md mx-auto space-y-4">
          <h2 className="text-lg font-bold text-slate-800">الطلب المطلوب غير موجود أو تم حذفه</h2>
          <p className="text-xs text-slate-500">يرجى التأكد من رقم الطلب المرجعي أو العودة لقائمة طلباتك</p>
          <Button variant="primary" size="md" onClick={() => navigate('/orders')}>
            عرض قائمة الطلبات
          </Button>
        </Card>
      </div>
    );
  }

  const trackingSteps = [
    { title: 'تأكيد الطلب', done: true, time: '14 أغسطس 11:00 ص' },
    { title: 'التجهيز والتعقيم في المخزن', done: true, time: '14 أغسطس 02:30 م' },
    { title: 'التسليم لأسطول الشحن الطبي المبرد', done: order.status === 'shipped' || order.status === 'delivered', time: '15 أغسطس 09:00 ص' },
    { title: 'تم التسليم للمستشفى / العيادة', done: order.status === 'delivered', time: 'متوقع 18 أغسطس' },
  ];

  return (
    <div className="space-y-6 dir-rtl text-right">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/dashboard/orders')}
          className="text-xs font-bold text-slate-500 hover:text-brand-600 flex items-center gap-1.5 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          العودة لقائمة الطلبات
        </button>
        <Button variant="outline" size="sm" onClick={() => navigate(`/invoices/${order.id}`)}>
          <FileText className="w-4 h-4 ml-1.5" />
          عرض الفاتورة الضريبية
        </Button>
      </div>

      {/* Header Info */}
      <Card className="p-6 bg-white border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-black text-slate-900">طلب رقم #{order.orderNumber}</h1>
            <Badge variant="primary" size="sm">{order.status}</Badge>
          </div>
          <p className="text-xs text-slate-500 font-mono">تاريخ الإنشاء: {new Date(order.createdAt).toLocaleDateString('ar-LY')}</p>
        </div>
        <div className="text-left">
          <span className="text-xs text-slate-400 block font-bold">المبلغ الإجمالي</span>
          <span className="text-2xl font-black text-brand-700">{formatPrice(order.total, currency)}</span>
        </div>
      </Card>

      {/* Tracking Timeline */}
      <Card className="p-6 bg-white border-slate-200 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Truck className="w-4 h-4 text-brand-600" />
          مسار الشحن والتوصيل
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {trackingSteps.map((step, idx) => (
            <div key={idx} className="relative flex items-start gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${step.done ? 'bg-brand-600 text-white shadow-md' : 'bg-slate-100 text-slate-400'}`}>
                {step.done ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-900">{step.title}</h4>
                <p className="text-[10px] text-slate-400">{step.time}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Items and Address Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-6 bg-white border-slate-200 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">الأصناف المطلوبة</h3>
            <div className="divide-y divide-slate-100">
              {(order.items || []).map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <img src={item.productImage || ''} alt="" className="w-12 h-12 rounded-xl object-cover border" />
                    <div>
                      <h5 className="font-bold text-slate-900">{item.productName || 'منتج طبي'}</h5>
                      <span className="text-[11px] text-slate-400 font-mono">SKU: {item.productSku || '-'}</span>
                    </div>
                  </div>
                  <div className="text-left font-bold">
                    <span>{item.quantity} × {formatPrice(item.unitPrice || 0, currency)}</span>
                    <span className="block text-brand-700 text-sm mt-0.5">{formatPrice(item.totalPrice || 0, currency)}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-6 bg-white border-slate-200 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">عنوان التوصيل</h3>
            <p className="font-bold text-slate-800">{order.shippingAddress?.recipientName || '-'}</p>
            <p className="text-slate-600">{order.shippingAddress?.phone || '-'}</p>
            <p className="text-slate-600">{order.shippingAddress?.city || ''} - {order.shippingAddress?.area || ''}</p>
            <p className="text-slate-600">{order.shippingAddress?.street || ''} - {order.shippingAddress?.building || ''}</p>
          </Card>

          <Card className="p-6 bg-white border-slate-200 space-y-2 text-xs">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">الملخص المالي</h3>
            <div className="flex justify-between text-slate-600"><span>المجموع:</span><span>{formatPrice(order.subtotal || 0, currency)}</span></div>
            <div className="flex justify-between text-slate-600"><span>الخصم:</span><span>- {formatPrice(order.discount || 0, currency)}</span></div>
            <div className="flex justify-between text-slate-600"><span>الشحن الطبي:</span><span>{formatPrice(order.shippingFee || 0, currency)}</span></div>
            <div className="flex justify-between text-slate-600"><span>الرسوم والدمغة:</span><span>{formatPrice(order.tax || 0, currency)}</span></div>
            <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t">
              <span>الإجمالي:</span>
              <span className="text-brand-700 font-bold">{formatPrice(order.total || 0, currency)}</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
