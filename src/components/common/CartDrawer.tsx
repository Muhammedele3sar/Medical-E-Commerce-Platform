import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowLeft, Tag, ShieldCheck, Check } from 'lucide-react';
import { Drawer } from '../ui/Drawer';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { useCartStore } from '../../store/cartStore';
import { useUIStore } from '../../store/uiStore';
import { useAdminStore } from '../../store/adminStore';
import { formatPrice } from '../../utils/currency';
import { apiClient } from '../../services/api';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const { 
    items, 
    isDrawerOpen, 
    setDrawerOpen, 
    removeItem, 
    updateQuantity, 
    getSubtotal, 
    getDiscount, 
    getShippingFee, 
    getTax, 
    getTotal,
    appliedCoupon,
    applyCoupon,
    removeCoupon
  } = useCartStore();
  const { currency } = useAdminStore();

  const { addToast } = useUIStore();

  const [couponCode, setCouponCode] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setIsApplyingCoupon(true);
    try {
      const res = await apiClient.post('/coupons/validate', { code: couponCode });
      if (res.data.success && res.data.data) {
        applyCoupon(res.data.data);
        addToast({
          type: 'success',
          title: 'تم تطبيق كود الخصم بنجاح',
          description: `خصم بقيمة ${res.data.data.discountValue}${res.data.data.discountType === 'percentage' ? '%' : ` ${formatPrice(res.data.data.discountValue, currency)}`}`,
        });
        setCouponCode('');
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'كود الخصم غير صالح',
        description: err?.message || 'تأكد من رمز الخصم وحاول مجدداً',
      });
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const subtotal = getSubtotal();
  const discount = getDiscount();
  const shippingFee = getShippingFee();
  const tax = getTax();
  const total = getTotal();

  return (
    <Drawer
      isOpen={isDrawerOpen}
      onClose={() => setDrawerOpen(false)}
      position="left"
      size="md"
      title={`سلة الشراء الطبية (${items.length})`}
      footer={
        items.length > 0 ? (
          <div className="space-y-4">
            {/* Price Summary Breakdown */}
            <div className="space-y-2 text-xs border-b border-slate-200 pb-3">
              <div className="flex items-center justify-between text-slate-600">
                <span>المجموع الفرعي:</span>
                <span className="font-bold text-slate-900">{formatPrice(subtotal, currency)}</span>
              </div>

              {discount > 0 && (
                <div className="flex items-center justify-between text-emerald-600 font-semibold">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" />
                    خصم الكوبون:
                  </span>
                  <span>- {formatPrice(discount, currency)}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-slate-600">
                <span>رسوم الشحن والتوصيل:</span>
                <span className="font-bold text-slate-900">
                  {shippingFee === 0 ? <Badge variant="success" size="sm">مجاني</Badge> : formatPrice(shippingFee, currency)}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-600">
                <span>الرسوم والدمغة المحلية:</span>
                <span className="font-bold text-slate-900">{formatPrice(tax, currency)}</span>
              </div>

              <div className="flex items-center justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-100">
                <span>الإجمالي الكلي:</span>
                <span className="text-brand-700 text-lg font-bold">{formatPrice(total, currency)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <Button
                variant="medical"
                size="lg"
                className="w-full font-bold shadow-lg"
                rightIcon={<ArrowLeft className="w-5 h-5" />}
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/checkout');
                }}
              >
                متابعة عملية الشراء والتأكيد
              </Button>
              <Button
                variant="outline"
                size="md"
                className="w-full text-slate-700 font-semibold"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/cart');
                }}
              >
                عرض تفاصيل السلة الكاملة
              </Button>
            </div>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-16">
          <div className="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center text-brand-600 mb-4">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h3 className="text-base font-bold text-slate-800">سلة التسوق فارغة حالياً</h3>
          <p className="text-xs text-slate-500 max-w-xs mt-1 mb-6">
            استعرض الأقسام الطبية وأضف المعدات والمستلزمات إلى سلتك
          </p>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              setDrawerOpen(false);
              navigate('/products');
            }}
          >
            تصفح المنتجات الطبية
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Item List */}
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200/80 transition-all hover:bg-white hover:shadow-sm"
              >
                <img
                  src={item.product.thumbnail}
                  alt={item.product.name}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0 bg-white"
                />

                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{item.product.name}</h4>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">SKU: {item.product.sku}</p>
                  
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs font-black text-brand-700">
                      {formatPrice(item.price, currency)}
                    </span>

                    {/* Quantity controls */}
                    <div className="flex items-center border border-slate-300 rounded-xl bg-white overflow-hidden shadow-2xs">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="p-1 hover:bg-slate-100 disabled:opacity-30 text-slate-600 transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold text-slate-800 select-none">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 hover:bg-slate-100 text-slate-600 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Remove button */}
                <button
                  onClick={() => removeItem(item.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  title="حذف من السلة"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Coupon Code Section */}
          <div className="p-3 bg-brand-50/60 rounded-2xl border border-brand-100 space-y-2">
            {appliedCoupon ? (
              <div className="flex items-center justify-between text-xs bg-white p-2.5 rounded-xl border border-brand-200">
                <div className="flex items-center gap-2 text-brand-700 font-bold">
                  <Check className="w-4 h-4 text-emerald-500" />
                  <span>الكوبون المطبق: {appliedCoupon.code}</span>
                </div>
                <button
                  onClick={removeCoupon}
                  className="text-rose-600 hover:underline font-bold text-[11px]"
                >
                  إزالة
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <Input
                  placeholder="رمز الخصم (مثال: MED100)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="py-1.5 text-xs"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isApplyingCoupon}
                  className="shrink-0 whitespace-nowrap"
                >
                  تطبيق
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
};
