import React, { useState } from 'react';
import { Tag, Plus, Trash2, Search, CheckCircle2, ToggleLeft, ToggleRight, Calendar, MapPin } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Modal } from '../../../components/ui/Modal';
import { useAdminStore } from '../../../store/adminStore';
import { useUIStore } from '../../../store/uiStore';
import { Coupon } from '../../../types/order';
import { formatPrice } from '../../../utils/currency';

export const AdminCouponsPage: React.FC = () => {
  const { coupons, addCoupon, toggleCoupon, deleteCoupon, settings } = useAdminStore();
  const { addToast } = useUIStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState<Coupon>({
    id: '',
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 10,
    minSpend: 200,
    maxDiscount: 500,
    targetCity: 'all',
    validUntil: '2026-12-31',
    isActive: true,
  });

  const handleOpenCreate = () => {
    setForm({
      id: `c-${Date.now()}`,
      code: `LYMED${Math.floor(10 + Math.random() * 90)}`,
      description: 'خصم ترويجي خاص للمستلزمات الطبية في ليبيا',
      discountType: 'percentage',
      discountValue: 10,
      minSpend: 250,
      maxDiscount: 500,
      targetCity: 'all',
      validUntil: '2026-12-31',
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code) return;

    addCoupon(form);
    addToast({
      type: 'success',
      title: 'تم إنشاء كود الخصم بنجاح 🇱🇾',
      description: `الكوبون "${form.code}" متاح الآن للعملاء والمصحات.`,
    });
    setIsModalOpen(false);
  };

  const filteredCoupons = coupons.filter(
    (c) =>
      c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 dir-rtl text-right">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
              الحملات الترويجية والخصومات
            </span>
            <span className="text-xs text-slate-400 font-mono">({coupons.length} كوبونات نشطة)</span>
          </div>
          <h1 className="text-2xl font-black text-white">كوبونات وقسائم الخصم الطبي 🇱🇾</h1>
          <p className="text-xs text-slate-400 mt-1">
            إنشاء قسائم تخفيض بنسبة مئوية أو قيمة ثابتة بالدينار الليبي واستهداف مدن معينة
          </p>
        </div>

        <Button onClick={handleOpenCreate} variant="medical" size="md" className="font-bold shadow-lg shadow-cyan-500/25">
          <Plus className="w-4 h-4 ml-1.5" />
          إنشاء كوبون خصم جديد
        </Button>
      </div>

      {/* Search Bar */}
      <Card className="p-4 bg-slate-900/90 border-slate-800 text-white">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="ابحث برمز الكوبون أو الوصف..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pr-10 pl-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </Card>

      {/* Coupons Table */}
      <Card className="p-0 bg-slate-900/90 border-slate-800 text-white overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3.5">رمز الكوبون</th>
                <th className="p-3.5">الوصف</th>
                <th className="p-3.5">نوع وقيمة الخصم</th>
                <th className="p-3.5">الحد الأدنى للشراء</th>
                <th className="p-3.5">المدينة المستهدفة</th>
                <th className="p-3.5">تاريخ الصلاحية</th>
                <th className="p-3.5">الحالة</th>
                <th className="p-3.5 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredCoupons.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="p-3.5 font-bold font-mono text-cyan-300 text-sm">
                    {coupon.code}
                  </td>
                  <td className="p-3.5 text-slate-300">{coupon.description}</td>
                  <td className="p-3.5">
                    <span className="font-bold text-emerald-400 font-mono">
                      {coupon.discountType === 'percentage'
                        ? `${coupon.discountValue}% خصم`
                        : `${formatPrice(coupon.discountValue, 'LYD')} خصم ثابت`}
                    </span>
                  </td>
                  <td className="p-3.5 font-mono text-slate-300">
                    {coupon.minSpend ? formatPrice(coupon.minSpend, 'LYD') : 'بدون حد'}
                  </td>
                  <td className="p-3.5">
                    <span className="text-slate-300 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-brand-400" />
                      {coupon.targetCity === 'all' || !coupon.targetCity ? 'كافة المدن الليبية' : coupon.targetCity}
                    </span>
                  </td>
                  <td className="p-3.5 font-mono text-slate-400">{coupon.validUntil}</td>
                  <td className="p-3.5">
                    <button
                      onClick={() => {
                        toggleCoupon(coupon.id);
                        addToast({ type: 'info', title: 'تم تعديل حالة الكوبون' });
                      }}
                      className="cursor-pointer"
                    >
                      {coupon.isActive ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          نشط
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                          معطل
                        </span>
                      )}
                    </button>
                  </td>
                  <td className="p-3.5 text-center">
                    <button
                      onClick={() => {
                        if (window.confirm(`هل أنت متأكد من حذف كوبون ${coupon.code}؟`)) {
                          deleteCoupon(coupon.id);
                          addToast({ type: 'info', title: 'تم حذف الكوبون' });
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Coupon Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="إنشاء كوبون خصم طبي جديد"
      >
        <form onSubmit={handleSave} className="space-y-4 text-right">
          <Input
            label="رمز الكوبون (Coupon Code)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            placeholder="مثال: LIBYA2026"
            required
          />

          <Input
            label="الوصف الترويجي"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="خصم 15% على مستلزمات العناية المركزة"
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="نوع الخصم"
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value as 'percentage' | 'fixed' })}
              options={[
                { value: 'percentage', label: 'نسبة مئوية (%)' },
                { value: 'fixed', label: 'مبلغ ثابت (دينار ليبي د.ل)' },
              ]}
            />
            <Input
              label="قيمة الخصم"
              type="number"
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="الحد الأدنى لقيمة الطلب (د.ل)"
              type="number"
              value={form.minSpend || 0}
              onChange={(e) => setForm({ ...form, minSpend: Number(e.target.value) })}
            />
            <Input
              label="تاريخ انتهاء الصلاحية"
              type="date"
              value={form.validUntil}
              onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
              required
            />
          </div>

          <Select
            label="المدينة الليبية المستهدفة"
            value={form.targetCity || 'all'}
            onChange={(e) => setForm({ ...form, targetCity: e.target.value })}
            options={[
              { value: 'all', label: 'كافة المدن الليبية' },
              ...settings.cities.map((c) => ({ value: c.nameAr, label: c.nameAr })),
            ]}
          />

          <div className="flex items-center justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="medical">
              حفظ الكوبون
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
