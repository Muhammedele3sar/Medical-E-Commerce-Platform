import React from 'react';
import { Bell, Truck, AlertTriangle, ShieldCheck, Tag } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';

export const NotificationListPage: React.FC = () => {
  const notifications = [
    { id: 'n-1', title: 'تم شحن طلبك #IQR-2026-901', body: 'الشحنة الطبية في الطريق إلى عيادتك عبر السيارة المبردة TRK-884920', type: 'shipping', date: 'منذ ساعتين' },
    { id: 'n-2', title: 'تنبيه مخزون: توفر قفازات نيتريل S', body: 'تم إعادة توفير القفازات المعتمدة في المخزن الرئيسي', type: 'stock', date: 'منذ يوم واحد' },
    { id: 'n-3', title: 'تحديث الرصيد الائتماني للمؤسسة', body: 'تم اعتماد الحد الائتماني البالغ 250,000 ريال بحساب مستشفى الأمل', type: 'b2b', date: 'منذ 3 أيام' },
  ];

  return (
    <div className="space-y-6 dir-rtl text-right">
      <div>
        <h1 className="text-xl font-bold text-slate-900">التنبيهات والإشعارات الطبية</h1>
        <p className="text-xs text-slate-500">إشعارات الشحن وتحديثات المخزون والاعتمادات</p>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <Card key={n.id} className="p-4 bg-white border-slate-200 flex items-start gap-4 hover:bg-slate-50">
            <div className="p-2.5 bg-brand-50 text-brand-600 rounded-2xl shrink-0 mt-0.5">
              <Bell className="w-5 h-5" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900">{n.title}</h4>
                <span className="text-[10px] text-slate-400 font-mono">{n.date}</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{n.body}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
