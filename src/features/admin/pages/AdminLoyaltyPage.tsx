import React, { useState } from 'react';
import { 
  Award, 
  Plus, 
  Gift, 
  Settings, 
  Users, 
  Coins, 
  RefreshCcw, 
  CheckCircle2, 
  TrendingUp,
  Tag,
  Clock,
  Edit,
  Trash2
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Table } from '../../../components/ui/Table';
import { Switch } from '../../../components/ui/Switch';
import { toast } from '../../../components/ui/Toast';

interface LoyaltyReward {
  id: string;
  title: string;
  pointsRequired: number;
  discountValue: number;
  couponCode: string;
  isActive: boolean;
  timesClaimed: number;
}

interface LoyaltyLog {
  id: string;
  customerName: string;
  type: 'earn' | 'redeem' | 'adjustment';
  points: number;
  reason: string;
  date: string;
}

export const AdminLoyaltyPage: React.FC = () => {
  const [isEnabled, setIsEnabled] = useState(true);
  const [earnRate, setEarnRate] = useState(10); // 1 point per 10 SAR
  const [redemptionRate, setRedemptionRate] = useState(100); // 100 points = 10 SAR
  const [pointValue, setPointValue] = useState(0.10); // 1 point = 0.10 SAR
  const [minRedeemPoints, setMinRedeemPoints] = useState(50);

  const [rewards, setRewards] = useState<LoyaltyReward[]>([
    {
      id: 'rew-1',
      title: 'قسيمة خصم 50 ريال للمستلزمات المعقمة',
      pointsRequired: 500,
      discountValue: 50,
      couponCode: 'MED-LOYAL-50',
      isActive: true,
      timesClaimed: 42,
    },
    {
      id: 'rew-2',
      title: 'قسيمة خصم 100 ريال لأجهزة التشخيص والمراقبة',
      pointsRequired: 1000,
      discountValue: 100,
      couponCode: 'MED-LOYAL-100',
      isActive: true,
      timesClaimed: 28,
    },
    {
      id: 'rew-3',
      title: 'شحن مجاني لكافة مدن المملكة للطلب القادم',
      pointsRequired: 250,
      discountValue: 45,
      couponCode: 'FREE-MED-SHIP',
      isActive: true,
      timesClaimed: 89,
    },
    {
      id: 'rew-4',
      title: 'قسيمة خصم 250 ريال للطلبات المؤسسية وعيادات الأسنان',
      pointsRequired: 2500,
      discountValue: 250,
      couponCode: 'CLINIC-VIP-250',
      isActive: true,
      timesClaimed: 14,
    },
  ]);

  const [logs, setLogs] = useState<LoyaltyLog[]>([
    {
      id: 'll-1',
      customerName: 'د. أحمد المنصوري',
      type: 'earn',
      points: 145,
      reason: 'مكافأة إتمام طلب طبي #IQR-2026-892',
      date: '2026-08-20 18:30',
    },
    {
      id: 'll-2',
      customerName: 'د. فاطمة الزهراني',
      type: 'redeem',
      points: -500,
      reason: 'استبدال قسيمة خصم 50 ر.س (كود: MED-LOYAL-50)',
      date: '2026-08-20 14:10',
    },
    {
      id: 'll-3',
      customerName: 'مستشفى الأمل التخصصي',
      type: 'adjustment',
      points: 300,
      reason: 'مكافأة ترقية تصنيف المؤسسة الطبية إلى الشريك البلاتيني',
      date: '2026-08-19 11:20',
    },
  ]);

  // Modal State
  const [isRewardModalOpen, setIsRewardModalOpen] = useState(false);
  const [editingReward, setEditingReward] = useState<LoyaltyReward | null>(null);
  const [rewardForm, setRewardForm] = useState({
    title: '',
    pointsRequired: 500,
    discountValue: 50,
    couponCode: '',
    isActive: true,
  });

  const handleSaveConfig = () => {
    toast({
      title: 'تم حفظ قواعد برنامج الولاء',
      message: 'تم تحديث معدلات اكتساب واستبدال النقاط في النظام بنجاح',
      type: 'success',
    });
  };

  const handleSaveReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rewardForm.title || !rewardForm.couponCode) {
      toast({ title: 'خطأ', message: 'يرجى ملء جميع الحقول المطلوبة', type: 'error' });
      return;
    }

    if (editingReward) {
      setRewards(prev => prev.map(r => r.id === editingReward.id ? { ...r, ...rewardForm } : r));
      toast({ title: 'تم التحديث', message: 'تم تحديث مكافأة الولاء', type: 'success' });
    } else {
      const newRew: LoyaltyReward = {
        id: `rew-${Date.now()}`,
        ...rewardForm,
        timesClaimed: 0,
      };
      setRewards([newRew, ...rewards]);
      toast({ title: 'تمت الإضافة', message: 'تمت إضافة المكافأة إلى كتالوج الولاء', type: 'success' });
    }

    setIsRewardModalOpen(false);
    setEditingReward(null);
  };

  const handleDeleteReward = (id: string) => {
    setRewards(prev => prev.filter(r => r.id !== id));
    toast({ title: 'تم الحذف', message: 'تم حذف المكافأة بنجاح', type: 'success' });
  };

  return (
    <div className="space-y-6 dir-rtl text-right font-cairo">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            إدارة برنامج الولاء ومكافآت الأطباء والعملاء
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            ضبط قواعد اكتساب النقاط، شروط الاستبدال، وإدارة قسائم الهدايا والمكافآت الترويجية
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
            <span className="text-xs text-slate-300 font-bold">حالة برنامج الولاء:</span>
            <Switch
              checked={isEnabled}
              onChange={(val) => {
                setIsEnabled(val);
                toast({
                  title: val ? 'تم تفعيل برنامج الولاء' : 'تم تعطيل برنامج الولاء',
                  message: val ? 'يتم الآن احتساب النقاط للعملاء تلقائياً' : 'تم إيقاف احتساب النقاط مؤقتاً',
                  type: val ? 'success' : 'warning',
                });
              }}
              aria-label="تفعيل برنامج الولاء"
            />
          </div>

          <Button 
            variant="primary" 
            size="sm" 
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setEditingReward(null);
              setRewardForm({
                title: '',
                pointsRequired: 500,
                discountValue: 50,
                couponCode: `MED-${Math.floor(100 + Math.random() * 900)}`,
                isActive: true,
              });
              setIsRewardModalOpen(true);
            }}
          >
            إضافة مكافأة جديدة
          </Button>
        </div>
      </div>

      {/* Program Config Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-slate-900/90 border-slate-800 text-white space-y-2">
          <span className="text-xs text-slate-400 block font-bold">معدل الاكتساب (SAR لكل نقطة)</span>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={earnRate}
              onChange={(e) => setEarnRate(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-amber-400"
            />
            <span className="text-xs text-slate-400 shrink-0">ر.س = 1 نقطة</span>
          </div>
          <p className="text-[10px] text-slate-400">العميل يكسب نقطة واحدة مقابل كل {earnRate} ر.س ينفقها</p>
        </Card>

        <Card className="p-4 bg-slate-900/90 border-slate-800 text-white space-y-2">
          <span className="text-xs text-slate-400 block font-bold">قيمة النقطة النقدية (SAR)</span>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.01"
              value={pointValue}
              onChange={(e) => setPointValue(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-emerald-400"
            />
            <span className="text-xs text-slate-400 shrink-0">ر.س</span>
          </div>
          <p className="text-[10px] text-slate-400">100 نقطة تساوي {(pointValue * 100).toFixed(2)} ريال سعودي</p>
        </Card>

        <Card className="p-4 bg-slate-900/90 border-slate-800 text-white space-y-2">
          <span className="text-xs text-slate-400 block font-bold">الحد الأدنى لاستبدال النقاط</span>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={minRedeemPoints}
              onChange={(e) => setMinRedeemPoints(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-cyan-400"
            />
            <span className="text-xs text-slate-400 shrink-0">نقطة</span>
          </div>
          <p className="text-[10px] text-slate-400">يجب على العميل جمع {minRedeemPoints} نقطة على الأقل للاستبدال</p>
        </Card>

        <Card className="p-4 bg-slate-900/90 border-slate-800 text-white flex flex-col justify-between">
          <div>
            <span className="text-xs text-slate-400 block font-bold">حفظ القواعد</span>
            <p className="text-[10px] text-slate-400 mt-1">تطبيق التعديلات الحسابية على كافة عمليات الشراء القادمة</p>
          </div>
          <Button variant="medical" size="xs" onClick={handleSaveConfig} className="w-full mt-2">
            حفظ وتطبيق القواعد
          </Button>
        </Card>
      </div>

      {/* Rewards Catalog Table */}
      <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Gift className="w-4 h-4 text-rose-400" />
            كتالوج قسائم ومكافآت الولاء المتاحة
          </h3>
          <span className="text-xs text-slate-400 font-mono">{rewards.length} مكافآت مسجلة</span>
        </div>

        <div className="overflow-x-auto">
          <Table
            columns={[
              { 
                header: 'اسم القسيمة والمكافأة', 
                cell: (r) => (
                  <div>
                    <span className="font-bold text-slate-200 text-xs block">{r.title}</span>
                    <span className="text-[11px] text-slate-400 font-mono">تم الاستبدال {r.timesClaimed} مرة</span>
                  </div>
                ) 
              },
              { 
                header: 'النقاط المطلوبة', 
                cell: (r) => <span className="font-bold text-amber-400 font-mono text-xs">{r.pointsRequired} نقطة</span> 
              },
              { 
                header: 'رمز الكوبون المنشأ', 
                cell: (r) => <span className="font-mono text-cyan-300 font-bold bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-xs">{r.couponCode}</span> 
              },
              { 
                header: 'قيمة الخصم', 
                cell: (r) => <span className="font-bold text-emerald-400 font-mono text-xs">{r.discountValue} ر.س</span> 
              },
              {
                header: 'الحالة',
                cell: (r) => <Badge variant={r.isActive ? 'success' : 'danger'} size="xs">{r.isActive ? 'متاحة' : 'معطلة'}</Badge>
              },
              {
                header: 'الإجراءات',
                cell: (r) => (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="xs"
                      leftIcon={<Edit className="w-3.5 h-3.5" />}
                      onClick={() => {
                        setEditingReward(r);
                        setRewardForm({
                          title: r.title,
                          pointsRequired: r.pointsRequired,
                          discountValue: r.discountValue,
                          couponCode: r.couponCode,
                          isActive: r.isActive,
                        });
                        setIsRewardModalOpen(true);
                      }}
                    >
                      تعديل
                    </Button>
                    <Button
                      variant="danger"
                      size="xs"
                      leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                      onClick={() => handleDeleteReward(r.id)}
                    >
                      حذف
                    </Button>
                  </div>
                )
              }
            ]}
            data={rewards}
            keyExtractor={(r) => r.id}
            className="border-slate-800 bg-slate-950 text-slate-200 text-xs"
          />
        </div>
      </Card>

      {/* Recent Points Ledger */}
      <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyan-400" />
          سجل حركات اكتساب واستبدال النقاط الأحدث
        </h3>

        <div className="overflow-x-auto">
          <Table
            columns={[
              { header: 'العميل', cell: (l) => <span className="font-bold text-slate-200 text-xs">{l.customerName}</span> },
              { 
                header: 'نوع الحركة', 
                cell: (l) => {
                  const variants: Record<string, { label: string; variant: 'success' | 'warning' | 'primary' }> = {
                    earn: { label: 'اكتساب نقاط', variant: 'success' },
                    redeem: { label: 'استبدال قسيمة', variant: 'warning' },
                    adjustment: { label: 'تعديل إداري', variant: 'primary' },
                  };
                  const conf = variants[l.type] || { label: l.type, variant: 'primary' };
                  return <Badge variant={conf.variant} size="xs">{conf.label}</Badge>;
                }
              },
              { 
                header: 'النقاط', 
                cell: (l) => (
                  <span className={`font-mono font-bold text-xs ${l.points > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {l.points > 0 ? `+${l.points}` : l.points} نقطة
                  </span>
                ) 
              },
              { header: 'التفاصيل والسبب', cell: (l) => <span className="text-xs text-slate-300">{l.reason}</span> },
              { header: 'التاريخ والوقت', cell: (l) => <span className="text-[11px] font-mono text-slate-400">{l.date}</span> },
            ]}
            data={logs}
            keyExtractor={(l) => l.id}
            className="border-slate-800 bg-slate-950 text-slate-200 text-xs"
          />
        </div>
      </Card>

      {/* Add / Edit Reward Modal */}
      <Modal
        isOpen={isRewardModalOpen}
        onClose={() => setIsRewardModalOpen(false)}
        title={editingReward ? 'تعديل قسيمة المكافأة' : 'إضافة مكافأة ولاء جديدة'}
        size="md"
      >
        <form onSubmit={handleSaveReward} className="space-y-4 dir-rtl text-right text-xs">
          <div>
            <label className="block text-slate-300 mb-1 font-bold">اسم القسيمة والمكافأة *</label>
            <input
              type="text"
              required
              value={rewardForm.title}
              onChange={(e) => setRewardForm({ ...rewardForm, title: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
              placeholder="مثال: خصم 50 ريال على الأجهزة الطبية"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1 font-bold">النقاط المطلوبة للاستبدال *</label>
              <input
                type="number"
                required
                value={rewardForm.pointsRequired}
                onChange={(e) => setRewardForm({ ...rewardForm, pointsRequired: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1 font-bold">قيمة الخصم (ر.س) *</label>
              <input
                type="number"
                required
                value={rewardForm.discountValue}
                onChange={(e) => setRewardForm({ ...rewardForm, discountValue: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">رمز الكوبون المولد للعميل *</label>
            <input
              type="text"
              required
              value={rewardForm.couponCode}
              onChange={(e) => setRewardForm({ ...rewardForm, couponCode: e.target.value.toUpperCase() })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono uppercase"
              placeholder="MED-REWARD-50"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rewardForm.isActive}
                onChange={(e) => setRewardForm({ ...rewardForm, isActive: e.target.checked })}
                className="rounded border-slate-700 bg-slate-950 text-brand-600 focus:ring-0"
              />
              <span className="text-slate-300">مكافأة نشطة ومتاحة في حسابات العملاء</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsRewardModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary" size="sm">
              حفظ المكافأة
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
