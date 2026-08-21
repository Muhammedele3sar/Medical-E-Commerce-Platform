import React, { useState } from 'react';
import { 
  Truck, 
  MapPin, 
  Plus, 
  Edit, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Search, 
  DollarSign, 
  Clock, 
  Globe, 
  ShieldCheck,
  PackageCheck
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Table } from '../../../components/ui/Table';
import { Switch } from '../../../components/ui/Switch';
import { toast } from '../../../components/ui/Toast';

interface ShippingMethod {
  id: string;
  name: string;
  description: string;
  price: number;
  estimatedDays: string;
  provider: string;
  isActive: boolean;
  isColdChain?: boolean;
}

interface ShippingZone {
  id: string;
  nameAr: string;
  cities: string[];
  shippingFee: number;
  estimatedDays: string;
  isActive: boolean;
}

export const AdminShippingPage: React.FC = () => {
  const [methods, setMethods] = useState<ShippingMethod[]>([
    {
      id: 'sm-1',
      name: 'الشحن الطبي السريع المبرد (Cold-Chain Express)',
      description: 'نقل مبرد ومعقم مخصص للأدوية والمستلزمات الحساسة للحرارة (2°C - 8°C)',
      price: 50.00,
      estimatedDays: '24-48 ساعة',
      provider: 'IQRAA Cold-Logistics',
      isActive: true,
      isColdChain: true,
    },
    {
      id: 'sm-2',
      name: 'الشحن الطبي القياسي لكافة مدن المملكة',
      description: 'شحن آمن ومعقم لكافة الأجهزة والمستهلكات الطبية',
      price: 35.00,
      estimatedDays: '2-4 أيام عمل',
      provider: 'SMSA / Aramex Medical',
      isActive: true,
      isColdChain: false,
    },
    {
      id: 'sm-3',
      name: 'التوريد المباشر للمستشفيات وغرف العمليات (B2B Bulk Freight)',
      description: 'توصيل شحنات أجهزة ثقيلة وتجهيز مستشفيات بواسطة شاحنات مجهزة وفريق تركيب',
      price: 150.00,
      estimatedDays: '1-3 أيام (مجدول)',
      provider: 'IQRAA Hospital Logistics',
      isActive: true,
      isColdChain: false,
    },
  ]);

  const [zones, setZones] = useState<ShippingZone[]>([
    {
      id: 'z-1',
      nameAr: 'منطقة الرياض والوسطى',
      cities: ['الرياض', 'الخرج', 'الدرعية', 'المجمعة', 'الدوادمي', 'شقراء'],
      shippingFee: 35.00,
      estimatedDays: '24-48 ساعة',
      isActive: true,
    },
    {
      id: 'z-2',
      nameAr: 'المنطقة الغربية (مكة، جدة، المدينة، الطائف)',
      cities: ['جدة', 'مكة المكرمة', 'المدينة المنورة', 'الطائف', 'ينبع', 'رابغ'],
      shippingFee: 45.00,
      estimatedDays: '2-3 أيام',
      isActive: true,
    },
    {
      id: 'z-3',
      nameAr: 'المنطقة الشرقية (الدمام والخبر والأحساء)',
      cities: ['الدمام', 'الخبر', 'الظهران', 'الجبيل', 'الأحساء', 'القطيف', 'حفر الباطن'],
      shippingFee: 45.00,
      estimatedDays: '2-3 أيام',
      isActive: true,
    },
    {
      id: 'z-4',
      nameAr: 'المناطق الجنوبية والشمالية',
      cities: ['أبها', 'خميس مشيط', 'جازان', 'تبوك', 'حائل', 'نجران', 'عرعر', 'سكاكا'],
      shippingFee: 60.00,
      estimatedDays: '3-5 أيام',
      isActive: true,
    },
  ]);

  const [freeShippingThreshold, setFreeShippingThreshold] = useState(500);
  const [activeTab, setActiveTab] = useState<'methods' | 'zones'>('methods');

  // Modal State
  const [isMethodModalOpen, setIsMethodModalOpen] = useState(false);
  const [editingMethod, setEditingMethod] = useState<ShippingMethod | null>(null);
  const [methodForm, setMethodForm] = useState({
    name: '',
    description: '',
    price: 35,
    estimatedDays: '2-3 أيام',
    provider: 'شركة شحن معتمدة',
    isActive: true,
    isColdChain: false,
  });

  // Toggle method active
  const handleToggleMethod = (id: string) => {
    setMethods(prev => prev.map(m => {
      if (m.id === id) {
        const updated = !m.isActive;
        toast({
          title: updated ? 'تم تفعيل طريقة الشحن' : 'تم تعطيل طريقة الشحن',
          message: `${m.name} أصبحت الآن ${updated ? 'متاحة للعملاء' : 'معطلة مؤقتاً'}`,
          type: updated ? 'success' : 'info',
        });
        return { ...m, isActive: updated };
      }
      return m;
    }));
  };

  // Save/Create method
  const handleSaveMethod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!methodForm.name) {
      toast({ title: 'خطأ', message: 'اسم طريقة الشحن مطلوب', type: 'error' });
      return;
    }

    if (editingMethod) {
      setMethods(prev => prev.map(m => m.id === editingMethod.id ? { ...m, ...methodForm } : m));
      toast({ title: 'تم التحديث', message: 'تم تحديث طريقة الشحن بنجاح', type: 'success' });
    } else {
      const newMethod: ShippingMethod = {
        id: `sm-${Date.now()}`,
        ...methodForm,
      };
      setMethods([newMethod, ...methods]);
      toast({ title: 'تمت الإضافة', message: 'تمت إضافة طريقة الشحن الجديدة بنجاح', type: 'success' });
    }

    setIsMethodModalOpen(false);
    setEditingMethod(null);
  };

  // Delete method
  const handleDeleteMethod = (id: string) => {
    setMethods(prev => prev.filter(m => m.id !== id));
    toast({ title: 'تم الحذف', message: 'تم حذف طريقة الشحن', type: 'success' });
  };

  // Update Free shipping threshold
  const handleSaveThreshold = () => {
    toast({
      title: 'تم حفظ إعدادات الشحن المجاني',
      message: `الطلبات التي تتجاوز ${freeShippingThreshold} ر.س ستتمتع بشحن مجاني تلقائياً`,
      type: 'success',
    });
  };

  return (
    <div className="space-y-6 dir-rtl text-right font-cairo">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Truck className="w-5 h-5 text-cyan-400" />
            إدارة الشحن، المناطق، والخدمات اللوجستية الطبية
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            إعداد خيارات التوصيل المبرد، أسعار الشحن حسب المناطق الجغرافية، وقواعد الشحن المجاني
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Tab switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('methods')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'methods' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              طرق الشحن
            </button>
            <button
              onClick={() => setActiveTab('zones')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'zones' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              المناطق والمدن
            </button>
          </div>

          <Button 
            variant="primary" 
            size="sm" 
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setEditingMethod(null);
              setMethodForm({
                name: '',
                description: '',
                price: 35,
                estimatedDays: '2-3 أيام',
                provider: 'شركة شحن معتمدة',
                isActive: true,
                isColdChain: false,
              });
              setIsMethodModalOpen(true);
            }}
          >
            إضافة طريقة شحن
          </Button>
        </div>
      </div>

      {/* Free Shipping Rule Banner Card */}
      <Card className="p-5 bg-gradient-to-r from-slate-900 via-slate-900 to-brand-950/40 border-slate-800 text-white flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
            <PackageCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">قاعدة الشحن الطبي المجاني التلقائي</h3>
            <p className="text-xs text-slate-300 mt-0.5">
              تطبيق خصم تكلفة الشحن بالكامل للطلبات التي تتجاوز قيمتها الحد الأدنى المحدد
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative">
            <input
              type="number"
              value={freeShippingThreshold}
              onChange={(e) => setFreeShippingThreshold(Number(e.target.value))}
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-emerald-400 w-32 text-center"
            />
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold">ر.س</span>
          </div>
          <Button variant="medical" size="sm" onClick={handleSaveThreshold}>
            تطبيق
          </Button>
        </div>
      </Card>

      {activeTab === 'methods' ? (
        /* Shipping Methods Grid */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {methods.map((m) => (
            <Card key={m.id} className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400">
                    <Truck className="w-5 h-5" />
                  </div>
                  <Switch
                    checked={m.isActive}
                    onChange={() => handleToggleMethod(m.id)}
                    aria-label={m.name}
                  />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white leading-tight">{m.name}</h3>
                    {m.isColdChain && (
                      <span className="text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.5 rounded font-bold">
                        مبرد ❄️
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                    {m.description}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">سعر الشحن الأساسي:</span>
                  <span className="font-mono font-bold text-emerald-400 text-sm">{m.price.toFixed(2)} ر.س</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">مدة التوصيل المقدرة:</span>
                  <span className="font-bold text-slate-200">{m.estimatedDays}</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">الناقل المعتمد:</span>
                  <span className="font-mono text-cyan-300 text-[11px]">{m.provider}</span>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <Button
                    variant="secondary"
                    size="xs"
                    className="flex-1"
                    leftIcon={<Edit className="w-3.5 h-3.5" />}
                    onClick={() => {
                      setEditingMethod(m);
                      setMethodForm({
                        name: m.name,
                        description: m.description,
                        price: m.price,
                        estimatedDays: m.estimatedDays,
                        provider: m.provider,
                        isActive: m.isActive,
                        isColdChain: !!m.isColdChain,
                      });
                      setIsMethodModalOpen(true);
                    }}
                  >
                    تعديل
                  </Button>

                  <Button
                    variant="danger"
                    size="xs"
                    leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                    onClick={() => handleDeleteMethod(m.id)}
                  >
                    حذف
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        /* Shipping Zones & Cities Rates */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {zones.map((zone) => (
            <Card key={zone.id} className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-5 h-5 text-rose-400" />
                  <h3 className="text-sm font-bold text-white">{zone.nameAr}</h3>
                </div>
                <Badge variant={zone.isActive ? 'success' : 'danger'} size="xs">
                  {zone.isActive ? 'مفعلة' : 'معطلة'}
                </Badge>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-2">المدن والمحافظات المغطاة:</span>
                <div className="flex flex-wrap gap-1.5">
                  {zone.cities.map((city) => (
                    <span key={city} className="text-[11px] bg-slate-950 border border-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">
                      {city}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-800">
                <div>
                  <span className="text-slate-400">تكلفة التوصيل: </span>
                  <strong className="text-emerald-400 font-mono text-sm">{zone.shippingFee} ر.س</strong>
                </div>
                <div>
                  <span className="text-slate-400">المدة: </span>
                  <strong className="text-slate-200">{zone.estimatedDays}</strong>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Method Modal */}
      <Modal
        isOpen={isMethodModalOpen}
        onClose={() => setIsMethodModalOpen(false)}
        title={editingMethod ? 'تعديل طريقة الشحن الطبية' : 'إضافة طريقة شحن جديدة'}
        size="md"
      >
        <form onSubmit={handleSaveMethod} className="space-y-4 dir-rtl text-right text-xs">
          <div>
            <label className="block text-slate-300 mb-1 font-bold">اسم طريقة الشحن *</label>
            <input
              type="text"
              required
              value={methodForm.name}
              onChange={(e) => setMethodForm({ ...methodForm, name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
              placeholder="مثال: الشحن المبرد السريع"
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">الوصف والتفاصيل</label>
            <textarea
              value={methodForm.description}
              onChange={(e) => setMethodForm({ ...methodForm, description: e.target.value })}
              rows={2}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
              placeholder="وصف تفاصيل الخدمة ودرجة الحرارة..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1 font-bold">سعر الشحن (ر.س) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={methodForm.price}
                onChange={(e) => setMethodForm({ ...methodForm, price: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1 font-bold">المدة المقدرة للتوصيل</label>
              <input
                type="text"
                value={methodForm.estimatedDays}
                onChange={(e) => setMethodForm({ ...methodForm, estimatedDays: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                placeholder="24-48 ساعة"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">اسم الشركة أو المزود اللوجستي</label>
            <input
              type="text"
              value={methodForm.provider}
              onChange={(e) => setMethodForm({ ...methodForm, provider: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
              placeholder="IQRAA Express / SMSA Medical"
            />
          </div>

          <div className="flex items-center gap-4 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={methodForm.isColdChain}
                onChange={(e) => setMethodForm({ ...methodForm, isColdChain: e.target.checked })}
                className="rounded border-slate-700 bg-slate-950 text-brand-600 focus:ring-0"
              />
              <span className="text-slate-300">نقل مبرد ومعقم (Cold-Chain)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={methodForm.isActive}
                onChange={(e) => setMethodForm({ ...methodForm, isActive: e.target.checked })}
                className="rounded border-slate-700 bg-slate-950 text-brand-600 focus:ring-0"
              />
              <span className="text-slate-300">مفعلة ونشطة في المتجر</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsMethodModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary" size="sm">
              حفظ طريقة الشحن
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
