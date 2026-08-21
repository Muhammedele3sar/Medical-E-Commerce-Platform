import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Search, 
  Filter, 
  Eye, 
  Clock, 
  User, 
  Server, 
  Activity, 
  FileText, 
  CheckCircle2, 
  AlertTriangle,
  ArrowRightLeft,
  FileSpreadsheet
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Table } from '../../../components/ui/Table';
import { toast } from '../../../components/ui/Toast';

interface AuditLogEntry {
  id: string;
  userName: string;
  userEmail: string;
  action: string;
  entity: string;
  entityId: string;
  oldValues: any;
  newValues: any;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

export const AdminAuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([
    {
      id: 'al-101',
      userName: 'سوبر أدمن المنصة',
      userEmail: 'admin@iqraa.med',
      action: 'product.update_price',
      entity: 'products',
      entityId: 'prod-101',
      oldValues: { price: 8500.00, discount: 0 },
      newValues: { price: 7900.00, discount: 600 },
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0',
      createdAt: '2026-08-20 21:55:10',
    },
    {
      id: 'al-102',
      userName: 'م. يوسف القحطاني',
      userEmail: 'youssef.q@iqraa.med',
      action: 'inventory.adjust_stock',
      entity: 'inventory',
      entityId: 'inv-44',
      oldValues: { quantity: 14 },
      newValues: { quantity: 50, reason: 'استلام دفعة جديدة من الوكيل المعتمد' },
      ipAddress: '10.0.4.12',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      createdAt: '2026-08-20 20:30:45',
    },
    {
      id: 'al-103',
      userName: 'سوبر أدمن المنصة',
      userEmail: 'admin@iqraa.med',
      action: 'b2b.approve_organization',
      entity: 'organizations',
      entityId: 'org-101',
      oldValues: { status: 'pending', creditLimit: 0 },
      newValues: { status: 'verified', creditLimit: 250000 },
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0',
      createdAt: '2026-08-20 19:15:20',
    },
    {
      id: 'al-104',
      userName: 'أ. فهد الشمري',
      userEmail: 'fahad.s@iqraa.med',
      action: 'order.update_status',
      entity: 'orders',
      entityId: 'ord-892',
      oldValues: { status: 'processing' },
      newValues: { status: 'shipped', trackingNumber: 'TRK-IQRAA-998811' },
      ipAddress: '10.0.4.15',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      createdAt: '2026-08-20 18:40:00',
    },
    {
      id: 'al-105',
      userName: 'سوبر أدمن المنصة',
      userEmail: 'admin@iqraa.med',
      action: 'settings.update',
      entity: 'settings',
      entityId: 'store_settings',
      oldValues: { free_shipping_min: 400 },
      newValues: { free_shipping_min: 500 },
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      createdAt: '2026-08-20 17:05:12',
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [entityFilter, setEntityFilter] = useState<string>('all');
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entityId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.ipAddress.includes(searchTerm);

    const matchesEntity = entityFilter === 'all' || log.entity === entityFilter;

    return matchesSearch && matchesEntity;
  });

  // Export logs
  const handleExportLogs = () => {
    const csvRows = [
      ['ID', 'المسؤول', 'البريد', 'العملية', 'الكيان', 'معرف الكيان', 'عنوان IP', 'التاريخ'],
      ...logs.map(l => [
        l.id,
        `"${l.userName}"`,
        l.userEmail,
        l.action,
        l.entity,
        l.entityId,
        l.ipAddress,
        l.createdAt
      ])
    ];

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + csvRows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `IQRAA_Audit_Logs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({ title: 'تم التصدير', message: 'تم تحميل سجل التدقيق بنجاح', type: 'success' });
  };

  return (
    <div className="space-y-6 dir-rtl text-right font-cairo">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            سجل التدقيق الأمني والعمليات الإدارية (Audit Logs)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            سجل غير قابل للتعديل يوثق كافة حركات وتغييرات الأسعار، المخزون، الصلاحيات، وإعدادات النظام
          </p>
        </div>

        <Button 
          variant="secondary" 
          size="sm" 
          leftIcon={<FileSpreadsheet className="w-4 h-4" />}
          onClick={handleExportLogs}
        >
          تصدير السجل (CSV)
        </Button>
      </div>

      {/* Filter and Search */}
      <Card className="p-4 bg-slate-900/90 border-slate-800 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="بحث بالعملية، اسم المسؤول، معرف الكيان، أو عنوان IP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-10 pl-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-brand-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-hidden"
          >
            <option value="all">جميع الكيانات</option>
            <option value="products">المنتجات (Products)</option>
            <option value="inventory">المخزون (Inventory)</option>
            <option value="orders">الطلبات (Orders)</option>
            <option value="organizations">المؤسسات (B2B)</option>
            <option value="settings">الإعدادات (Settings)</option>
            <option value="payments">المدفوعات (Payments)</option>
            <option value="users">المستخدمين (Users)</option>
          </select>
        </div>
      </Card>

      {/* Audit Logs Table */}
      <Card className="p-0 bg-slate-900/90 border-slate-800 overflow-hidden text-white">
        <div className="overflow-x-auto">
          <Table
            columns={[
              {
                header: 'المسؤول والمستخدم',
                cell: (log) => (
                  <div>
                    <span className="font-bold text-slate-200 text-xs block">{log.userName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{log.userEmail}</span>
                  </div>
                )
              },
              {
                header: 'الإجراء والحدث (Action)',
                cell: (log) => (
                  <span className="font-mono text-cyan-300 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-xs">
                    {log.action}
                  </span>
                )
              },
              {
                header: 'الكيان المتأثر',
                cell: (log) => (
                  <div className="flex items-center gap-1 text-xs">
                    <Badge variant="primary" size="xs">{log.entity}</Badge>
                    <span className="font-mono text-slate-400 text-[11px]">#{log.entityId}</span>
                  </div>
                )
              },
              {
                header: 'عنوان IP والجهاز',
                cell: (log) => (
                  <span className="font-mono text-[11px] text-slate-400 block" title={log.userAgent}>
                    {log.ipAddress}
                  </span>
                )
              },
              {
                header: 'تاريخ وساعة الإجراء',
                cell: (log) => <span className="font-mono text-[11px] text-slate-400">{log.createdAt}</span>
              },
              {
                header: 'معاينة التغيير',
                cell: (log) => (
                  <Button
                    variant="secondary"
                    size="xs"
                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                    onClick={() => setSelectedLog(log)}
                  >
                    مقارنة الفروقات
                  </Button>
                )
              }
            ]}
            data={filteredLogs}
            keyExtractor={(log) => log.id}
            className="border-slate-800 bg-slate-950 text-slate-200 text-xs"
          />
        </div>
      </Card>

      {/* JSON Diff Details Modal */}
      {selectedLog && (
        <Modal
          isOpen={!!selectedLog}
          onClose={() => setSelectedLog(null)}
          title={`تفاصيل تدقيق العملية: ${selectedLog.action}`}
          size="lg"
        >
          <div className="space-y-4 dir-rtl text-right text-xs">
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
              <div className="flex items-center justify-between">
                <span>المسؤول: <strong className="text-white">{selectedLog.userName}</strong> ({selectedLog.userEmail})</span>
                <span className="font-mono text-slate-400">{selectedLog.createdAt}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400 font-mono text-[11px]">
                <span>الكيان: {selectedLog.entity} (ID: {selectedLog.entityId})</span>
                <span>IP: {selectedLog.ipAddress}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Old Values */}
              <div className="space-y-1">
                <span className="text-rose-400 font-bold block">القيم السابقة (Old Values):</span>
                <pre className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-[11px] font-mono text-rose-300 overflow-x-auto max-h-60">
                  {JSON.stringify(selectedLog.oldValues, null, 2) || 'لا توجد بيانات سابقة'}
                </pre>
              </div>

              {/* New Values */}
              <div className="space-y-1">
                <span className="text-emerald-400 font-bold block">القيم المحدثة الجديدة (New Values):</span>
                <pre className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-60">
                  {JSON.stringify(selectedLog.newValues, null, 2) || 'لا توجد قيم جديدة'}
                </pre>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="secondary" size="sm" onClick={() => setSelectedLog(null)}>
                إغلاق
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
