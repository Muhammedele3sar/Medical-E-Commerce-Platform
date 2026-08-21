import React from 'react';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  Building2, 
  AlertTriangle, 
  Package, 
  Truck, 
  ArrowUpRight, 
  FileText, 
  MapPin, 
  Coins, 
  Calendar,
  CheckCircle2,
  Plus
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { useAdminStore } from '../../../store/adminStore';
import { formatPrice } from '../../../utils/currency';
import { Link } from 'react-router-dom';

export const AdminOverviewPage: React.FC = () => {
  const { getStats, orders, products, settings, organizations, rfqQuotations } = useAdminStore();
  const stats = getStats();

  const recentOrders = orders.slice(0, 5);

  // Group sales by Libyan city
  const citySales: Record<string, number> = {};
  orders.forEach((o) => {
    const city = o.shippingAddress.city || 'طرابلس';
    citySales[city] = (citySales[city] || 0) + o.total;
  });

  const citySalesList = Object.entries(citySales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-6 dir-rtl text-right">
      {/* Top Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-900 to-brand-950/80 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brand-500/20 text-cyan-300 border border-cyan-500/30">
              لوحة قيادة السوبر أدمن 🇱🇾
            </span>
            <span className="text-xs text-slate-400 font-mono">IQRAA HEALTHCARE OS</span>
          </div>
          <h1 className="text-2xl font-black text-white">مرحباً بك في مركز قيادة متجر إقرأ الطبي بليبيا</h1>
          <p className="text-xs text-slate-400">
            متابعة حية للمبيعات بالدينار الليبي (د.ل)، طلبيات المستشفيات، بوالص الشحن عبر المدن الليبية، والمخزون
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/admin/products">
            <Button variant="medical" size="sm" className="font-bold shadow-lg shadow-cyan-500/20 text-xs">
              <Plus className="w-4 h-4 ml-1.5" />
              إضافة منتج جديد
            </Button>
          </Link>
          <Link to="/admin/settings">
            <Button variant="outline" size="sm" className="border-slate-700 text-xs text-slate-300 hover:text-white">
              إعدادات ليبيا
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <Card className="p-5 bg-slate-900/90 border-slate-800 text-white space-y-2 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">إجمالي المبيعات المعتمدة</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-emerald-400 font-mono">
            {formatPrice(stats.totalRevenue, 'LYD')}
          </h3>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+22.4% نمو شهري مقارنة بالشهر السابق</span>
          </div>
        </Card>

        {/* Total Orders */}
        <Card className="p-5 bg-slate-900/90 border-slate-800 text-white space-y-2 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">إجمالي الطلبات والشحنات</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-white font-mono">{stats.totalOrders}</h3>
          <div className="flex items-center gap-1.5 text-[11px] text-cyan-400">
            <span>{stats.pendingOrdersCount} طلبات جديدة تتطلب المراجعة والتجهيز</span>
          </div>
        </Card>

        {/* B2B Organizations */}
        <Card className="p-5 bg-slate-900/90 border-slate-800 text-white space-y-2 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">المصحات والمستشفيات المسجلة</span>
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-teal-300 font-mono">{organizations.length} منشأة</h3>
          <div className="flex items-center gap-1.5 text-[11px] text-teal-400">
            <span>{organizations.filter((o) => o.status === 'verified').length} معتمدة رسمياً في ليبيا</span>
          </div>
        </Card>

        {/* Inventory & Expiry Alerts */}
        <Card className="p-5 bg-slate-900/90 border-slate-800 text-white space-y-2 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">تنبيهات المخزون والصلاحية</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-rose-400 font-mono">
            {stats.lowStockCount + stats.expiringBatchesCount} تنبيهات
          </h3>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <span>{stats.lowStockCount} نفاد وشيك | {stats.expiringBatchesCount} تشغيلة قريبة الانتهاء</span>
          </div>
        </Card>
      </div>

      {/* Main Charts & City Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders (2 cols) */}
        <Card className="lg:col-span-2 p-0 bg-slate-900/90 border-slate-800 text-white overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-cyan-400" />
              أحدث طلبيات السلع والمعدات الطبية
            </h3>
            <Link to="/admin/orders" className="text-xs text-cyan-400 hover:text-cyan-300 font-bold">
              عرض كل الطلبات &larr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">الطلب</th>
                  <th className="p-3">العميل / المنشأة</th>
                  <th className="p-3">المدينة</th>
                  <th className="p-3">الحالة</th>
                  <th className="p-3">الإجمالي (د.ل)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono font-bold text-cyan-300">{order.orderNumber}</td>
                    <td className="p-3">
                      <p className="font-bold text-white">{order.customerName}</p>
                      {order.organizationName && <span className="text-[10px] text-teal-400">{order.organizationName}</span>}
                    </td>
                    <td className="p-3 text-slate-300 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-brand-400" />
                      {order.shippingAddress.city}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-cyan-300">
                        {order.status}
                      </span>
                    </td>
                    <td className="p-3 font-mono font-bold text-emerald-400">{formatPrice(order.total, 'LYD')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Libyan Cities Distribution (1 col) */}
        <Card className="p-5 bg-slate-900/90 border-slate-800 text-white space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              توزيع المبيعات بالمدن الليبية 🇱🇾
            </h3>
          </div>

          <div className="space-y-3">
            {citySalesList.map(([cityName, salesAmount], idx) => {
              const maxSales = citySalesList[0]?.[1] || 1;
              const percent = Math.round((salesAmount / maxSales) * 100);

              return (
                <div key={cityName} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">{cityName}</span>
                    <span className="font-mono text-emerald-400 font-bold">{formatPrice(salesAmount, 'LYD')}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-brand-600 to-cyan-400 rounded-full"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>المدن النشطة بالشحن:</span>
            <span className="font-bold text-white">{settings.cities.filter((c) => c.isActive).length} مدينة وبلدية</span>
          </div>
        </Card>
      </div>
    </div>
  );
};
