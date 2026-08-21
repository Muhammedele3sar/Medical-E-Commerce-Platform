import React, { useState } from 'react';
import { 
  Package, 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  Calendar, 
  Building, 
  Filter, 
  Copy,
  Layers,
  ArrowUpDown
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Table } from '../../../components/ui/Table';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { Select } from '../../../components/ui/Select';
import { Textarea } from '../../../components/ui/Textarea';
import { Switch } from '../../../components/ui/Switch';
import { ImageUploadInput } from '../../../components/ui/ImageUploadInput';
import { useAdminStore } from '../../../store/adminStore';
import { useUIStore } from '../../../store/uiStore';
import { Product } from '../../../types/product';
import { formatPrice } from '../../../utils/currency';

export const AdminProductsPage: React.FC = () => {
  const { products, categories, addProduct, updateProduct, deleteProduct, adjustStock, currency, settings } = useAdminStore();
  const { addToast } = useUIStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [stockProduct, setStockProduct] = useState<Product | null>(null);
  const [stockAdjustmentQty, setStockAdjustmentQty] = useState<number>(10);
  const [stockAdjustmentReason, setStockAdjustmentReason] = useState<string>('توريد دفعة جديدة للمستودع');

  // Product Form State
  const [form, setForm] = useState({
    name: '',
    subtitle: '',
    sku: '',
    price: 100,
    costPrice: 70,
    oldPrice: 120,
    stock: 20,
    minOrderQuantity: 1,
    categoryId: categories[0]?.id || 'cat-1',
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
    batchNumber: 'LOT-2026-MED-01',
    expiryDate: '2029-12-31',
    warehouseLocation: 'مستودع طرابلس الرئيسي',
    libyanRegistrationNo: 'MOH-LY-2026-001',
    manufacturerCountry: 'ألمانيا / Germany',
    isB2BOnly: false,
    requiresPrescription: false,
    isFeatured: true,
  });

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setForm({
      name: '',
      subtitle: '',
      sku: `LY-MED-${Math.floor(100 + Math.random() * 900)}`,
      price: 250,
      costPrice: 180,
      oldPrice: 300,
      stock: 25,
      minOrderQuantity: 1,
      categoryId: categories[0]?.id || 'cat-1',
      description: 'منتج ومعدات طبية معتمدة مطابقة لمواصفات وزارة الصحة الليبية',
      imageUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
      batchNumber: `LOT-2026-MED-${Math.floor(1000 + Math.random() * 9000)}`,
      expiryDate: '2029-12-31',
      warehouseLocation: 'مستودع طرابلس الرئيسي',
      libyanRegistrationNo: `MOH-LY-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      manufacturerCountry: 'ألمانيا / Germany',
      isB2BOnly: false,
      requiresPrescription: false,
      isFeatured: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setForm({
      name: p.name,
      subtitle: p.subtitle || '',
      sku: p.sku,
      price: p.price,
      costPrice: p.costPrice || Math.round(p.price * 0.7),
      oldPrice: p.oldPrice || p.price,
      stock: p.stock,
      minOrderQuantity: p.minOrderQuantity || 1,
      categoryId: p.categoryId,
      description: p.description,
      imageUrl: p.images[0] || p.thumbnail,
      batchNumber: p.batchNumber || 'LOT-2026-STD',
      expiryDate: p.expiryDate || '2029-12-31',
      warehouseLocation: p.warehouseLocation || 'مستودع طرابلس الرئيسي',
      libyanRegistrationNo: p.libyanRegistrationNo || 'MOH-LY-2025-001',
      manufacturerCountry: p.manufacturerCountry || 'أوروبا',
      isB2BOnly: !!p.isB2BOnly,
      requiresPrescription: !!p.requiresPrescription,
      isFeatured: !!p.isFeatured,
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.sku) {
      addToast({ type: 'error', title: 'تنبيه', description: 'يرجى إدخال اسم المنتج وكود الـ SKU' });
      return;
    }

    const categoryObj = categories.find((c) => c.id === form.categoryId);

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: form.name,
        subtitle: form.subtitle,
        sku: form.sku,
        price: Number(form.price),
        costPrice: Number(form.costPrice),
        oldPrice: Number(form.oldPrice),
        stock: Number(form.stock),
        minOrderQuantity: Number(form.minOrderQuantity),
        categoryId: form.categoryId,
        categoryName: categoryObj?.name || 'مستلزمات طبية',
        description: form.description,
        images: [form.imageUrl],
        thumbnail: form.imageUrl,
        batchNumber: form.batchNumber,
        expiryDate: form.expiryDate,
        warehouseLocation: form.warehouseLocation,
        libyanRegistrationNo: form.libyanRegistrationNo,
        manufacturerCountry: form.manufacturerCountry,
        isB2BOnly: form.isB2BOnly,
        requiresPrescription: form.requiresPrescription,
        isFeatured: form.isFeatured,
      });

      addToast({
        type: 'success',
        title: 'تم تحديث بيانات المنتج بنجاح 🇱🇾',
        description: `حُفظت تعديلات الـ SKU: ${form.sku} بالدينار الليبي والمستودعات.`,
      });
    } else {
      addProduct({
        sku: form.sku,
        name: form.name,
        subtitle: form.subtitle,
        slug: form.name.toLowerCase().replace(/\s+/g, '-'),
        description: form.description,
        specifications: {
          'الضمان': 'سنتان شامل في ليبيا',
          'بلد المنشأ': form.manufacturerCountry,
          'رقم التسجيل': form.libyanRegistrationNo,
        },
        price: Number(form.price),
        costPrice: Number(form.costPrice),
        oldPrice: Number(form.oldPrice),
        stock: Number(form.stock),
        minOrderQuantity: Number(form.minOrderQuantity),
        categoryId: form.categoryId,
        categoryName: categoryObj?.name || 'مستلزمات طبية',
        images: [form.imageUrl],
        thumbnail: form.imageUrl,
        batchNumber: form.batchNumber,
        expiryDate: form.expiryDate,
        warehouseLocation: form.warehouseLocation,
        libyanRegistrationNo: form.libyanRegistrationNo,
        manufacturerCountry: form.manufacturerCountry,
        isB2BOnly: form.isB2BOnly,
        requiresPrescription: form.requiresPrescription,
        isFeatured: form.isFeatured,
        medicalCertifications: ['CE', 'ISO13485', 'FDCL-LY'],
        rating: 5.0,
        reviewCount: 0,
      });

      addToast({
        type: 'success',
        title: 'تمت إضافة المنتج الجديد للكتالوج 🇱🇾',
        description: `أضيف المنتج SKU: ${form.sku} بنجاح ويظهر فورياً للمشترين.`,
      });
    }

    setIsModalOpen(false);
  };

  const handleAdjustStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockProduct) return;
    adjustStock(stockProduct.id, stockAdjustmentQty, stockAdjustmentReason, 'سوبر أدمن المنصة');
    addToast({
      type: 'success',
      title: 'تم تعديل المخزون بنجاح',
      description: `تغير رصيد ${stockProduct.name} بمقدار ${stockAdjustmentQty > 0 ? '+' : ''}${stockAdjustmentQty} وحدة`,
    });
    setIsStockModalOpen(false);
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.batchNumber && p.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
    const matchesWarehouse = selectedWarehouse === 'all' || p.warehouseLocation === selectedWarehouse;
    return matchesSearch && matchesCategory && matchesWarehouse;
  });

  return (
    <div className="space-y-6 dir-rtl text-right">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              إدارة الكتالوج والمعدات الطبية
            </span>
            <span className="text-xs text-slate-400 font-mono">({products.length} منتج مسجل)</span>
          </div>
          <h1 className="text-2xl font-black text-white">المنتجات، المعدات والدفعات الطبية 🇱🇾</h1>
          <p className="text-xs text-slate-400 mt-1">
            إضافة وتعديل الأجهزة والمستلزمات، أرقام التشغيلات (Batches)، تواريخ انتهاء الصلاحية، وتوزيع المستودعات الليبية
          </p>
        </div>

        <Button onClick={handleOpenCreate} variant="medical" size="md" className="font-bold shadow-lg shadow-cyan-500/25">
          <Plus className="w-4 h-4 ml-1.5" />
          إضافة منتج طبي جديد
        </Button>
      </div>

      {/* Filters Bar */}
      <Card className="p-4 bg-slate-900/90 border-slate-800 text-white">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ابحث بالاسم، كود الـ SKU، أو رقم التشغيلة (Batch/Lot)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pr-10 pl-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="all">كافة التصنيفات الطبية</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedWarehouse}
              onChange={(e) => setSelectedWarehouse(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="all">كافة المستودعات بليبيا</option>
              <option value="مستودع طرابلس الرئيسي">مستودع طرابلس الرئيسي</option>
              <option value="مستودع بنغازي">مستودع بنغازي</option>
              <option value="مستودع مصراتة">مستودع مصراتة</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Products Table */}
      <Card className="p-0 bg-slate-900/90 border-slate-800 text-white overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3.5">المنتج والرمز (SKU)</th>
                <th className="p-3.5">التصنيف</th>
                <th className="p-3.5">السعر بالدينار الليبي</th>
                <th className="p-3.5">المخزون المتاح</th>
                <th className="p-3.5">التشغيلة والصلاحية</th>
                <th className="p-3.5">المستودع في ليبيا</th>
                <th className="p-3.5">النوع والتراخيص</th>
                <th className="p-3.5 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    لا توجد منتجات مطابقة لخيارات البحث الحالية
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.thumbnail || product.images[0]}
                          alt={product.name}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-700 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-white line-clamp-1">{product.name}</p>
                          <span className="font-mono text-[10px] text-cyan-400">{product.sku}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 text-slate-300">{product.categoryName}</td>
                    <td className="p-3.5">
                      <span className="font-bold text-emerald-400 font-mono text-sm block">
                        {formatPrice(product.price, 'LYD')}
                      </span>
                      {product.oldPrice && product.oldPrice > product.price && (
                        <span className="text-[10px] text-slate-500 line-through">
                          {formatPrice(product.oldPrice, 'LYD')}
                        </span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md font-bold font-mono text-[11px] ${
                            product.stock <= 5
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse'
                              : product.stock <= 15
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {product.stock} وحدة
                        </span>
                        <button
                          onClick={() => {
                            setStockProduct(product);
                            setStockAdjustmentQty(10);
                            setIsStockModalOpen(true);
                          }}
                          className="p-1 text-slate-400 hover:text-cyan-300 hover:bg-slate-800 rounded"
                          title="تعديل المخزون السريع"
                        >
                          <ArrowUpDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <p className="font-mono text-[11px] text-slate-200">{product.batchNumber || 'N/A'}</p>
                      {product.expiryDate && (
                        <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3 text-cyan-400" />
                          ينتهي: {product.expiryDate}
                        </p>
                      )}
                    </td>
                    <td className="p-3.5">
                      <span className="text-[11px] text-slate-300 flex items-center gap-1.5">
                        <Building className="w-3 h-3 text-brand-400" />
                        {product.warehouseLocation || 'مستودع طرابلس'}
                      </span>
                    </td>
                    <td className="p-3.5 space-y-1">
                      {product.isB2BOnly && (
                        <span className="block px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/20 text-teal-300 w-fit">
                          B2B مصحات
                        </span>
                      )}
                      {product.requiresPrescription && (
                        <span className="block px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 w-fit">
                          Rx وصفة طبية
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(product)}
                          className="p-1.5 text-slate-400 hover:text-cyan-300 hover:bg-slate-800 rounded-lg transition-colors"
                          title="تعديل المنتج"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`هل تريد بالتأكيد حذف منتج "${product.name}"؟`)) {
                              deleteProduct(product.id);
                              addToast({ type: 'info', title: 'تم حذف المنتج من الكتالوج' });
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                          title="حذف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Product Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'تعديل بيانات المنتج والمعدات الطبية' : 'إضافة منتج طبي جديد للكتالوج الليبي'}
      >
        <form onSubmit={handleSave} className="space-y-4 text-right max-h-[75vh] overflow-y-auto pr-1">
          <Input
            label="اسم المنتج الطبي"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="مثال: جهاز مراقبة العلامات الحيوية PulsePro 12"
            required
          />

          <Input
            label="الوصف المختصر"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            placeholder="شاشة 12 بوصة لغرف العمليات والعناية المركزة"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              label="رمز المنتج (SKU)"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              required
            />
            <Select
              label="التصنيف الطبي"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Input
              label="سعر البيع (دينار ليبي د.ل)"
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              required
            />
            <Input
              label="سعر التكلفة (د.ل)"
              type="number"
              value={form.costPrice}
              onChange={(e) => setForm({ ...form, costPrice: Number(e.target.value) })}
            />
            <Input
              label="السعر قبل الخصم (د.ل)"
              type="number"
              value={form.oldPrice}
              onChange={(e) => setForm({ ...form, oldPrice: Number(e.target.value) })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              label="الكمية المتوفرة بالمخزون"
              type="number"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
              required
            />
            <Input
              label="أقل كمية للطلب (MOQ)"
              type="number"
              value={form.minOrderQuantity}
              onChange={(e) => setForm({ ...form, minOrderQuantity: Number(e.target.value) })}
              required
            />
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-cyan-300">بيانات التشغيلة والامتثال الصحي الليبي</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                label="رقم التشغيلة / الدفعة (Batch/Lot No)"
                value={form.batchNumber}
                onChange={(e) => setForm({ ...form, batchNumber: e.target.value })}
                placeholder="LOT-2026-XXX"
              />
              <Input
                label="تاريخ انتهاء الصلاحية"
                type="date"
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Select
                label="المستودع في ليبيا"
                value={form.warehouseLocation}
                onChange={(e) => setForm({ ...form, warehouseLocation: e.target.value })}
                options={[
                  { value: 'مستودع طرابلس الرئيسي', label: 'مستودع طرابلس الرئيسي' },
                  { value: 'مستودع بنغازي', label: 'مستودع بنغازي' },
                  { value: 'مستودع مصراتة', label: 'مستودع مصراتة' },
                ]}
              />
              <Input
                label="رقم التسجيل بوزارة الصحة / مركز الرقابة"
                value={form.libyanRegistrationNo}
                onChange={(e) => setForm({ ...form, libyanRegistrationNo: e.target.value })}
                placeholder="MOH-LY-2026-XXXX"
              />
            </div>

            <Input
              label="بلد المنشأ / الشركة المصنعة"
              value={form.manufacturerCountry}
              onChange={(e) => setForm({ ...form, manufacturerCountry: e.target.value })}
              placeholder="ألمانيا / Germany"
            />
          </div>

          <ImageUploadInput
            label="صورة المنتج الطبية (رفع مباشر من الجهاز)"
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
            aspectRatio="square"
          />

          <Textarea
            label="الوصف الطبي والمواصفات الفنية"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 bg-slate-950 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white">حصري للمصحات (B2B)</label>
              <Switch checked={form.isB2BOnly} onCheckedChange={(c: boolean) => setForm({ ...form, isB2BOnly: c })} />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white">يتطلب وصفة (Rx)</label>
              <Switch checked={form.requiresPrescription} onCheckedChange={(c: boolean) => setForm({ ...form, requiresPrescription: c })} />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white">منتج مميز بالرئيسية</label>
              <Switch checked={form.isFeatured} onCheckedChange={(c: boolean) => setForm({ ...form, isFeatured: c })} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="medical">
              حفظ المنتج
            </Button>
          </div>
        </form>
      </Modal>

      {/* Stock Quick Adjustment Modal */}
      <Modal
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        title={`تعديل مخزون: ${stockProduct?.name}`}
      >
        <form onSubmit={handleAdjustStockSubmit} className="space-y-4 text-right">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
            <p className="text-xs text-slate-400">الرصيد الحالي بالمستودع:</p>
            <p className="text-lg font-bold text-cyan-300">{stockProduct?.stock} وحدة</p>
          </div>

          <Input
            label="مقدار التغيير (موجب للإضافة، سالب للخصم)"
            type="number"
            value={stockAdjustmentQty}
            onChange={(e) => setStockAdjustmentQty(Number(e.target.value))}
            placeholder="+10 أو -5"
            required
          />

          <Input
            label="سبب التعديل / رقم الفاتورة أو إذن الصرف"
            value={stockAdjustmentReason}
            onChange={(e) => setStockAdjustmentReason(e.target.value)}
            required
          />

          <div className="flex items-center justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setIsStockModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="medical">
              تأكيد حركة المخزون
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
