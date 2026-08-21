import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Filter, 
  Search, 
  ShoppingBag, 
  Heart, 
  SlidersHorizontal, 
  RotateCcw,
  CheckCircle2,
  Calendar,
  Building
} from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Checkbox } from '../components/ui/Checkbox';
import { Pagination } from '../components/ui/Pagination';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { useUIStore } from '../store/uiStore';
import { useAdminStore } from '../store/adminStore';
import { formatPrice } from '../utils/currency';

export const ProductListPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { addToast } = useUIStore();
  const { products, categories, currency, settings } = useAdminStore();

  const selectedCategorySlug = searchParams.get('category') || 'all';

  const [searchTerm, setSearchTerm] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [b2bOnly, setB2bOnly] = useState(false);
  const [warehouseFilter, setWarehouseFilter] = useState('all');
  const [sortOption, setSortOption] = useState('popular');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Category filter
      if (selectedCategorySlug !== 'all') {
        const catObj = categories.find(c => c.slug === selectedCategorySlug);
        if (catObj && product.categoryId !== catObj.id) return false;
      }
      // Search term
      if (searchTerm.trim() !== '') {
        const query = searchTerm.toLowerCase();
        if (!product.name.toLowerCase().includes(query) && 
            !product.sku.toLowerCase().includes(query) &&
            !(product.batchNumber && product.batchNumber.toLowerCase().includes(query))) {
          return false;
        }
      }
      // In stock
      if (inStockOnly && product.stock <= 0) return false;
      // B2B Only
      if (b2bOnly && !product.isB2BOnly) return false;
      // Warehouse filter
      if (warehouseFilter !== 'all' && product.warehouseLocation !== warehouseFilter) return false;

      return true;
    }).sort((a, b) => {
      if (sortOption === 'price-asc') return a.price - b.price;
      if (sortOption === 'price-desc') return b.price - a.price;
      if (sortOption === 'rating') return b.rating - a.rating;
      return 0;
    });
  }, [products, categories, selectedCategorySlug, searchTerm, inStockOnly, b2bOnly, warehouseFilter, sortOption]);

  const handleAddToCart = (e: React.MouseEvent, product: any) => {
    e.stopPropagation();
    addItem(product, 1);
    addToast({
      type: 'success',
      title: 'تمت الإضافة لسلة الشراء',
      description: `تم إضافة ${product.name} إلى السلة`,
    });
  };

  const handleCategoryChange = (slug: string) => {
    if (slug === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="space-y-6 dir-rtl text-right">
      <Breadcrumb items={[{ label: 'كتالوج السلع والمنتجات الطبية بليبيا 🇱🇾' }]} />

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900">كتالوج التجهيزات والمستلزمات الطبية في ليبيا</h1>
          <p className="text-xs text-slate-500 mt-1">
            تصفح كافة الأجهزة والمستلزمات المعتمدة من وزارة الصحة الليبية ({filteredProducts.length} منتج متوفر)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Select
            options={[
              { value: 'popular', label: 'الترتيب: الأكثر طلباً' },
              { value: 'rating', label: 'الترتيب: الأعلى تقييماً' },
              { value: 'price-asc', label: 'السعر: من الأقل للأعلى' },
              { value: 'price-desc', label: 'السعر: من الأعلى للأقل' },
            ]}
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="text-xs font-bold"
          />
        </div>
      </div>

      {/* Main Grid: Sidebar Filters + Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 space-y-4">
          <Card className="p-5 bg-white border-slate-200 space-y-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-brand-600" />
                تصفية النتائج
              </span>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setInStockOnly(false);
                  setB2bOnly(false);
                  setWarehouseFilter('all');
                  handleCategoryChange('all');
                }}
                className="text-[11px] text-brand-600 hover:text-brand-700 font-bold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                إعادة ضبط
              </button>
            </div>

            {/* Search Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">البحث بالكلمة المفتاحية</label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="اسم السلعة، كود SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            {/* Categories Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">التصنيفات الطبية</label>
              <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                <button
                  onClick={() => handleCategoryChange('all')}
                  className={`w-full text-right px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-between cursor-pointer ${
                    selectedCategorySlug === 'all'
                      ? 'bg-brand-50 text-brand-700 border border-brand-200'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span>كافة الأقسام</span>
                  <span className="font-mono text-[10px] text-slate-400">{products.length}</span>
                </button>
                {categories.map((c) => {
                  const count = products.filter((p) => p.categoryId === c.id).length;
                  const isSelected = selectedCategorySlug === c.slug;
                  return (
                    <button
                      key={c.id}
                      onClick={() => handleCategoryChange(c.slug)}
                      className={`w-full text-right px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-brand-50 text-brand-700 border border-brand-200'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className="line-clamp-1">{c.name}</span>
                      <span className="font-mono text-[10px] text-slate-400">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Warehouse Filter */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="text-xs font-bold text-slate-700">مستودع التخزين بليبيا</label>
              <select
                value={warehouseFilter}
                onChange={(e) => setWarehouseFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-brand-500"
              >
                <option value="all">كافة المستودعات</option>
                <option value="مستودع طرابلس الرئيسي">مستودع طرابلس الرئيسي</option>
                <option value="مستودع بنغازي">مستودع بنغازي</option>
                <option value="مستودع مصراتة">مستودع مصراتة</option>
              </select>
            </div>

            {/* Checkboxes */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-slate-700 font-bold">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span>المتوفر بالمخزن فقط</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-slate-700 font-bold">
                <input
                  type="checkbox"
                  checked={b2bOnly}
                  onChange={(e) => setB2bOnly(e.target.checked)}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span>تجهيزات المستشفيات والمصحات (B2B)</span>
              </label>
            </div>
          </Card>
        </div>

        {/* Products Grid */}
        <div className="lg:col-span-3 space-y-6">
          {filteredProducts.length === 0 ? (
            <Card className="p-12 text-center bg-white border-slate-200 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">لم نعثر على أي منتجات مطابقة</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                جرب تغيير خيارات التصفية أو البحث عن اسم أو تصنيف طبي آخر.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm('');
                  setInStockOnly(false);
                  setB2bOnly(false);
                  handleCategoryChange('all');
                }}
                className="mt-2 text-xs"
              >
                إعادة ضبط كافة الفلاتر
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <Card
                  key={product.id}
                  onClick={() => navigate(`/products/${product.slug}`)}
                  className="p-0 bg-white border-slate-200 hover:border-brand-500/60 hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between group cursor-pointer"
                >
                  <div className="relative aspect-4/3 overflow-hidden bg-slate-50">
                    <img
                      src={product.thumbnail || product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    <div className="absolute top-2.5 right-2.5 flex flex-col gap-1">
                      {product.isB2BOnly && (
                        <span className="px-2 py-0.5 bg-slate-900/90 text-cyan-300 font-bold text-[10px] rounded-md shadow-xs">
                          B2B مصحات
                        </span>
                      )}
                      {product.requiresPrescription && (
                        <span className="px-2 py-0.5 bg-purple-900/90 text-purple-200 font-bold text-[10px] rounded-md shadow-xs">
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
                      {product.warehouseLocation && (
                        <p className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Building className="w-3 h-3 text-cyan-600" />
                          {product.warehouseLocation}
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
          )}
        </div>
      </div>
    </div>
  );
};
