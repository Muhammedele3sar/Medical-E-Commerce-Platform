import React, { useState } from 'react';
import { 
  CreditCard, 
  DollarSign, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  RefreshCcw, 
  Search, 
  Filter, 
  Building2, 
  Landmark, 
  Wallet, 
  ShieldCheck,
  Eye,
  ArrowDownLeft,
  Settings
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Table } from '../../../components/ui/Table';
import { Switch } from '../../../components/ui/Switch';
import { toast } from '../../../components/ui/Toast';

interface PaymentGateway {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: string;
  enabled: boolean;
  description: string;
  feePercentage: number;
  provider: string;
}

interface PaymentTransaction {
  id: string;
  orderNumber: string;
  customerName: string;
  method: 'cod' | 'credit_card' | 'bank_transfer' | 'org_credit';
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  reference: string;
  date: string;
}

export const AdminPaymentsPage: React.FC = () => {
  const [gateways, setGateways] = useState<PaymentGateway[]>([
    {
      id: 'credit_card',
      nameAr: 'البطاقات الائتمانية والمدى (Mada / Visa / Mastercard)',
      nameEn: 'Mada & Credit Cards',
      icon: 'CreditCard',
      enabled: true,
      description: 'بوابة دفع إلكتروني فورية مشفرة بالكامل 3D Secure ومعتمدة من SFDA',
      feePercentage: 0,
      provider: 'HyperPay / Moyasar',
    },
    {
      id: 'cod',
      nameAr: 'الدفع عند الاستلام (COD)',
      nameEn: 'Cash on Delivery',
      icon: 'DollarSign',
      enabled: true,
      description: 'تحصيل نقدي أو شبكة نقاط بيع عند تسليم الشحنة الطبية المعقمة',
      feePercentage: 0,
      provider: 'Local Courier POS',
    },
    {
      id: 'bank_transfer',
      nameAr: 'التحويل البنكي المباشر (IBAN / الراجحي / الأهلي)',
      nameEn: 'Direct Bank Wire Transfer',
      icon: 'Landmark',
      enabled: true,
      description: 'تحويل بنكي رسمي لحساب المؤسسة مع التحقق التلقائي واليدوي من الإشعار',
      feePercentage: 0,
      provider: 'Corporate Bank Account',
    },
    {
      id: 'org_credit',
      nameAr: 'الائتمان المؤسسي للمستشفيات (B2B Credit Line)',
      nameEn: 'Hospital B2B Credit Line',
      icon: 'Building2',
      enabled: true,
      description: 'خصم مباشر من الحد الائتماني المعتمد مع فوترة آجلة 30-90 يوم للمستشفيات',
      feePercentage: 0,
      provider: 'IQRAA B2B Credit Engine',
    },
  ]);

  const [transactions, setTransactions] = useState<PaymentTransaction[]>([
    {
      id: 'tx-101',
      orderNumber: 'IQR-2026-892',
      customerName: 'د. أحمد المنصوري',
      method: 'credit_card',
      amount: 1450.00,
      currency: 'SAR',
      status: 'completed',
      reference: 'HP-PAY-98712365',
      date: '2026-08-20 18:30:12',
    },
    {
      id: 'tx-102',
      orderNumber: 'IQR-2026-745',
      customerName: 'مستشفى الأمل التخصصي',
      method: 'org_credit',
      amount: 48500.00,
      currency: 'SAR',
      status: 'completed',
      reference: 'B2B-CR-2026-004',
      date: '2026-08-20 15:10:00',
    },
    {
      id: 'tx-103',
      orderNumber: 'IQR-2026-641',
      customerName: 'د. فاطمة الزهراني',
      method: 'cod',
      amount: 520.00,
      currency: 'SAR',
      status: 'pending',
      reference: 'COD-TRK-77123',
      date: '2026-08-20 12:45:00',
    },
    {
      id: 'tx-104',
      orderNumber: 'IQR-2026-512',
      customerName: 'مجمع الشفاء الطبي',
      method: 'bank_transfer',
      amount: 12800.00,
      currency: 'SAR',
      status: 'completed',
      reference: 'WIRE-RJ-998811',
      date: '2026-08-19 16:20:00',
    },
    {
      id: 'tx-105',
      orderNumber: 'IQR-2026-401',
      customerName: 'د. خالد الغامدي',
      method: 'credit_card',
      amount: 890.00,
      currency: 'SAR',
      status: 'refunded',
      reference: 'REF-HP-44129',
      date: '2026-08-18 10:15:00',
    }
  ]);

  const [activeTab, setActiveTab] = useState<'transactions' | 'gateways'>('transactions');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');

  // Refund Modal State
  const [selectedTxForRefund, setSelectedTxForRefund] = useState<PaymentTransaction | null>(null);
  const [refundReason, setRefundReason] = useState('طلب إلغاء من العميل قبل الشحن');

  // Toggle gateway
  const handleToggleGateway = (id: string) => {
    setGateways(prev => prev.map(g => {
      if (g.id === id) {
        const updated = !g.enabled;
        toast({
          title: updated ? 'تم تفعيل بوابة الدفع' : 'تم تعطيل بوابة الدفع',
          message: `${g.nameAr} أصبحت الآن ${updated ? 'متاحة للعملاء عند إنهاء الطلب' : 'معطلة'}`,
          type: updated ? 'success' : 'warning'
        });
        return { ...g, enabled: updated };
      }
      return g;
    }));
  };

  // Process refund
  const handleProcessRefund = () => {
    if (!selectedTxForRefund) return;
    setTransactions(prev => prev.map(tx => {
      if (tx.id === selectedTxForRefund.id) {
        return { ...tx, status: 'refunded' };
      }
      return tx;
    }));

    toast({
      title: 'تم استرداد المبلغ بنجاح',
      message: `تم تنفيذ استرداد مبلغ ${selectedTxForRefund.amount.toLocaleString()} ${selectedTxForRefund.currency} للطلب #${selectedTxForRefund.orderNumber}`,
      type: 'success'
    });
    setSelectedTxForRefund(null);
  };

  // Filter transactions
  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = 
      tx.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.reference.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || tx.status === statusFilter;
    const matchesMethod = methodFilter === 'all' || tx.method === methodFilter;

    return matchesSearch && matchesStatus && matchesMethod;
  });

  const totalVolume = transactions
    .filter(t => t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6 dir-rtl text-right font-cairo">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-400" />
            إدارة المدفوعات وبوابات التحصيل المالي
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            التحكم في بوابات الدفع الإلكتروني، متابعة العمليات المالية، ومعالجة المبالغ المستردة
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('transactions')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'transactions' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            سجل العمليات المالية
          </button>
          <button
            onClick={() => setActiveTab('gateways')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'gateways' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            إعدادات بوابات الدفع
          </button>
        </div>
      </div>

      {/* Financial Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4 bg-slate-900/80 border-slate-800 text-white">
          <p className="text-xs text-slate-400">إجمالي المقبوضات الناجحة</p>
          <h3 className="text-xl font-black text-emerald-400 mt-1 font-mono">
            {totalVolume.toLocaleString()} ر.س
          </h3>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800 text-white">
          <p className="text-xs text-slate-400">العمليات المكتملة</p>
          <h3 className="text-xl font-black text-white mt-1 font-mono">
            {transactions.filter(t => t.status === 'completed').length} عملية
          </h3>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800 text-white">
          <p className="text-xs text-slate-400">تحصيل قيد الانتظار (COD)</p>
          <h3 className="text-xl font-black text-amber-400 mt-1 font-mono">
            {transactions.filter(t => t.status === 'pending').reduce((s, t) => s + t.amount, 0).toLocaleString()} ر.س
          </h3>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800 text-white">
          <p className="text-xs text-slate-400">المبالغ المستردة (Refunds)</p>
          <h3 className="text-xl font-black text-rose-400 mt-1 font-mono">
            {transactions.filter(t => t.status === 'refunded').reduce((s, t) => s + t.amount, 0).toLocaleString()} ر.س
          </h3>
        </Card>
      </div>

      {activeTab === 'transactions' ? (
        <div className="space-y-4">
          {/* Filters */}
          <Card className="p-4 bg-slate-900/90 border-slate-800 flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="بحث برقم الطلب، اسم العميل، أو المرجع البنكي..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-10 pl-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-brand-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-hidden"
              >
                <option value="all">جميع وسائل الدفع</option>
                <option value="credit_card">بطاقات مدى / فيزا</option>
                <option value="cod">الدفع عند الاستلام</option>
                <option value="bank_transfer">تحويل بنكي</option>
                <option value="org_credit">ائتمان B2B</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-hidden"
              >
                <option value="all">جميع الحالات</option>
                <option value="completed">مكتملة وناجحة</option>
                <option value="pending">قيد التحصيل</option>
                <option value="refunded">مستردة</option>
              </select>
            </div>
          </Card>

          {/* Transactions Table */}
          <Card className="p-0 bg-slate-900/90 border-slate-800 overflow-hidden text-white">
            <div className="overflow-x-auto">
              <Table
                columns={[
                  {
                    header: 'رقم الطلب والعميل',
                    cell: (tx) => (
                      <div>
                        <span className="font-mono text-cyan-400 font-bold block">{tx.orderNumber}</span>
                        <span className="text-xs text-slate-300">{tx.customerName}</span>
                      </div>
                    )
                  },
                  {
                    header: 'طريقة الدفع',
                    cell: (tx) => {
                      const labels: Record<string, string> = {
                        credit_card: 'بطاقة ائتمانية / مدى',
                        cod: 'الدفع عند الاستلام',
                        bank_transfer: 'تحويل بنكي مباشر',
                        org_credit: 'ائتمان B2B مؤسسي',
                      };
                      return <span className="text-xs text-slate-300 font-bold">{labels[tx.method]}</span>;
                    }
                  },
                  {
                    header: 'المبلغ الإجمالي',
                    cell: (tx) => (
                      <span className="font-mono font-bold text-emerald-400 text-xs">
                        {tx.amount.toLocaleString()} {tx.currency}
                      </span>
                    )
                  },
                  {
                    header: 'المرجع البنكي / Gateway Ref',
                    cell: (tx) => <span className="font-mono text-[11px] text-slate-400">{tx.reference}</span>
                  },
                  {
                    header: 'الحالة',
                    cell: (tx) => {
                      const statusConfig: Record<string, { label: string; variant: 'success' | 'warning' | 'danger' | 'primary' }> = {
                        completed: { label: 'ناجحة ومقبوضة', variant: 'success' },
                        pending: { label: 'قيد التحصيل', variant: 'warning' },
                        refunded: { label: 'مستردة بالكامل', variant: 'danger' },
                        failed: { label: 'عملية فاشلة', variant: 'danger' },
                      };
                      const conf = statusConfig[tx.status] || { label: tx.status, variant: 'primary' };
                      return <Badge variant={conf.variant} size="xs">{conf.label}</Badge>;
                    }
                  },
                  {
                    header: 'تاريخ العملية',
                    cell: (tx) => <span className="text-[11px] font-mono text-slate-400">{tx.date}</span>
                  },
                  {
                    header: 'الإجراءات',
                    cell: (tx) => (
                      <div className="flex items-center gap-2">
                        {tx.status === 'completed' && (
                          <Button
                            variant="danger"
                            size="xs"
                            leftIcon={<RefreshCcw className="w-3 h-3" />}
                            onClick={() => setSelectedTxForRefund(tx)}
                          >
                            استرداد
                          </Button>
                        )}
                      </div>
                    )
                  }
                ]}
                data={filteredTransactions}
                keyExtractor={(tx) => tx.id}
                className="border-slate-800 bg-slate-950 text-slate-200 text-xs"
              />
            </div>
          </Card>
        </div>
      ) : (
        /* Payment Gateways Config Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {gateways.map((gw) => (
            <Card key={gw.id} className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-brand-400">
                    {gw.id === 'credit_card' && <CreditCard className="w-6 h-6 text-emerald-400" />}
                    {gw.id === 'cod' && <DollarSign className="w-6 h-6 text-amber-400" />}
                    {gw.id === 'bank_transfer' && <Landmark className="w-6 h-6 text-cyan-400" />}
                    {gw.id === 'org_credit' && <Building2 className="w-6 h-6 text-indigo-400" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{gw.nameAr}</h3>
                    <span className="text-[11px] text-slate-400 font-mono">{gw.nameEn}</span>
                  </div>
                </div>

                <Switch
                  checked={gw.enabled}
                  onChange={() => handleToggleGateway(gw.id)}
                  aria-label={gw.nameAr}
                />
              </div>

              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
                {gw.description}
              </p>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800/80 text-slate-400">
                <span>المزود التقني: <strong className="text-white">{gw.provider}</strong></span>
                <Badge variant={gw.enabled ? 'success' : 'danger'} size="xs">
                  {gw.enabled ? 'نشط في صفحة الدفع' : 'معطل مؤقتاً'}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Refund Modal */}
      {selectedTxForRefund && (
        <Modal
          isOpen={!!selectedTxForRefund}
          onClose={() => setSelectedTxForRefund(null)}
          title={`استرداد مدفوعات الطلب: ${selectedTxForRefund.orderNumber}`}
          size="md"
        >
          <div className="space-y-4 dir-rtl text-right text-xs">
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                تأكيد عملية الاسترداد المالي
              </p>
              <p>
                سيتم إعادة مبلغ <strong className="font-mono text-white">{selectedTxForRefund.amount.toLocaleString()} {selectedTxForRefund.currency}</strong> لحساب العميل وتحديث حالة الطلب.
              </p>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">سبب الاسترداد (إلزامي للتدقيق المالي):</label>
              <textarea
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-brand-500"
                placeholder="وضح سبب الاسترداد..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <Button variant="secondary" size="sm" onClick={() => setSelectedTxForRefund(null)}>
                إلغاء
              </Button>
              <Button variant="danger" size="sm" onClick={handleProcessRefund}>
                تأكيد الاسترداد الآن
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
