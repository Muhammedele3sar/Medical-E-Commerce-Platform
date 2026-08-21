import React, { useState } from 'react';
import { 
  BarChart3, 
  Download, 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Building2, 
  Calendar, 
  Filter, 
  Package, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight,
  FileSpreadsheet
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Table } from '../../../components/ui/Table';
import { toast } from '../../../components/ui/Toast';

interface TopProductReport {
  id: string;
  name: string;
  sku: string;
  category: string;
  unitsSold: number;
  totalRevenue: number;
  currentStock: number;
}

export const AdminReportsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'year'>('30d');
  const [activeReportTab, setActiveReportTab] = useState<'sales' | 'products' | 'b2b'>('sales');

  const topProducts: TopProductReport[] = [
    {
      id: 'p-1',
      name: 'جهاز مراقبة العلامات الحيوية متعدد المعايير (Patient Monitor)',
      sku: 'IQR-MON-400',
      category: 'أجهزة المراقبة والعناية المركزة',
      unitsSold: 38,
      totalRevenue: 323000,
      currentStock: 14,
    },
    {
      id: 'p-2',
      name: 'جهاز الموجات فوق الصوتية المتقدم 4D Ultrasound Scanner',
      sku: 'IQR-ULT-800',
      category: 'أجهزة التشخيص والتصوير',
      unitsSold: 12,
      totalRevenue: 294000,
      currentStock: 6,
    },
    {
      id: 'p-3',
      name: 'قفازات فحص طبية لاتكس معقمة (كرتون 50 عبوة)',
      sku: 'IQR-GLV-01',
      category: 'المستهلكات الطبية المعقمة',
      unitsSold: 420,
      totalRevenue: 50400,
      currentStock: 85,
    },
    {
      id: 'p-4',
      name: 'طقم أدوات جراحية معقمة من الستانلس ستيل الطبي (32 قطعة)',
      sku: 'IQR-SURG-ST',
      category: 'الأدوات الجراحية وغرف العمليات',
      unitsSold: 45,
      totalRevenue: 85500,
      currentStock: 22,
    },
    {
      id: 'p-5',
      name: 'محلول معقم ومطهر كحولي طبي للمستشفيات 5 لتر',
      sku: 'IQR-SAN-5L',
      category: 'المستهلكات الطبية المعقمة',
      unitsSold: 310,
      totalRevenue: 27900,
      currentStock: 140,
    },
  ];

  const salesTrend = [
    { period: 'الأسبوع 1', revenue: 142000, orders: 84, b2bShare: 68 },
    { period: 'الأسبوع 2', revenue: 189000, orders: 112, b2bShare: 72 },
    { period: 'الأسبوع 3', revenue: 215000, orders: 129, b2bShare: 75 },
    { period: 'الأسبوع 4', revenue: 234800, orders: 146, b2bShare: 70 },
  ];

  const hospitalProcurement = [
    {
      name: 'مستشفى الأمل التخصصي',
      ordersCount: 14,
      totalSpent: 348000,
      creditUsed: 68400,
      creditLimit: 250000,
      status: 'نشط وموثق',
    },
    {
      name: 'مجمع الشفاء الطبي الحديث',
      ordersCount: 8,
      totalSpent: 182000,
      creditUsed: 45000,
      creditLimit: 150000,
      status: 'نشط وموثق',
    },
    {
      name: 'عيادات النخبة لطب الأسنان',
      ordersCount: 6,
      totalSpent: 94000,
      creditUsed: 22000,
      creditLimit: 100000,
      status: 'نشط وموثق',
    },
  ];

  // Export CSV Handler
  const handleExportCSV = () => {
    const csvRows = [
      ['اسم المنتج', 'SKU', 'التصنيف', 'الكمية المباعة', 'إجمالي الإيرادات (SAR)', 'المخزون الحالي'],
      ...topProducts.map(p => [
        `"${p.name}"`,
        p.sku,
        `"${p.category}"`,
        p.unitsSold,
        p.totalRevenue,
        p.currentStock
      ])
    ];

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + csvRows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `IQRAA_Medical_Report_${dateRange}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: 'تم تصدير التقرير بنجاح',
      message: 'تم تحميل ملف التقرير بتنسيق Excel / CSV',
      type: 'success'
    });
  };

  return (
    <div className="space-y-6 dir-rtl text-right font-cairo">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            التقارير المالية والتحليلات البيعية الشاملة
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            تحليل الإيرادات، المبيعات المؤسسية (B2B)، وأداء المنتجات الطبية الأكثر طلباً
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Date range picker */}
          <select
            value={dateRange}
            onChange={(e: any) => setDateRange(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs focus:outline-hidden"
          >
            <option value="7d">آخر 7 أيام</option>
            <option value="30d">آخر 30 يوماً</option>
            <option value="90d">آخر 3 أشهر</option>
            <option value="year">هذا العام (2026)</option>
          </select>

          <Button 
            variant="medical" 
            size="sm" 
            leftIcon={<FileSpreadsheet className="w-4 h-4" />}
            onClick={handleExportCSV}
          >
            تصدير تقرير Excel (CSV)
          </Button>
        </div>
      </div>

      {/* Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4 bg-slate-900/90 border-slate-800 text-white">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>إجمالي المبيعات المحققة</span>
            <span className="text-emerald-400 flex items-center text-[10px] font-bold">
              +24.5% <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <h3 className="text-2xl font-black text-white mt-1 font-mono">780,800 ر.س</h3>
          <span className="text-[10px] text-slate-500 mt-1 block">مقارنة بالفترة السابقة</span>
        </Card>

        <Card className="p-4 bg-slate-900/90 border-slate-800 text-white">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>إجمالي الطلبات المنفذة</span>
            <span className="text-emerald-400 flex items-center text-[10px] font-bold">
              +18.2% <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <h3 className="text-2xl font-black text-cyan-400 mt-1 font-mono">471 طلب</h3>
          <span className="text-[10px] text-slate-500 mt-1 block">متوسط 1,657 ر.س للطلب</span>
        </Card>

        <Card className="p-4 bg-slate-900/90 border-slate-800 text-white">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>حصة توريدات المستشفيات (B2B)</span>
            <span className="text-emerald-400 flex items-center text-[10px] font-bold">
              71.4%
            </span>
          </div>
          <h3 className="text-2xl font-black text-indigo-400 mt-1 font-mono">557,500 ر.س</h3>
          <span className="text-[10px] text-slate-500 mt-1 block">من إجمالي حجم المبيعات</span>
        </Card>

        <Card className="p-4 bg-slate-900/90 border-slate-800 text-white">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>معدل دوران المخزون</span>
            <span className="text-emerald-400 flex items-center text-[10px] font-bold">
              ممتاز
            </span>
          </div>
          <h3 className="text-2xl font-black text-amber-400 mt-1 font-mono">4.2x</h3>
          <span className="text-[10px] text-slate-500 mt-1 block">متوسط حركة السلع الطبية</span>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveReportTab('sales')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeReportTab === 'sales' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
          }`}
        >
          تحليل المبيعات والنمو الدوري
        </button>
        <button
          onClick={() => setActiveReportTab('products')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeReportTab === 'products' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
          }`}
        >
          أداء المنتجات والأجهزة الأكثر مبيعاً
        </button>
        <button
          onClick={() => setActiveReportTab('b2b')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeReportTab === 'b2b' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
          }`}
        >
          تقرير عقود المستشفيات والائتمان B2B
        </button>
      </div>

      {activeReportTab === 'sales' && (
        <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            توزيع الإيرادات والطلبات على الفترات الزمنية
          </h3>

          <div className="overflow-x-auto">
            <Table
              columns={[
                { header: 'الفترة الزمنية', cell: (s) => <span className="font-bold text-slate-200 text-xs">{s.period}</span> },
                { 
                  header: 'الإيراد المحقق', 
                  cell: (s) => <span className="font-mono font-bold text-emerald-400 text-xs">{s.revenue.toLocaleString()} ر.س</span> 
                },
                { 
                  header: 'عدد الطلبات', 
                  cell: (s) => <span className="font-mono text-cyan-300 text-xs font-bold">{s.orders} طلب</span> 
                },
                { 
                  header: 'حصة المستشفيات B2B', 
                  cell: (s) => <Badge variant="primary" size="xs">{s.b2bShare}% من المبيعات</Badge> 
                },
                {
                  header: 'معدل الإنفاق للطلب',
                  cell: (s) => <span className="font-mono text-slate-300 text-xs">{(s.revenue / s.orders).toFixed(0)} ر.س</span>
                }
              ]}
              data={salesTrend}
              keyExtractor={(s) => s.period}
              className="border-slate-800 bg-slate-950 text-slate-200 text-xs"
            />
          </div>
        </Card>
      )}

      {activeReportTab === 'products' && (
        <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Package className="w-4 h-4 text-brand-400" />
            قائمة المنتجات الطبية الأعلى مبيعاً وإيراداً
          </h3>

          <div className="overflow-x-auto">
            <Table
              columns={[
                { 
                  header: 'المنتج الطبي والـ SKU', 
                  cell: (p) => (
                    <div>
                      <span className="font-bold text-slate-200 text-xs block">{p.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{p.sku} | {p.category}</span>
                    </div>
                  ) 
                },
                { 
                  header: 'الكمية المباعة', 
                  cell: (p) => <span className="font-mono font-bold text-white text-xs">{p.unitsSold} وحدة</span> 
                },
                { 
                  header: 'إجمالي الإيرادات', 
                  cell: (p) => <span className="font-mono font-bold text-emerald-400 text-xs">{p.totalRevenue.toLocaleString()} ر.س</span> 
                },
                { 
                  header: 'المخزون المتبقي', 
                  cell: (p) => (
                    <Badge variant={p.currentStock <= 10 ? 'danger' : 'success'} size="xs">
                      {p.currentStock} بالمستودع
                    </Badge>
                  ) 
                },
              ]}
              data={topProducts}
              keyExtractor={(p) => p.id}
              className="border-slate-800 bg-slate-950 text-slate-200 text-xs"
            />
          </div>
        </Card>
      )}

      {activeReportTab === 'b2b' && (
        <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-teal-400" />
            تحليل مشتريات المستشفيات والحدود الائتمانية
          </h3>

          <div className="overflow-x-auto">
            <Table
              columns={[
                { header: 'اسم المستشفى أو المركز الطبي', cell: (h) => <span className="font-bold text-slate-200 text-xs">{h.name}</span> },
                { header: 'الطلبات المنفذة', cell: (h) => <span className="font-mono text-cyan-300 font-bold text-xs">{h.ordersCount} طلب</span> },
                { 
                  header: 'إجمالي المسحوبات', 
                  cell: (h) => <span className="font-mono font-bold text-emerald-400 text-xs">{h.totalSpent.toLocaleString()} ر.س</span> 
                },
                { 
                  header: 'الرصيد الائتماني المستخدم', 
                  cell: (h) => (
                    <div>
                      <span className="font-mono text-amber-400 text-xs font-bold block">{h.creditUsed.toLocaleString()} ر.س</span>
                      <span className="text-[10px] text-slate-400 font-mono">من أصل {h.creditLimit.toLocaleString()} ر.س</span>
                    </div>
                  ) 
                },
                { header: 'الحالة', cell: (h) => <Badge variant="medical" size="xs">{h.status}</Badge> }
              ]}
              data={hospitalProcurement}
              keyExtractor={(h) => h.name}
              className="border-slate-800 bg-slate-950 text-slate-200 text-xs"
            />
          </div>
        </Card>
      )}
    </div>
  );
};
