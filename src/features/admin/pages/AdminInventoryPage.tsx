import React, { useState } from 'react';
import { 
  Boxes, 
  AlertTriangle, 
  Calendar, 
  Building, 
  ArrowUpDown, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  History, 
  RefreshCw 
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { useAdminStore } from '../../../store/adminStore';
import { useUIStore } from '../../../store/uiStore';
import { Product } from '../../../types/product';
import { formatPrice } from '../../../utils/currency';

export const AdminInventoryPage: React.FC = () => {
  const { products, inventoryLogs, adjustStock } = useAdminStore();
  const { addToast } = useUIStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'inventory' | 'expiries' | 'logs'>('inventory');

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [adjustmentQty, setAdjustmentQty] = useState(10);
  const [adjustmentReason, setAdjustmentReason] = useState('شحنة توريد جديدة من الميناء');

  const handleOpenAdjust = (p: Product) => {
    setSelectedProduct(p);
    setAdjustmentQty(10);
    setAdjustmentReason('توريد دفعة إنتاج حديثة');
    setIsStockModalOpen(true);
  };

  const handleSaveAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    adjustStock(selectedProduct.id, adjustmentQty, adjustmentReason, 'سوبر أدمن المنصة');
    addToast({
      type: 'success',
      title: 'تم تسجيل حركة المخزون بنجاح',
      description: `تم تحديث رصيد ${selectedProduct.name} في ${selectedProduct.warehouseLocation || 'مستودع طرابلس'}`,
    });
    setIsStockModalOpen(false);
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.batchNumber && p.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesWarehouse = warehouseFilter === 'all' || p.warehouseLocation === warehouseFilter;
    return matchesSearch && matchesWarehouse;
  });

  const lowStockProducts = products.filter((p) => p.stock <= 10);
  const expiringProducts = products.filter((p) => {
    if (!p.expiryDate) return false;
    const expiryYear = new Date(p.expiryDate).getFullYear();
    return expiryYear <= new Date().getFullYear() + 2;
  });

  return (
    <div className="space-y-6 dir-rtl text-right">
      {/* Top Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              إدارة سلاسل الإمداد والمخازن الليبية
            </span>
            <span className="text-xs text-slate-400 font-mono">({products.reduce((sum, p) => sum + p.stock, 0)} قطعة مخزنة)</span>
          </div>
          <h1 className="text-2xl font-black text-white">إدارة المخزون، الدفعات والرقابة الدوائية 🇱🇾</h1>
          <p className="text-xs text-slate-400 mt-1">
            متابعة مستودعات طرابلس وبنغازي ومصراتة، رصد أرقام التشغيلات (Batches)، وتنبيهات تواريخ انتهاء الصلاحية
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs">
            <span className="text-slate-400">مخزون منخفض: </span>
            <span className="font-bold text-amber-400">{lowStockProducts.length} سلع</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs">
            <span className="text-slate-400">صلاحية قريبة: </span>
            <span className="font-bold text-rose-400">{expiringProducts.length} دفعات</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'inventory'
              ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30 border border-cyan-400/40'
              : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Boxes className="w-4 h-4" />
          <span>أرصدة المستودعات الحالية</span>
        </button>

        <button
          onClick={() => setActiveTab('expiries')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'expiries'
              ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30 border border-cyan-400/40'
              : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4 text-rose-400" />
          <span>تنبيهات انتهاء الصلاحية ({expiringProducts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'logs'
              ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30 border border-cyan-400/40'
              : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <History className="w-4 h-4 text-cyan-400" />
          <span>سجل حركات المخزون والواردات</span>
        </button>
      </div>

      {/* Tab 1: Current Inventory */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <Card className="p-4 bg-slate-900/90 border-slate-800 text-white">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="ابحث بالاسم، كود الـ SKU، أو رقم التشغيلة..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pr-10 pl-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <select
                  value={warehouseFilter}
                  onChange={(e) => setWarehouseFilter(e.target.value)}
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

          <Card className="p-0 bg-slate-900/90 border-slate-800 text-white overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3.5">المنتج الطبي</th>
                    <th className="p-3.5">المستودع في ليبيا</th>
                    <th className="p-3.5">رقم التشغيلة (Batch)</th>
                    <th className="p-3.5">تاريخ انتهاء الصلاحية</th>
                    <th className="p-3.5">الرصيد المتاح</th>
                    <th className="p-3.5">القيمة الإجمالية (د.ل)</th>
                    <th className="p-3.5 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="p-3.5">
                        <p className="font-bold text-white line-clamp-1">{product.name}</p>
                        <span className="font-mono text-[10px] text-cyan-400">{product.sku}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="text-slate-300 flex items-center gap-1.5">
                          <Building className="w-3 h-3 text-brand-400" />
                          {product.warehouseLocation || 'مستودع طرابلس الرئيسي'}
                        </span>
                      </td>
                      <td className="p-3.5 font-mono text-slate-300">{product.batchNumber || 'LOT-2026-STD'}</td>
                      <td className="p-3.5">
                        <span className="font-mono text-slate-300">{product.expiryDate || '2030-12-31'}</span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-md font-bold font-mono text-xs ${
                            product.stock <= 5
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : product.stock <= 15
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {product.stock} قطعة
                        </span>
                      </td>
                      <td className="p-3.5 font-mono font-bold text-emerald-400">
                        {formatPrice(product.stock * product.price, 'LYD')}
                      </td>
                      <td className="p-3.5 text-center">
                        <Button
                          onClick={() => handleOpenAdjust(product)}
                          variant="outline"
                          size="sm"
                          className="text-xs text-cyan-300 border-slate-700 hover:bg-slate-800"
                        >
                          <ArrowUpDown className="w-3.5 h-3.5 ml-1.5" />
                          تعديل الرصيد
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: Expiry Tracker */}
      {activeTab === 'expiries' && (
        <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
            <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">الرقابة على صلاحية الأدوية والمستلزمات المعقمة</h2>
              <p className="text-xs text-slate-400">كشف ذكي للمنتجات الطبية لضمان سلامة المرضى والامتثال لمركز الرقابة الليبي</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {expiringProducts.map((product) => (
              <div key={product.id} className="p-4 rounded-xl bg-slate-950 border border-rose-900/40 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white">{product.name}</h4>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    تنبيه صلاحية
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-mono">
                  رقم التشغيلة: <span className="text-cyan-300">{product.batchNumber}</span> | المستودع: {product.warehouseLocation}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                  <span className="text-rose-400 font-bold flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" /> ينتهي في: {product.expiryDate}
                  </span>
                  <span className="text-slate-300 font-mono font-bold">المتبقي بالمخزن: {product.stock} وحدة</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tab 3: Inventory Movement Logs */}
      {activeTab === 'logs' && (
        <Card className="p-0 bg-slate-900/90 border-slate-800 text-white overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-cyan-400" />
              سجل تدفق الواردات والمبيعات بالمستودعات
            </h3>
            <span className="text-xs text-slate-400 font-mono">{inventoryLogs.length} حركة مسجلة</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3.5">المنتج</th>
                  <th className="p-3.5">نوع الحركة</th>
                  <th className="p-3.5">التغيير</th>
                  <th className="p-3.5">المستودع</th>
                  <th className="p-3.5">السبب / البيان</th>
                  <th className="p-3.5">المسؤول</th>
                  <th className="p-3.5">التاريخ والوقت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {inventoryLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40">
                    <td className="p-3.5 font-bold text-white">{log.productName}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          log.change > 0
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {log.type === 'restock' ? 'توريد وارد' : log.type === 'sale' ? 'صرف مبيعات' : 'تسوية مخزنية'}
                      </span>
                    </td>
                    <td className="p-3.5 font-mono font-bold">
                      <span className={log.change > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {log.change > 0 ? `+${log.change}` : log.change}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-300">{log.warehouseLocation || 'مستودع طرابلس'}</td>
                    <td className="p-3.5 text-slate-400">{log.reason}</td>
                    <td className="p-3.5 text-cyan-300">{log.performedBy}</td>
                    <td className="p-3.5 text-slate-400 font-mono">
                      {new Date(log.createdAt).toLocaleString('ar-LY')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Stock Adjustment Modal */}
      {selectedProduct && (
        <Modal
          isOpen={isStockModalOpen}
          onClose={() => setIsStockModalOpen(false)}
          title={`تسوية مخزون: ${selectedProduct.name}`}
        >
          <form onSubmit={handleSaveAdjust} className="space-y-4 text-right">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
              <p className="text-xs text-slate-400">الرصيد الحالي بالمستودع:</p>
              <p className="text-base font-bold text-cyan-300">{selectedProduct.stock} وحدة</p>
              <p className="text-[11px] text-slate-400">المستودع: {selectedProduct.warehouseLocation}</p>
            </div>

            <Input
              label="الكمية المراد إضافتها أو خصمها (+ للوارد، - للمنصرف)"
              type="number"
              value={adjustmentQty}
              onChange={(e) => setAdjustmentQty(Number(e.target.value))}
              required
            />

            <Input
              label="بيان الحركة / رقم إذن التوريد أو الفاتورة"
              value={adjustmentReason}
              onChange={(e) => setAdjustmentReason(e.target.value)}
              required
            />

            <div className="flex items-center justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsStockModalOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit" variant="medical">
                تأكيد الحركة
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
