import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowLeft, Tag, ShieldCheck, Check } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { useCartStore } from '../store/cartStore';
import { useAdminStore } from '../store/adminStore';
import { formatPrice } from '../utils/currency';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { 
    items, 
    removeItem, 
    updateQuantity, 
    clearCart,
    getSubtotal, 
    getDiscount, 
    getShippingFee, 
    getTax, 
    getTotal 
  } = useCartStore();
  const { currency } = useAdminStore();

  const subtotal = getSubtotal();
  const discount = getDiscount();
  const shippingFee = getShippingFee();
  const tax = getTax();
  const total = getTotal();

  return (
    <div className="space-y-6 dir-rtl text-right">
      <Breadcrumb items={[{ label: 'سلة الشراء الطبية' }]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900">سلة الشراء وتجهيز الشحنة</h1>
          <p className="text-xs text-slate-500 mt-1">مراجعة الأصناف الطبية وتحديد الكميات قبل الانتهاء</p>
        </div>

        {items.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs text-rose-600 hover:underline font-bold flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            تفريغ السلة بالكامل
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <Card className="p-12 text-center bg-white border-slate-200">
          <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center text-brand-600 mx-auto mb-4">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-800">السلة فارغة حالياً</h3>
          <p className="text-xs text-slate-500 mt-1 mb-6">تصفح المنتجات الطبية وأضف المعدات والمستلزمات إلى سلتك</p>
          <Link to="/products">
            <Button variant="primary" size="md">
              التوجه للكتالوج الطبي
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Item List Table / Cards */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="divide-y divide-slate-100">
                {items.map((item) => (
                  <div key={item.id} className="p-4 md:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-center gap-4 flex-1">
                      <img
                        src={item.product.thumbnail}
                        alt={item.product.name}
                        className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shrink-0 bg-white"
                      />
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-slate-900 leading-snug">{item.product.name}</h4>
                        <span className="text-[11px] font-mono text-slate-400 block">SKU: {item.product.sku}</span>
                        <span className="text-xs font-black text-brand-700 block">
                          {formatPrice(item.price, currency)} للوحدة
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      {/* Quantity Controller */}
                      <div className="flex items-center border border-slate-300 rounded-xl bg-white overflow-hidden shadow-2xs">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="px-2.5 py-1.5 hover:bg-slate-100 disabled:opacity-30 text-slate-600"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-bold text-slate-800 select-none">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-2.5 py-1.5 hover:bg-slate-100 text-slate-600"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Total price for this line item */}
                      <span className="text-sm font-black text-slate-900 w-28 text-left">
                        {formatPrice(item.price * item.quantity, currency)}
                      </span>

                      {/* Remove button */}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Price Summary Panel */}
          <div className="lg:col-span-4 space-y-4">
            <Card className="p-6 bg-white border-slate-200 shadow-sm space-y-5">
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">ملخص الحساب</h3>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>مجموع المنتجات:</span>
                  <span className="font-bold text-slate-900">{formatPrice(subtotal, currency)}</span>
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between text-emerald-600 font-bold">
                    <span>خصم الكوبون:</span>
                    <span>- {formatPrice(discount, currency)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-slate-600">
                  <span>رسوم التوصيل والشحن الطبي:</span>
                  <span className="font-bold text-slate-900">
                    {shippingFee === 0 ? <Badge variant="success" size="sm">مجاني</Badge> : formatPrice(shippingFee, currency)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>الرسوم والدمغة المحلية:</span>
                  <span className="font-bold text-slate-900">{formatPrice(tax, currency)}</span>
                </div>

                <div className="flex items-center justify-between text-base font-black text-slate-900 pt-3 border-t border-slate-100">
                  <span>المبلغ الإجمالي النهائي:</span>
                  <span className="text-brand-700 text-xl font-bold">{formatPrice(total, currency)}</span>
                </div>
              </div>

              <Button
                variant="medical"
                size="lg"
                onClick={() => navigate('/checkout')}
                rightIcon={<ArrowLeft className="w-5 h-5" />}
                className="w-full font-bold shadow-lg"
              >
                الانتقال لخطوات الدفع والتأكيد
              </Button>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
