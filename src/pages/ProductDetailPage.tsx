import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, 
  Heart, 
  ShieldCheck, 
  Truck, 
  Minus, 
  Plus, 
  Star, 
  AlertTriangle,
  FileCheck,
  Building,
  Calendar,
  Layers,
  FileText,
  CheckCircle2,
  Phone
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { useUIStore } from '../store/uiStore';
import { useAdminStore } from '../store/adminStore';
import { formatPrice } from '../utils/currency';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem, setDrawerOpen } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { addToast } = useUIStore();
  const { products, currency, settings, submitRFQ } = useAdminStore();

  const product = products.find(p => p.slug === slug || p.id === slug) || products[0];

  const [selectedImage, setSelectedImage] = useState(product?.images[0] || product?.thumbnail);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    product?.variants && product.variants.length > 0 ? product.variants[0].id : undefined
  );
  const [quantity, setQuantity] = useState(1);

  // RFQ Modal State
  const [isRfqModalOpen, setIsRfqModalOpen] = useState(false);
  const [rfqOrgName, setRfqOrgName] = useState('');
  const [rfqContactPerson, setRfqContactPerson] = useState('');
  const [rfqPhone, setRfqPhone] = useState('+218 ');
  const [rfqEmail, setRfqEmail] = useState('');
  const [rfqCity, setRfqCity] = useState('طرابلس');
  const [rfqNotes, setRfqNotes] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedImage(product.images[0] || product.thumbnail);
      setSelectedVariantId(product.variants && product.variants.length > 0 ? product.variants[0].id : undefined);
      setQuantity(1);
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="p-12 text-center text-slate-500">
        المنتج غير موجود أو تم حذفه
      </div>
    );
  }

  const isWish = isInWishlist(product.id);

  const handleAddToCart = () => {
    addItem(product, quantity, selectedVariantId);
    addToast({
      type: 'success',
      title: 'تمت الإضافة إلى سلة الشراء',
      description: `تم إضافة ${quantity} من (${product.name}) إلى سلتك`,
    });
  };

  const handleBuyNow = () => {
    addItem(product, quantity, selectedVariantId);
    setDrawerOpen(false);
    navigate('/checkout');
  };

  const handleRfqSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfqOrgName || !rfqPhone) {
      addToast({ type: 'error', title: 'خطأ', description: 'يرجى إدخال اسم المصحة/المستشفى ورقم الهاتف' });
      return;
    }

    submitRFQ({
      organizationName: rfqOrgName,
      contactPerson: rfqContactPerson,
      phone: rfqPhone,
      email: rfqEmail,
      city: rfqCity,
      items: [
        {
          productId: product.id,
          productName: product.name,
          quantity: quantity,
          notes: rfqNotes,
        }
      ],
      notes: rfqNotes,
    });

    addToast({
      type: 'success',
      title: 'تم استلام طلب عرض السعر الرسمي (RFQ) 🇱🇾',
      description: 'سيقوم فريق المشتريات الطبي بالتواصل معك وإرسال عرض السعر المعتمد.',
    });

    setIsRfqModalOpen(false);
  };

  return (
    <div className="space-y-8 dir-rtl text-right">
      <Breadcrumb
        items={[
          { label: 'المنتجات الطبية', href: '/products' },
          { label: product.categoryName, href: `/products?category=${product.categoryId}` },
          { label: product.name },
        ]}
      />

      {/* Main Grid: Gallery & Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-xs">
        {/* Gallery Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 h-96">
            <img
              src={selectedImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.discountPercentage && (
              <Badge variant="danger" size="md" className="absolute top-3 right-3 font-bold">
                خصم {product.discountPercentage}%
              </Badge>
            )}
          </div>

          {/* Thumbnail row */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    selectedImage === img ? 'border-brand-600 scale-95' : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details Column */}
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2.5 py-1 rounded-lg">
                {product.categoryName}
              </span>
              <span className="text-xs text-slate-400 font-mono">SKU: {product.sku}</span>
            </div>

            <h1 className="text-xl md:text-2xl font-black text-slate-900 leading-tight">
              {product.name}
            </h1>
            {product.subtitle && (
              <p className="text-xs md:text-sm text-slate-500">{product.subtitle}</p>
            )}
          </div>

          {/* Libyan Regulatory & Batch Info Card */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs">
            <div>
              <span className="text-slate-400 text-[11px] block">رقم التشغيلة / الدفعة:</span>
              <span className="font-bold font-mono text-slate-800">{product.batchNumber || 'LOT-2026-STD'}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[11px] block">تاريخ انتهاء الصلاحية:</span>
              <span className="font-bold font-mono text-emerald-700">{product.expiryDate || '2030-12-31'}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[11px] block">المستودع في ليبيا:</span>
              <span className="font-bold text-slate-800 flex items-center gap-1">
                <Building className="w-3 h-3 text-cyan-600" />
                {product.warehouseLocation || 'مستودع طرابلس'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 text-[11px] block">الاعتماد الصحي:</span>
              <span className="font-bold text-slate-800">MOH / FDCL معتمد</span>
            </div>
          </div>

          {/* Price Box */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 block">السعر المعتمد:</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-brand-700 font-mono">
                  {formatPrice(product.price, currency, { usdRate: settings.usdExchangeRate, eurRate: settings.eurExchangeRate })}
                </span>
                {product.oldPrice && product.oldPrice > product.price && (
                  <span className="text-xs text-slate-400 line-through font-mono">
                    {formatPrice(product.oldPrice, currency, { usdRate: settings.usdExchangeRate, eurRate: settings.eurExchangeRate })}
                  </span>
                )}
              </div>
            </div>

            <div className="text-left">
              <span className="text-xs text-slate-400 block">حالة المخزون:</span>
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                متوفر بالمستودع ({product.stock} وحدة)
              </span>
            </div>
          </div>

          {/* Quantity & CTA Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-slate-300 rounded-xl p-1 bg-slate-50">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-1.5 hover:bg-white rounded-lg text-slate-600 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-bold font-mono text-sm text-slate-800">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-1.5 hover:bg-white rounded-lg text-slate-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <Button
                variant="medical"
                size="lg"
                onClick={handleAddToCart}
                className="flex-1 font-bold shadow-lg shadow-brand-600/20 text-xs md:text-sm"
              >
                <ShoppingBag className="w-4 h-4 ml-2" />
                إضافة إلى السلة
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={handleBuyNow}
                className="font-bold text-xs md:text-sm"
              >
                شراء مباشر
              </Button>

              <button
                onClick={() => toggleWishlist(product)}
                className="p-3 border border-slate-200 hover:border-rose-300 rounded-2xl text-slate-400 hover:text-rose-500 transition-all cursor-pointer"
                title="المفضلة"
              >
                <Heart className={`w-5 h-5 ${isWish ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            </div>

            {/* RFQ Button for Clinics */}
            <Button
              variant="outline"
              size="md"
              onClick={() => setIsRfqModalOpen(true)}
              leftIcon={<FileText className="w-4 h-4 text-cyan-600" />}
              className="w-full border-dashed border-brand-300 hover:bg-brand-50 text-brand-700 font-bold text-xs"
            >
              طلب عرض سعر رسمي (RFQ) للمصحات والمناقصات الكبرى
            </Button>
          </div>

          {/* Value props */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-[11px] text-slate-600">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              ضمان أصلي سنتين شامل الصيانة
            </span>
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-brand-600" />
              شحن مبرد لجميع المدن الليبية
            </span>
            <span className="flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-purple-600" />
              فاتورة ضريبية معتمدة مع الطلب
            </span>
          </div>
        </div>
      </div>

      {/* Product Description & Specifications */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 space-y-6">
        <h3 className="text-lg font-bold text-slate-900 border-r-4 border-brand-600 pr-3">
          المواصفات الفنية والوصف الطبي
        </h3>

        <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
          {product.description}
        </p>

        {product.specifications && Object.keys(product.specifications).length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <table className="w-full text-right text-xs">
              <tbody className="divide-y divide-slate-200">
                {Object.entries(product.specifications).map(([key, val], idx) => (
                  <tr key={key} className={idx % 2 === 0 ? 'bg-slate-50' : 'bg-white'}>
                    <td className="p-3 font-bold text-slate-700 w-1/3">{key}</td>
                    <td className="p-3 text-slate-600 font-mono">{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* RFQ Modal */}
      <Modal
        isOpen={isRfqModalOpen}
        onClose={() => setIsRfqModalOpen(false)}
        title="طلب عرض سعر رسمي معتمد (Request for Quotation - RFQ)"
      >
        <form onSubmit={handleRfqSubmit} className="space-y-4 text-right">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1 text-xs">
            <p className="text-slate-500">السلعة المطلوبة:</p>
            <p className="font-bold text-brand-700">{product.name} (الكمية: {quantity})</p>
          </div>

          <Input
            label="اسم المصحة / المستشفى / العيادة"
            value={rfqOrgName}
            onChange={(e) => setRfqOrgName(e.target.value)}
            placeholder="مثال: مصحة الفردوس التخصصية"
            required
          />

          <Input
            label="اسم مسؤول المشتريات / الطبيب"
            value={rfqContactPerson}
            onChange={(e) => setRfqContactPerson(e.target.value)}
            placeholder="د. / م. ..."
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="رقم الهاتف (المدار/ليبيانا)"
              value={rfqPhone}
              onChange={(e) => setRfqPhone(e.target.value)}
              placeholder="+218 91 XXXXXXX"
              required
            />
            <Input
              label="البريد الإلكتروني الرسمي"
              type="email"
              value={rfqEmail}
              onChange={(e) => setRfqEmail(e.target.value)}
              placeholder="procurement@clinic.ly"
            />
          </div>

          <Input
            label="المدينة الليبية وموقع التسليم"
            value={rfqCity}
            onChange={(e) => setRfqCity(e.target.value)}
            placeholder="طرابلس / بنغازي / مصراتة..."
            required
          />

          <Textarea
            label="ملاحظات فنية أو متطلبات خاصة بالمناقصة"
            value={rfqNotes}
            onChange={(e) => setRfqNotes(e.target.value)}
            rows={3}
            placeholder="يرجى ذكر الملحقات المطلوبة أو شروط التسليم..."
          />

          <div className="flex items-center justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setIsRfqModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="medical">
              إرسال طلب عرض السعر
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
