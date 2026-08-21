import React from 'react';
import { Award, Gift, Clock, Sparkles, CheckCircle2 } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Table } from '../../../components/ui/Table';
import { MOCK_REWARDS, MOCK_LOYALTY_HISTORY } from '../../../services/mockData';
import { useAuthStore } from '../../../store/authStore';
import { useUIStore } from '../../../store/uiStore';

export const LoyaltyPage: React.FC = () => {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();

  const userPoints = user?.loyaltyPoints || 340;

  const handleRedeem = (rewardTitle: string, pointsReq: number) => {
    if (userPoints < pointsReq) {
      addToast({
        type: 'error',
        title: 'رصيد النقاط غير كافٍ',
        description: `تحتاج إلى ${pointsReq} نقطة لاستبدال هذا الخصم`,
      });
    } else {
      addToast({
        type: 'success',
        title: 'تم استبدال المكافأة بنجاح',
        description: `تم توليد كود الخصم لـ ${rewardTitle}`,
      });
    }
  };

  return (
    <div className="space-y-6 dir-rtl text-right">
      <div>
        <h1 className="text-xl font-bold text-slate-900">برنامج نقاط الولاء ومكافآت إقرأ</h1>
        <p className="text-xs text-slate-500">اكسب نقاطاً مع كل عملية توريد طبية واستبدلها بقسائم شراء</p>
      </div>

      {/* Points Balance Card Banner */}
      <Card className="p-8 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white shadow-xl space-y-4 rounded-3xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
              <Award className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-xs font-bold text-amber-100 block">رصيد نقاط الولاء الحالي</span>
              <h2 className="text-3xl font-black">{userPoints} <span className="text-lg">نقطة</span></h2>
            </div>
          </div>
          <Badge variant="medical" size="md" className="bg-white/20 text-white border-white/30 font-bold">
            المستوى الذهبي Gold Member
          </Badge>
        </div>

        <p className="text-xs text-amber-100 leading-relaxed max-w-xl">
          اكسب نقطة واحدة مقابل كل 10 ريالات من مشترياتك الطبية وتجهيزات العيادات.
        </p>
      </Card>

      {/* Redeemable Rewards */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Gift className="w-4 h-4 text-amber-500" />
          المكافآت والقسائم المتاحة للاستبدال
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MOCK_REWARDS.map((reward) => (
            <Card key={reward.id} className="p-5 bg-white border-slate-200 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <Badge variant="warning" size="sm">{reward.pointsRequired} نقطة</Badge>
                <h4 className="text-sm font-bold text-slate-900 leading-snug">{reward.title}</h4>
                <p className="text-xs text-slate-500">{reward.description}</p>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRedeem(reward.title, reward.pointsRequired)}
                className="w-full font-bold border-amber-300 text-amber-900 hover:bg-amber-50"
              >
                استبدال المكافأة
              </Button>
            </Card>
          ))}
        </div>
      </div>

      {/* History Table */}
      <Card className="p-6 bg-white border-slate-200 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Clock className="w-4 h-4 text-brand-600" />
          سجل الحركات والكسب الفعلي للنقاط
        </h3>

        <Table
          columns={[
            { header: 'الوصف والحركة', cell: (t) => <span className="font-bold text-slate-900">{t.description}</span> },
            { 
              header: 'النقاط', 
              cell: (t) => (
                <span className={`font-mono font-bold ${t.points > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {t.points > 0 ? `+${t.points}` : t.points}
                </span>
              ) 
            },
            { header: 'التاريخ', cell: (t) => <span className="font-mono text-slate-500">{t.date}</span> },
          ]}
          data={MOCK_LOYALTY_HISTORY}
          keyExtractor={(t) => t.id}
        />
      </Card>
    </div>
  );
};
