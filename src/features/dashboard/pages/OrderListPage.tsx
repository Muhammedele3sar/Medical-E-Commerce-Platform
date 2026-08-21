import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Eye, Truck, CheckCircle2, Clock, XCircle, FileText } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { useAdminStore } from '../../../store/adminStore';
import { formatPrice } from '../../../utils/currency';

export const OrderListPage: React.FC = () => {
  const navigate = useNavigate();
  const { orders, currency } = useAdminStore();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'shipped':
        return <Badge variant="info" icon={<Truck className="w-3.5 h-3.5" />}>تم الشحن (جاري التوصيل)</Badge>;
      case 'delivered':
        return <Badge variant="success" icon={<CheckCircle2 className="w-3.5 h-3.5" />}>تم التسليم</Badge>;
      case 'processing':
        return <Badge variant="warning" icon={<Clock className="w-3.5 h-3.5" />}>قيد التجهيز الطبي</Badge>;
      case 'cancelled':
        return <Badge variant="danger" icon={<XCircle className="w-3.5 h-3.5" />}>ملغي</Badge>;
      default:
        return <Badge variant="secondary">معلق</Badge>;
    }
  };

  return (
    <div className="space-y-6 dir-rtl text-right">
      <div>
        <h1 className="text-xl font-bold text-slate-900">طلباتي والشحنات الطبية</h1>
        <p className="text-xs text-slate-500">سجل طلبات التوريد والمتابعة الفورية للشحنات</p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id} className="p-6 bg-white border-slate-200 space-y-4 hover:shadow-md transition-shadow">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs font-mono font-bold text-slate-400">رقم الطلب:</span>
                <span className="text-sm font-extrabold text-slate-900 mr-2">#{order.orderNumber}</span>
              </div>
              <div className="flex items-center gap-3">
                {getStatusBadge(order.status)}
                <span className="text-xs text-slate-400 font-mono">
                  {new Date(order.createdAt).toLocaleDateString('ar-LY')}
                </span>
              </div>
            </div>

            {/* Items summary */}
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-xs">
                  <img src={item.productImage} alt="" className="w-10 h-10 rounded-xl object-cover border" />
                  <div className="flex-1">
                    <h5 className="font-bold text-slate-800 line-clamp-1">{item.productName}</h5>
                    <span className="text-[11px] text-slate-500 font-mono">الكمية: {item.quantity} × {formatPrice(item.unitPrice, currency)}</span>
                  </div>
                  <span className="font-bold text-slate-900">{formatPrice(item.totalPrice, currency)}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500">الإجمالي الشامل:</span>
                <span className="text-base font-black text-brand-700 mr-2">{formatPrice(order.total, currency)}</span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/invoices/${order.id}`)}
                  leftIcon={<FileText className="w-3.5 h-3.5" />}
                >
                  الفاتورة
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate(`/orders/${order.id}`)}
                  rightIcon={<Eye className="w-3.5 h-3.5" />}
                >
                  التفاصيل والتتبع
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
