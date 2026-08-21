import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  ArrowLeft, 
  Building2, 
  Award, 
  Activity, 
  Stethoscope, 
  Scissors, 
  Bed, 
  Pill, 
  HeartPulse,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  ChevronLeft,
  Heart,
  Truck,
  Phone,
  Coins
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { useUIStore } from '../store/uiStore';
import { useAdminStore } from '../store/adminStore';
import { formatPrice } from '../utils/currency';
import { MOCK_PRODUCTS } from '../services/mockData';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { addItem } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { addToast } = useUIStore();
  const { products, categories, currency, settings } = useAdminStore();

  const allAvailableProducts = products && products.length > 0 ? products : MOCK_PRODUCTS;
  const featuredProducts = allAvailableProducts.filter((p) => p.isFeatured).slice(0, 8);

  const handleAddToCart = (e: React.MouseEvent, product: any) => {
    e.stopPropagation();
    addItem(product, 1);
    addToast({
      type: 'success',
      title: 'تمت الإضافة للسلة',
      description: `تم إضافة ${product.name} لسلة مشترياتك`,
    });
  };

  const getCategoryIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Activity': return <Activity className="w-6 h-6" />;
      case 'Stethoscope': return <Stethoscope className="w-6 h-6" />;
      case 'Scissors': return <Scissors className="w-6 h-6" />;
      case 'Bed': return <Bed className="w-6 h-6" />;
      case 'Pill': return <Pill className="w-6 h-6" />;
      case 'HeartPulse': return <HeartPulse className="w-6 h-6" />;
      default: return <Activity className="w-6 h-6" />;
    }
  };

  return (
    <div className="space-y-12 dir-rtl text-right">
      {/* 1. HERO SECTION */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-brand-950 text-white p-8 md:p-14 shadow-2xl border border-slate-800/80">
        {/* Glow Effects */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-brand-500/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl space-y-6">
          <div className="inline-flex items-center gap-2 py-1.5 px-3.5 bg-brand-500/15 border border-cyan-400/30 rounded-full text-cyan-300 text-xs font-bold shadow-inner">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>المنصة الطبية الليبية الأولى للتجهيز والتوريد المباشر 🇱🇾</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-black leading-tight tracking-tight text-white">
            تجهيز المستشفيات والمصحات <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-300">
              بأحدث التجهيزات والسلع الطبية في ليبيا
            </span>
          </h1>

          <p className="text-sm md:text-base text-slate-300 leading-relaxed max-w-2xl font-normal">
            تأمين فوري للأجهزة الطبية، أدوات الجراحة والتعقيم، والمستلزمات المستهلكة المعتمدة من وزارة الصحة الليبية ومركز الرقابة على الأغذية والأدوية، مع توصيل مبرد وسريع لكافة المدن الليبية.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              variant="medical"
              size="lg"
              onClick={() => navigate('/products')}
              rightIcon={<ArrowLeft className="w-5 h-5" />}
              className="font-bold text-sm shadow-lg shadow-brand-600/30 hover:shadow-brand-600/50 transition-all active:scale-95 cursor-pointer"
            >
              استكشف كافة السلع والمنتجات
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/b2b')}
              leftIcon={<Building2 className="w-5 h-5 text-cyan-400" />}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 font-bold text-sm backdrop-blur-md active:scale-95 cursor-pointer"
            >
              بوابة المصحات والائتمان (B2B)
            </Button>
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-300 border-t border-slate-800/80">
            <span className="flex items-center gap-1.5 text-cyan-300 font-bold">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              تراخيص صحية معتمدة بليبيا
            </span>
            <span className="flex items-center gap-1.5 text-emerald-300 font-bold">
              <Truck className="w-4 h-4 text-emerald-400" />
              توصيل سريع لكافة المدن والبلديات
            </span>
            <span className="flex items-center gap-1.5 text-amber-300 font-bold">
              <Coins className="w-4 h-4 text-amber-400" />
              دفع عبر سداد، تداول وموبي كاش
            </span>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES SECTION */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-900">أقسام وتصنيفات السلع الطبية</h2>
            <p className="text-xs text-slate-500 mt-1">تصفح كافة التجهيزات حسب التخصص الطبي والمعدات</p>
          </div>
          <Link to="/products" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
            <span>عرض كافة الأقسام</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/products?category=${category.slug}`}
              className="group p-4 bg-white rounded-2xl border border-slate-200/80 hover:border-brand-500 hover:shadow-lg transition-all flex flex-col items-center text-center space-y-3"
            >
              <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center group-hover:scale-110 group-hover:bg-brand-600 group-hover:text-white transition-all shadow-xs">
                {getCategoryIcon(category.icon)}
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-2">
                  {category.name}
                </h4>
                <span className="text-[10px] text-slate-400 font-mono block">
                  {products.filter((p) => p.categoryId === category.id).length} سلع
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS SECTION */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-900">أحدث الأجهزة والمستلزمات الطبية المعتمدة 🇱🇾</h2>
            <p className="text-xs text-slate-500 mt-1">منتجات متوفرة بالمستودعات مع تواريخ صلاحية طويلة وأرقام تشغيلات رسمية</p>
          </div>
          <Link to="/products" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
            <span>عرض كل المنتجات</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <Card
              key={product.id}
              onClick={() => navigate(`/products/${product.slug}`)}
              className="p-0 bg-white border-slate-200/80 hover:border-brand-500/60 hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between group cursor-pointer"
            >
              <div className="relative aspect-4/3 overflow-hidden bg-slate-50">
                <img
                  src={product.thumbnail || product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
                  {product.isB2BOnly && (
                    <span className="px-2 py-0.5 bg-slate-900/90 backdrop-blur-md text-cyan-300 font-bold text-[10px] rounded-md shadow-xs">
                      B2B مصحات
                    </span>
                  )}
                  {product.requiresPrescription && (
                    <span className="px-2 py-0.5 bg-purple-900/90 backdrop-blur-md text-purple-200 font-bold text-[10px] rounded-md shadow-xs">
                      Rx وصفة
                    </span>
                  )}
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(product);
                  }}
                  className="absolute top-2.5 left-2.5 p-2 bg-white/90 hover:bg-white rounded-full text-slate-400 hover:text-rose-500 shadow-sm transition-all"
                  title="المفضلة"
                >
                  <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-rose-500 text-rose-500' : ''}`} />
                </button>
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>{product.categoryName}</span>
                    <span className="font-mono text-cyan-700 font-bold">{product.sku}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug">
                    {product.name}
                  </h3>
                  {product.batchNumber && (
                    <p className="text-[10px] text-slate-500 font-mono">
                      تشغيلة: <span className="font-bold text-slate-700">{product.batchNumber}</span>
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block">السعر:</span>
                    <span className="text-base font-black text-brand-700 font-mono">
                      {formatPrice(product.price, currency, { usdRate: settings.usdExchangeRate, eurRate: settings.eurExchangeRate })}
                    </span>
                  </div>

                  <Button
                    variant="medical"
                    size="sm"
                    onClick={(e) => handleAddToCart(e, product)}
                    className="font-bold text-xs"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 ml-1" />
                    إضافة
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. LIBYA LOGISTICS & PAYMENT METHODS PROMO */}
      <section className="bg-gradient-to-r from-slate-900 via-slate-900 to-brand-950 p-8 rounded-3xl text-white border border-slate-800 shadow-xl space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              شبكة التوصيل والدفع في ليبيا 🇱🇾
            </span>
            <h2 className="text-2xl font-black text-white">
              خدمة الشحن الطبي المبرد والتحصيل الآمن بجميع المدن الليبية
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              نوفر شحن معقم ومبرد للأدوية والمستلزمات الحساسة إلى طرابلس، بنغازي، مصراتة، الزاوية، سبها، سرت، الخمس، زليتن وكافة البلديات مع دعم كامل لخيارات الدفع الإلكتروني عبر سداد وموبي كاش وتداول والإيداع المصرفي المباشر.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Button
              variant="medical"
              size="md"
              onClick={() => navigate('/products')}
              className="font-bold text-xs shadow-lg shadow-cyan-500/20"
            >
              تصفح المنتجات المتوفرة بليبيا
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => navigate('/b2b')}
              className="border-slate-700 text-xs text-slate-200 hover:text-white"
            >
              تقديم طلب توريد لمصحة أو مستشفى
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
