import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Trash2, ShoppingBag } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { useWishlistStore } from '../../../store/wishlistStore';
import { useCartStore } from '../../../store/cartStore';
import { useAdminStore } from '../../../store/adminStore';
import { useUIStore } from '../../../store/uiStore';
import { formatPrice } from '../../../utils/currency';

export const WishlistPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, removeItem } = useWishlistStore();
  const { addItem } = useCartStore();
  const { currency } = useAdminStore();
  const { addToast } = useUIStore();

  const handleAddToCart = (product: any) => {
    addItem(product, 1);
    addToast({
      type: 'success',
      title: 'تمت الإضافة للسلة',
      description: `تم نقل ${product.name} إلى السلة`,
    });
  };

  return (
    <div className="space-y-6 dir-rtl text-right">
      <div>
        <h1 className="text-xl font-bold text-slate-900">قائمة السلع المفضلة ({items.length})</h1>
        <p className="text-xs text-slate-500">المنتجات والأجهزة المحفوظة للشراء لاحقاً</p>
      </div>

      {items.length === 0 ? (
        <Card className="p-12 text-center bg-white border-slate-200">
          <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">قائمة المفضلة فارغة</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">احفظ المنتجات التي تود شرائها مستقبلاً</p>
          <Button variant="primary" size="sm" onClick={() => navigate('/products')}>
            تصفح الكتالوج الطبي
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {items.map((product) => (
            <Card key={product.id} className="p-4 flex flex-col justify-between bg-white border-slate-200 shadow-xs">
              <div>
                <img
                  src={product.thumbnail}
                  alt={product.name}
                  className="w-full h-40 object-cover rounded-xl border mb-3 bg-slate-50"
                />
                <span className="text-[11px] font-mono text-brand-600 font-bold">SKU: {product.sku}</span>
                <h3 className="text-xs font-bold text-slate-800 line-clamp-2 mt-1">{product.name}</h3>
                <span className="text-sm font-black text-brand-700 block mt-2">{formatPrice(product.price, currency)}</span>
              </div>

              <div className="flex items-center gap-2 pt-3 mt-3 border-t border-slate-100">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleAddToCart(product)}
                  rightIcon={<ShoppingBag className="w-4 h-4" />}
                  className="flex-1 font-bold"
                >
                  أضف للسلة
                </Button>
                <button
                  onClick={() => removeItem(product.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
