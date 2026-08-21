import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Eye, 
  Truck, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  FileText, 
  Phone, 
  MapPin, 
  Calendar, 
  CreditCard, 
  Building,
  User
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Select } from '../../../components/ui/Select';
import { Input } from '../../../components/ui/Input';
import { useAdminStore } from '../../../store/adminStore';
import { useUIStore } from '../../../store/uiStore';
import { Order, OrderStatus, PaymentStatus } from '../../../types/order';
import { formatPrice } from '../../../utils/currency';
import { Link } from 'react-router-dom';

const STATUS_CONFIG: Record<OrderStatus, { label: string; variant: 'warning' | 'info' | 'success' | 'danger' | 'default' }> = {
  pending: { label: 'جديد قيد المراجعة', variant: 'warning' },
  confirmed: { label: 'مؤكد ومعتمد', variant: 'info' },
  processing: { label: 'قيد التجهيز بالمستودع', variant: 'info' },
  shipped: { label: 'تم الشحن مع المندوب', variant: 'success' },
  delivered: { label: 'تم التسليم بنجاح', variant: 'success' },
  cancelled: { label: 'ملغي', variant: 'danger' },
  returned: { label: 'مسترجع للمستودع', variant: 'danger' },
};

const PAYMENT_METHOD_NAMES: Record<string, string> = {
  sadad: 'سداد (Sadad - المدار)',
  mobicash: 'موبي كاش (مصرف الوحدة)',
  tadawul: 'تداول للخدمات المالية',
  edfa3ly: 'إدفع لي (مصرف التجارة والتنمية)',
  local_card: 'البطاقة المصرفية المحلية (نمو)',
  cod: 'الدفع نقداً عند الاستلام (COD)',
  bank_transfer: 'تحويل مصرفي مباشر',
  org_credit: 'ائتمان المصحات والمؤسسات (30/60 يوم)',
  credit_card: 'بطاقة فيزا / ماستركارد',
};

export const AdminOrdersPage: React.FC = () => {
  const { orders, updateOrderStatus, updateOrderPaymentStatus, verifyPrescription } = useAdminStore();
  const { addToast } = useUIStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Status Change Form inside modal
  const [newStatus, setNewStatus] = useState<OrderStatus>('pending');
  const [courier, setCourier] = useState('شركة سديد للتوصيل الطبي السريع');
  const [trackingNo, setTrackingNo] = useState('');
  const [paymentStatusForm, setPaymentStatusForm] = useState<PaymentStatus>('pending');

  const handleOpenDetail = (order: Order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setCourier(order.courierCompany || 'شركة سديد للتوصيل الطبي السريع');
    setTrackingNo(order.trackingNumber || '');
    setPaymentStatusForm(order.paymentStatus);
    setIsDetailModalOpen(true);
  };

  const handleUpdateOrderStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    updateOrderStatus(selectedOrder.id, newStatus, trackingNo, courier);
    updateOrderPaymentStatus(selectedOrder.id, paymentStatusForm);

    addToast({
      type: 'success',
      title: 'تم تحديث حالة الطلب والشحنة 🇱🇾',
      description: `تم تحديث الطلب #${selectedOrder.orderNumber} وإشعار العميل.`,
    });

    setIsDetailModalOpen(false);
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerPhone.includes(searchTerm) ||
      o.shippingAddress.city.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 dir-rtl text-right">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              إدارة الطلبات والشحن بليبيا
            </span>
            <span className="text-xs text-slate-400 font-mono">({orders.length} طلب إجمالي)</span>
          </div>
          <h1 className="text-2xl font-black text-white">الطلبات، بوالص الشحن والمدفوعات 🇱🇾</h1>
          <p className="text-xs text-slate-400 mt-1">
            متابعة طلبات العيادات والأفراد، تعيين شركات الشحن الليبية، وتأكيد مدفوعات سداد وموبي كاش والتحويلات
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <Card className="p-4 bg-slate-900/90 border-slate-800 text-white">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ابحث برقم الطلب، اسم العميل، رقم الهاتف (+218)، أو المدينة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pr-10 pl-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="all">كافة حالات الطلب</option>
              <option value="pending">جديد قيد المراجعة</option>
              <option value="confirmed">مؤكد ومعتمد</option>
              <option value="processing">قيد التجهيز بالمستودع</option>
              <option value="shipped">تم الشحن مع المندوب</option>
              <option value="delivered">تم التسليم بنجاح</option>
              <option value="cancelled">ملغي</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Orders Table */}
      <Card className="p-0 bg-slate-900/90 border-slate-800 text-white overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3.5">رقم الطلب والتاريخ</th>
                <th className="p-3.5">العميل / المصحة</th>
                <th className="p-3.5">المدينة الليبية</th>
                <th className="p-3.5">وسيلة الدفع</th>
                <th className="p-3.5">حالة الدفع</th>
                <th className="p-3.5">حالة الطلب</th>
                <th className="p-3.5">الإجمالي (د.ل)</th>
                <th className="p-3.5 text-center">التفاصيل والتحكم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    لا توجد طلبات مطابقة لمعايير البحث
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="p-3.5">
                      <p className="font-bold text-white font-mono">{order.orderNumber}</p>
                      <span className="text-[10px] text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString('ar-LY')}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <p className="font-bold text-slate-200">{order.customerName}</p>
                      <span className="text-[10px] text-slate-400 font-mono">{order.customerPhone}</span>
                      {order.organizationName && (
                        <span className="block text-[10px] text-cyan-400 line-clamp-1">{order.organizationName}</span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <span className="text-slate-300 font-bold flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-brand-400" />
                        {order.shippingAddress.city}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="text-[11px] text-slate-300">
                        {PAYMENT_METHOD_NAMES[order.paymentMethod] || order.paymentMethod}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          order.paymentStatus === 'paid'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {order.paymentStatus === 'paid' ? 'مدفوع بالكامل' : 'قيد السداد / معلق'}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <Badge variant={STATUS_CONFIG[order.status]?.variant || 'default'} size="sm">
                        {STATUS_CONFIG[order.status]?.label || order.status}
                      </Badge>
                    </td>
                    <td className="p-3.5">
                      <span className="font-bold text-emerald-400 font-mono text-sm">
                        {formatPrice(order.total, 'LYD')}
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <Button
                        onClick={() => handleOpenDetail(order)}
                        variant="outline"
                        size="sm"
                        className="text-xs text-cyan-300 border-slate-700 hover:bg-slate-800"
                      >
                        <Eye className="w-3.5 h-3.5 ml-1.5" />
                        إدارة الطلب
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Order Detail & Tracking Modal */}
      {selectedOrder && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`إدارة الطلب الشامل #${selectedOrder.orderNumber}`}
        >
          <div className="space-y-6 text-right max-h-[75vh] overflow-y-auto pr-1 text-xs">
            {/* Customer & Shipping Quick Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-950 rounded-2xl border border-slate-800">
              <div className="space-y-1.5">
                <h4 className="font-bold text-cyan-300 flex items-center gap-1.5">
                  <User className="w-4 h-4" /> بيانات المشتري
                </h4>
                <p className="text-white font-bold">{selectedOrder.customerName}</p>
                <p className="text-slate-400 font-mono">{selectedOrder.customerPhone}</p>
                <p className="text-slate-400">{selectedOrder.customerEmail}</p>
                {selectedOrder.organizationName && (
                  <p className="text-teal-400 font-bold mt-1">المؤسسة: {selectedOrder.organizationName}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <h4 className="font-bold text-cyan-300 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" /> عنوان الشحن بليبيا
                </h4>
                <p className="text-white font-bold">{selectedOrder.shippingAddress.city} - {selectedOrder.shippingAddress.area}</p>
                <p className="text-slate-400">{selectedOrder.shippingAddress.street}، {selectedOrder.shippingAddress.building}</p>
                <p className="text-emerald-400">{selectedOrder.shippingMethod.name}</p>
              </div>
            </div>

            {/* Products in Order */}
            <div className="space-y-2">
              <h4 className="font-bold text-white">السلع والأجهزة بالطلب ({selectedOrder.items.length} أصناف)</h4>
              <div className="divide-y divide-slate-800 bg-slate-950 rounded-2xl border border-slate-800 p-3">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-10 h-10 rounded-lg object-cover border border-slate-700 shrink-0"
                      />
                      <div>
                        <p className="font-bold text-white">{item.productName}</p>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {item.productSku} {item.batchNumber ? `| التشغيلة: ${item.batchNumber}` : ''}
                        </span>
                      </div>
                    </div>
                    <div className="text-left font-mono">
                      <span className="text-slate-300">{item.quantity} × {formatPrice(item.unitPrice, 'LYD')}</span>
                      <p className="font-bold text-emerald-400">{formatPrice(item.totalPrice, 'LYD')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-1.5 font-mono">
              <div className="flex justify-between text-slate-400">
                <span>المجموع الفرعي:</span>
                <span>{formatPrice(selectedOrder.subtotal, 'LYD')}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between text-rose-400">
                  <span>الخصم المطبق:</span>
                  <span>- {formatPrice(selectedOrder.discount, 'LYD')}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-400">
                <span>رسوم التوصيل لـ ({selectedOrder.shippingAddress.city}):</span>
                <span>{formatPrice(selectedOrder.shippingFee, 'LYD')}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>الضريبة والدمغة:</span>
                <span>{formatPrice(selectedOrder.tax, 'LYD')}</span>
              </div>
              <div className="flex justify-between text-white font-bold text-sm pt-2 border-t border-slate-800">
                <span>المبلغ الإجمالي النهائي:</span>
                <span className="text-emerald-400">{formatPrice(selectedOrder.total, 'LYD')}</span>
              </div>
            </div>

            {/* Update Status & Courier Form */}
            <form onSubmit={handleUpdateOrderStatus} className="space-y-4 pt-4 border-t border-slate-800">
              <h4 className="font-bold text-cyan-300">تحديث حالة الطلب وتعيين المندوب الليبي</h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Select
                  label="حالة الطلب الحالية"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                  options={[
                    { value: 'pending', label: 'جديد قيد المراجعة' },
                    { value: 'confirmed', label: 'مؤكد ومعتمد' },
                    { value: 'processing', label: 'قيد التجهيز بالمستودع' },
                    { value: 'shipped', label: 'تم الشحن مع شركة التوصيل' },
                    { value: 'delivered', label: 'تم التسليم بنجاح' },
                    { value: 'cancelled', label: 'إلغاء الطلب' },
                    { value: 'returned', label: 'استرجاع الطلب' },
                  ]}
                />

                <Select
                  label="حالة الدفع"
                  value={paymentStatusForm}
                  onChange={(e) => setPaymentStatusForm(e.target.value as PaymentStatus)}
                  options={[
                    { value: 'pending', label: 'معلق قيد السداد' },
                    { value: 'paid', label: 'مدفوع بالكامل (معتمد)' },
                    { value: 'failed', label: 'فشلت عملية الدفع' },
                    { value: 'refunded', label: 'مسترجع للعميل' },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Select
                  label="شركة التوصيل الليبية"
                  value={courier}
                  onChange={(e) => setCourier(e.target.value)}
                  options={[
                    { value: 'شركة سديد للتوصيل الطبي السريع', label: 'شركة سديد للتوصيل الطبي السريع' },
                    { value: 'بريد ليبيا للخدمات اللوجستية', label: 'بريد ليبيا للخدمات اللوجستية' },
                    { value: 'شركة المدار إكسبرس للشحن', label: 'شركة المدار إكسبرس للشحن' },
                    { value: 'أرامكس ليبيا Aramex', label: 'أرامكس ليبيا Aramex' },
                    { value: 'أسطول التوصيل المباشر لمنصة إقرأ', label: 'أسطول التوصيل المباشر لمنصة إقرأ' },
                  ]}
                />

                <Input
                  label="رقم التتبع (Tracking No)"
                  value={trackingNo}
                  onChange={(e) => setTrackingNo(e.target.value)}
                  placeholder="SADEED-LY-XXXXX"
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                <Link
                  to={`/orders/${selectedOrder.id}/invoice`}
                  target="_blank"
                  className="flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 underline font-bold"
                >
                  <FileText className="w-4 h-4" />
                  معاينة وطباعة الفاتورة الضريبية المعتمدة
                </Link>

                <div className="flex items-center gap-3">
                  <Button type="button" variant="outline" onClick={() => setIsDetailModalOpen(false)}>
                    إغلاق
                  </Button>
                  <Button type="submit" variant="medical" className="font-bold">
                    حفظ التحديثات
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
};
