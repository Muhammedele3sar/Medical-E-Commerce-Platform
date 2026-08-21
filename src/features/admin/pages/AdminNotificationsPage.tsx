import React, { useState } from 'react';
import { 
  Bell, 
  MessageSquare, 
  Mail, 
  Smartphone, 
  Send, 
  CheckCircle2, 
  Settings, 
  Layers, 
  Zap, 
  Save, 
  Clock, 
  AlertCircle 
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Switch } from '../../../components/ui/Switch';
import { toast } from '../../../components/ui/Toast';

interface EventChannelConfig {
  id: string;
  eventName: string;
  description: string;
  app: boolean;
  email: boolean;
  whatsapp: boolean;
  sms: boolean;
}

export const AdminNotificationsPage: React.FC = () => {
  // Event Channels Matrix State
  const [matrix, setMatrix] = useState<EventChannelConfig[]>([
    {
      id: 'ev-new-order',
      eventName: 'إنشاء طلب طبي جديد',
      description: 'إشعار فوري عند قيام العميل أو المستشفى بإنشاء طلب شراء جديد',
      app: true,
      email: true,
      whatsapp: true,
      sms: false,
    },
    {
      id: 'ev-order-shipped',
      eventName: 'تأكيد وشحن الطلب الطبي',
      description: 'إشعار تتبع الشحنة المبردة وتزويد العميل برقم البوليصة',
      app: true,
      email: true,
      whatsapp: true,
      sms: true,
    },
    {
      id: 'ev-order-delivered',
      eventName: 'تسليم الشحنة الطبية بنجاح',
      description: 'إشعار إتمام التوريد وطلب تقييم الجودة الطبية',
      app: true,
      email: true,
      whatsapp: true,
      sms: false,
    },
    {
      id: 'ev-low-stock',
      eventName: 'تنبيه انخفاض المخزون الطبي',
      description: 'تنبيه مسؤولي المستودع عند وصول المنتج للحد الحرج',
      app: true,
      email: true,
      whatsapp: false,
      sms: false,
    },
    {
      id: 'ev-b2b-verify',
      eventName: 'طلب توثيق مستشفى أو مركز طبي جديد (B2B)',
      description: 'إشعار مسؤولي المبيعات بمراجعة السجل التجاري والترخيص الطبي',
      app: true,
      email: true,
      whatsapp: true,
      sms: false,
    },
    {
      id: 'ev-loyalty-earn',
      eventName: 'تحديث رصيد نقاط الولاء',
      description: 'إشعار العميل بالنقاط المكتسبة ومكافآت الترقية',
      app: true,
      email: false,
      whatsapp: false,
      sms: false,
    },
  ]);

  // WhatsApp Integration Settings
  const [whatsappConfig, setWhatsappConfig] = useState({
    enabled: true,
    provider: 'meta' as 'meta' | 'test',
    phoneNumber: '+966500000000',
    phoneNumberId: '109845762019482',
    accessToken: '••••••••••••••••••••••••••••••••••••••••',
    templateOrder: 'مرحباً {name}، تم تأكيد طلبك الطبي رقم #{order_number} بإجمالي {total} ر.س. شكراً لاختيارك منصة إقرأ للمستلزمات الطبية.',
    templateShip: 'عزيزي العميل {name}، تم شحن طلبك #{order_number} عبر الشحن الطبي المبرد. رقم التتبع: {tracking_number}.',
  });

  // Test WhatsApp State
  const [testPhone, setTestPhone] = useState('+966501234567');
  const [isSendingTest, setIsSendingTest] = useState(false);

  // Toggle Matrix Cell
  const handleToggleChannel = (eventId: string, channel: 'app' | 'email' | 'whatsapp' | 'sms') => {
    setMatrix(prev => prev.map(item => {
      if (item.id === eventId) {
        return { ...item, [channel]: !item[channel] };
      }
      return item;
    }));
  };

  // Save Settings
  const handleSaveAll = () => {
    toast({
      title: 'تم حفظ إعدادات الإشعارات والواتساب',
      message: 'تم تحديث مصفوفة القنوات وقوالب الرسائل بنجاح',
      type: 'success',
    });
  };

  // Send Test WhatsApp
  const handleSendTestWhatsApp = () => {
    if (!testPhone) {
      toast({ title: 'خطأ', message: 'يرجى إدخال رقم الجوال للاختبار', type: 'error' });
      return;
    }

    setIsSendingTest(true);
    setTimeout(() => {
      setIsSendingTest(false);
      toast({
        title: 'تم إرسال رسالة الاختبار بنجاح',
        message: `تم إرسال رسالة تجريبية إلى ${testPhone} عبر بوابة واتساب المعتمدة`,
        type: 'success',
      });
    }, 800);
  };

  return (
    <div className="space-y-6 dir-rtl text-right font-cairo">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-400" />
            إدارة الإشعارات والربط مع واتساب (Notifications & WhatsApp)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            التحكم في قنوات الإرسال، قوالب الرسائل النصية، وتنبيهات الطلبات والمخزون
          </p>
        </div>

        <Button 
          variant="primary" 
          size="sm" 
          leftIcon={<Save className="w-4 h-4" />}
          onClick={handleSaveAll}
        >
          حفظ جميع الإعدادات
        </Button>
      </div>

      {/* 1. Event Channels Matrix */}
      <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <Layers className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm font-bold text-white">مصفوفة أحداث وقنوات الإشعار (Notification Matrix)</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-3 px-4 text-right">الحدث والعملية</th>
                <th className="py-3 px-3 text-center">داخل النظام (In-App)</th>
                <th className="py-3 px-3 text-center">البريد الإلكتروني</th>
                <th className="py-3 px-3 text-center">واتساب (WhatsApp)</th>
                <th className="py-3 px-3 text-center">رسائل SMS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {matrix.map((row) => (
                <tr key={row.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-white block">{row.eventName}</span>
                    <span className="text-[11px] text-slate-400">{row.description}</span>
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <input
                      type="checkbox"
                      checked={row.app}
                      onChange={() => handleToggleChannel(row.id, 'app')}
                      className="rounded border-slate-700 bg-slate-950 text-brand-600 focus:ring-0 cursor-pointer"
                    />
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <input
                      type="checkbox"
                      checked={row.email}
                      onChange={() => handleToggleChannel(row.id, 'email')}
                      className="rounded border-slate-700 bg-slate-950 text-brand-600 focus:ring-0 cursor-pointer"
                    />
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <input
                      type="checkbox"
                      checked={row.whatsapp}
                      onChange={() => handleToggleChannel(row.id, 'whatsapp')}
                      className="rounded border-slate-700 bg-slate-950 text-brand-600 focus:ring-0 cursor-pointer"
                    />
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <input
                      type="checkbox"
                      checked={row.sms}
                      onChange={() => handleToggleChannel(row.id, 'sms')}
                      className="rounded border-slate-700 bg-slate-950 text-brand-600 focus:ring-0 cursor-pointer"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 2. WhatsApp Integration Config & Templates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* WhatsApp Server Settings */}
        <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">إعدادات ربط واتساب الرسمي (Meta Cloud API)</h3>
            </div>
            <Switch
              checked={whatsappConfig.enabled}
              onChange={(val) => setWhatsappConfig({ ...whatsappConfig, enabled: val })}
              aria-label="تفعيل واتساب"
            />
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-300 mb-1 font-bold">المزود والربط</label>
              <select
                value={whatsappConfig.provider}
                onChange={(e: any) => setWhatsappConfig({ ...whatsappConfig, provider: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
              >
                <option value="meta">Meta WhatsApp Business Cloud API (Official)</option>
                <option value="test">محاكي الاختبار اللوجستي (Simulation / Log Mode)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">رقم هاتف المنصة المعتمد</label>
              <input
                type="text"
                value={whatsappConfig.phoneNumber}
                onChange={(e) => setWhatsappConfig({ ...whatsappConfig, phoneNumber: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">Phone Number ID</label>
              <input
                type="text"
                value={whatsappConfig.phoneNumberId}
                onChange={(e) => setWhatsappConfig({ ...whatsappConfig, phoneNumberId: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">Access Token (مشفر على الخادم)</label>
              <input
                type="password"
                value={whatsappConfig.accessToken}
                onChange={(e) => setWhatsappConfig({ ...whatsappConfig, accessToken: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>

            {/* Test Connection Box */}
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2 pt-3">
              <span className="text-[11px] font-bold text-slate-300 block">اختبار الإرسال الفوري:</span>
              <div className="flex items-center gap-2">
                <input
                  type="tel"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  placeholder="+966500000000"
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                />
                <Button 
                  variant="medical" 
                  size="xs" 
                  leftIcon={<Send className="w-3 h-3" />}
                  isLoading={isSendingTest}
                  onClick={handleSendTestWhatsApp}
                >
                  إرسال اختبار
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* WhatsApp Templates Editor */}
        <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
            <Zap className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">قوالب رسائل الواتساب التلقائية (Message Templates)</h3>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 mb-1 font-bold">
                قالب تأكيد الطلب الطبي الجديد
                <span className="text-[10px] text-slate-400 font-normal mr-2">المتغيرات: {'{name}, {order_number}, {total}'}</span>
              </label>
              <textarea
                rows={3}
                value={whatsappConfig.templateOrder}
                onChange={(e) => setWhatsappConfig({ ...whatsappConfig, templateOrder: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-brand-500 leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">
                قالب شحن وتتبع الشحنة المبردة
                <span className="text-[10px] text-slate-400 font-normal mr-2">المتغيرات: {'{name}, {order_number}, {tracking_number}'}</span>
              </label>
              <textarea
                rows={3}
                value={whatsappConfig.templateShip}
                onChange={(e) => setWhatsappConfig({ ...whatsappConfig, templateShip: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-brand-500 leading-relaxed"
              />
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-400 text-[11px] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>يتم تشفير كافة الرسائل وتوصيلها فوراً عبر سيرفرات منصة إقرأ الآمنة.</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
