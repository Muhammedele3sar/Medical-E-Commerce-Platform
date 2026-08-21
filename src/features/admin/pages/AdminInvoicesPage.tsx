import React, { useState } from 'react';
import { FileText, Search, Eye, Download, CheckCircle2, Clock, AlertCircle, Printer } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { useAdminStore } from '../../../store/adminStore';
import { formatPrice } from '../../../utils/currency';
import { Link } from 'react-router-dom';

export const AdminInvoicesPage: React.FC = () => {
  const { invoices, updateInvoiceStatus } = useAdminStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 dir-rtl text-right">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">
              الفوترة والتحصيل الضريبي الليبي
            </span>
            <span className="text-xs text-slate-400 font-mono">({invoices.length} فاتورة مسجلة)</span>
          </div>
          <h1 className="text-2xl font-black text-white">الفواتير، الإيصالات والتحصيلات المالية 🇱🇾</h1>
          <p className="text-xs text-slate-400 mt-1">
            إصدار ومراجعة الفواتير الضريبية المعتمدة بالدينار الليبي، رمز الاستجابة السريعة (QR)، وإشعارات التحويل
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <Card className="p-4 bg-slate-900/90 border-slate-800 text-white">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ابحث برقم الفاتورة، رقم الطلب، أو اسم العميل / المصحة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pr-10 pl-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="all">كافة حالات الفواتير</option>
              <option value="paid">مسددة بالكامل (Paid)</option>
              <option value="unpaid">غير مسددة / معلقة (Unpaid)</option>
              <option value="overdue">متأخرة السداد (Overdue)</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Invoices Table */}
      <Card className="p-0 bg-slate-900/90 border-slate-800 text-white overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3.5">رقم الفاتورة والطلب</th>
                <th className="p-3.5">المستفيد / العيادة</th>
                <th className="p-3.5">تاريخ الإصدار</th>
                <th className="p-3.5">المبلغ الخاضع</th>
                <th className="p-3.5">الضريبة والدمغة</th>
                <th className="p-3.5">الإجمالي (د.ل)</th>
                <th className="p-3.5">حالة السداد</th>
                <th className="p-3.5 text-center">المعاينة والطباعة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="p-3.5 font-mono">
                    <p className="font-bold text-white text-sm">{inv.invoiceNumber}</p>
                    <span className="text-[10px] text-slate-400">طلب: {inv.orderNumber}</span>
                  </td>
                  <td className="p-3.5 font-bold text-slate-200">{inv.customerName}</td>
                  <td className="p-3.5 text-slate-400 font-mono">{inv.issueDate}</td>
                  <td className="p-3.5 font-mono text-slate-300">{formatPrice(inv.subtotal, 'LYD')}</td>
                  <td className="p-3.5 font-mono text-slate-300">{formatPrice(inv.taxAmount, 'LYD')}</td>
                  <td className="p-3.5 font-mono font-bold text-emerald-400 text-sm">
                    {formatPrice(inv.totalAmount, 'LYD')}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        inv.status === 'paid'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : inv.status === 'unpaid'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {inv.status === 'paid' ? 'مسددة' : inv.status === 'unpaid' ? 'قيد السداد' : 'متأخرة'}
                    </span>
                  </td>
                  <td className="p-3.5 text-center">
                    <Link
                      to={`/orders/${inv.orderId}/invoice`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold border border-slate-700 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      طباعة الفاتورة
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
