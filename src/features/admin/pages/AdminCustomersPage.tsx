import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  Plus, 
  Mail, 
  Phone, 
  Award, 
  ShoppingBag, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Edit, 
  ShieldCheck,
  Building2,
  Calendar,
  CreditCard,
  Ban
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { Table } from '../../../components/ui/Table';
import { useAuthStore } from '../../../store/authStore';
import { useAdminStore } from '../../../store/adminStore';
import { User } from '../../../types/user';
import { toast } from '../../../components/ui/Toast';

export const AdminCustomersPage: React.FC = () => {
  const { orders } = useAdminStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'customer' | 'org_admin' | 'doctor'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  
  // Customers state
  const [customers, setCustomers] = useState<User[]>([
    {
      id: 'usr-1',
      name: 'د. أحمد المنصوري',
      email: 'doctor.ahmed@gmail.com',
      phone: '+966501234567',
      role: 'customer',
      avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80',
      isVerified: true,
      permissions: ['order.create', 'profile.edit'],
      loyaltyPoints: 340,
      createdAt: '2025-10-12T10:30:00Z',
      status: 'active' as any,
    },
    {
      id: 'usr-2',
      name: 'د. فاطمة الزهراني',
      email: 'f.alzahrani@clinic.med.sa',
      phone: '+966559876543',
      role: 'customer',
      avatar: 'https://images.unsplash.com/photo-1594824813588-4f2430349d9c?w=150&auto=format&fit=crop&q=80',
      isVerified: true,
      permissions: ['order.create', 'profile.edit'],
      loyaltyPoints: 680,
      createdAt: '2025-11-05T14:15:00Z',
      status: 'active' as any,
    },
    {
      id: 'usr-3',
      name: 'م. طارق العتيبي (مستشفى الأمل)',
      email: 'admin@alamal.com',
      phone: '+966541122334',
      role: 'org_admin',
      avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=150&auto=format&fit=crop&q=80',
      isVerified: true,
      permissions: ['b2b.order', 'b2b.members', 'b2b.credit'],
      loyaltyPoints: 1250,
      createdAt: '2025-08-15T09:00:00Z',
      status: 'active' as any,
    },
    {
      id: 'usr-4',
      name: 'د. خالد الغامدي',
      email: 'khaled.ghamdi@health.sa',
      phone: '+966567788990',
      role: 'customer',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      isVerified: true,
      permissions: ['order.create', 'profile.edit'],
      loyaltyPoints: 120,
      createdAt: '2026-01-20T11:00:00Z',
      status: 'suspended' as any,
    },
    {
      id: 'usr-5',
      name: 'د. سارة الشهري (مجمع الشفاء الطبي)',
      email: 'procurement@alshifa.med.sa',
      phone: '+966503344556',
      role: 'org_admin',
      avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80',
      isVerified: true,
      permissions: ['b2b.order', 'b2b.members', 'b2b.credit'],
      loyaltyPoints: 2100,
      createdAt: '2025-09-01T08:30:00Z',
      status: 'active' as any,
    }
  ]);

  // Selected customer for details/edit modal
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPointsModalOpen, setIsPointsModalOpen] = useState(false);
  const [pointsChange, setPointsChange] = useState(50);
  const [pointsReason, setPointsReason] = useState('مكافأة تشجيعية من إدارة المتجر');

  // New customer form state
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'customer' as 'customer' | 'org_admin',
    loyaltyPoints: 50,
  });

  // Filter customers
  const filteredCustomers = customers.filter(c => {
    const matchesSearch = 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.phone && c.phone.includes(searchTerm));

    const matchesRole = roleFilter === 'all' || c.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' ? (c as any).status !== 'suspended' : (c as any).status === 'suspended');

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Toggle user status
  const handleToggleStatus = (userId: string) => {
    setCustomers(prev => prev.map(c => {
      if (c.id === userId) {
        const isSuspended = (c as any).status === 'suspended';
        const newStatus = isSuspended ? 'active' : 'suspended';
        toast({
          title: isSuspended ? 'تم تفعيل الحساب' : 'تم إيقاف الحساب',
          message: `تم تحديث حالة حساب ${c.name} إلى ${newStatus === 'active' ? 'نشط' : 'معلق'}`,
          type: isSuspended ? 'success' : 'warning',
        });
        return { ...c, status: newStatus as any };
      }
      return c;
    }));
  };

  // Add new customer
  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomer.name || !newCustomer.email) {
      toast({ title: 'خطأ', message: 'يرجى ملء جميع الحقول المطلوبة', type: 'error' });
      return;
    }

    const created: User = {
      id: `usr-${Date.now()}`,
      name: newCustomer.name,
      email: newCustomer.email,
      phone: newCustomer.phone || '+966500000000',
      role: newCustomer.role,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      isVerified: true,
      permissions: newCustomer.role === 'org_admin' ? ['b2b.order', 'b2b.members', 'b2b.credit'] : ['order.create', 'profile.edit'],
      loyaltyPoints: newCustomer.loyaltyPoints,
      createdAt: new Date().toISOString(),
      status: 'active' as any,
    };

    setCustomers([created, ...customers]);
    setIsAddModalOpen(false);
    setNewCustomer({ name: '', email: '', phone: '', role: 'customer', loyaltyPoints: 50 });
    toast({ title: 'تمت الإضافة', message: 'تم إنشاء حساب العميل بنجاح', type: 'success' });
  };

  // Adjust loyalty points
  const handleAdjustPoints = () => {
    if (!selectedCustomer) return;
    setCustomers(prev => prev.map(c => {
      if (c.id === selectedCustomer.id) {
        const updatedPoints = Math.max(0, (c.loyaltyPoints || 0) + pointsChange);
        return { ...c, loyaltyPoints: updatedPoints };
      }
      return c;
    }));

    toast({
      title: 'تم تعديل النقاط',
      message: `تم تعديل رصيد نقاط ${selectedCustomer.name} بمقدار ${pointsChange > 0 ? '+' : ''}${pointsChange} نقطة`,
      type: 'success',
    });
    setIsPointsModalOpen(false);
  };

  return (
    <div className="space-y-6 dir-rtl text-right">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            إدارة العملاء والأطباء الأفراد (B2C & B2B)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            متابعة الحسابات، تعديل الأرصدة والنقاط، والتحكم في تفعيل أو إيقاف الحسابات
          </p>
        </div>

        <Button 
          variant="primary" 
          size="sm" 
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsAddModalOpen(true)}
        >
          إضافة عميل جديد
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4 bg-slate-900/80 border-slate-800 text-white flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">إجمالي الحسابات</p>
            <h3 className="text-2xl font-black text-white mt-1">{customers.length}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800 text-white flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">أطباء وأفراد (B2C)</p>
            <h3 className="text-2xl font-black text-emerald-400 mt-1">
              {customers.filter(c => c.role === 'customer').length}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800 text-white flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">حسابات مؤسسية (B2B)</p>
            <h3 className="text-2xl font-black text-cyan-400 mt-1">
              {customers.filter(c => c.role === 'org_admin').length}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Building2 className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 bg-slate-900/80 border-slate-800 text-white flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">إجمالي نقاط الولاء</p>
            <h3 className="text-2xl font-black text-amber-400 mt-1">
              {customers.reduce((sum, c) => sum + (c.loyaltyPoints || 0), 0).toLocaleString()}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Award className="w-5 h-5" />
          </div>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 bg-slate-900/90 border-slate-800 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="بحث بالاسم، البريد الإلكتروني، أو رقم الهاتف..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-10 pl-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-brand-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={roleFilter}
            onChange={(e: any) => setRoleFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-hidden focus:border-brand-500"
          >
            <option value="all">كل أنواع الحسابات</option>
            <option value="customer">عملاء وأطباء أفراد (B2C)</option>
            <option value="org_admin">مسؤولو مستشفيات ومؤسسات (B2B)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e: any) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-hidden focus:border-brand-500"
          >
            <option value="all">جميع الحالات</option>
            <option value="active">الحسابات النشطة فقط</option>
            <option value="suspended">الحسابات المعلقة</option>
          </select>
        </div>
      </Card>

      {/* Customers Table */}
      <Card className="p-0 bg-slate-900/90 border-slate-800 overflow-hidden text-white">
        <div className="overflow-x-auto">
          <Table
            columns={[
              {
                header: 'العميل والمعلومات الشخصية',
                cell: (u) => (
                  <div className="flex items-center gap-3 py-1">
                    <img 
                      src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'} 
                      alt="" 
                      className="w-10 h-10 rounded-xl object-cover border border-slate-700 ring-2 ring-slate-800" 
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h5 className="font-bold text-slate-200 text-xs">{u.name}</h5>
                        {u.isVerified && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400" title="حساب موثق" />
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono block">{u.email}</span>
                    </div>
                  </div>
                )
              },
              { 
                header: 'رقم الهاتف', 
                cell: (u) => (
                  <span className="font-mono text-xs text-slate-300 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    {u.phone || 'غير مسجل'}
                  </span>
                ) 
              },
              { 
                header: 'نوع الحساب', 
                cell: (u) => (
                  <Badge variant={u.role === 'org_admin' ? 'medical' : 'primary'} size="sm">
                    {u.role === 'org_admin' ? 'مؤسسة طبية (B2B)' : 'طبيب / عميل فردي'}
                  </Badge>
                ) 
              },
              { 
                header: 'نقاط الولاء', 
                cell: (u) => (
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-amber-400 text-xs font-mono">{u.loyaltyPoints || 0} نقطة</span>
                    <button
                      onClick={() => {
                        setSelectedCustomer(u);
                        setIsPointsModalOpen(true);
                      }}
                      className="text-[10px] bg-slate-800 hover:bg-slate-700 text-amber-300 px-2 py-0.5 rounded transition-colors"
                      title="تعديل النقاط"
                    >
                      تعديل
                    </button>
                  </div>
                ) 
              },
              {
                header: 'حالة الحساب',
                cell: (u) => {
                  const isSuspended = (u as any).status === 'suspended';
                  return (
                    <Badge variant={isSuspended ? 'danger' : 'success'} size="sm">
                      {isSuspended ? 'معلق وموقوف' : 'نشط ومعتمد'}
                    </Badge>
                  );
                }
              },
              { 
                header: 'تاريخ التسجيل', 
                cell: (u) => (
                  <span className="text-[11px] text-slate-400 font-mono">
                    {new Date(u.createdAt).toLocaleDateString('ar-SA')}
                  </span>
                ) 
              },
              {
                header: 'الإجراءات',
                cell: (u) => {
                  const isSuspended = (u as any).status === 'suspended';
                  return (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="xs"
                        leftIcon={<Eye className="w-3.5 h-3.5" />}
                        onClick={() => {
                          setSelectedCustomer(u);
                          setIsDetailModalOpen(true);
                        }}
                      >
                        عرض
                      </Button>

                      <Button
                        variant={isSuspended ? 'medical' : 'danger'}
                        size="xs"
                        leftIcon={isSuspended ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                        onClick={() => handleToggleStatus(u.id)}
                      >
                        {isSuspended ? 'تفعيل' : 'إيقاف'}
                      </Button>
                    </div>
                  );
                }
              }
            ]}
            data={filteredCustomers}
            keyExtractor={(u) => u.id}
            className="border-slate-800 bg-slate-950 text-slate-200 text-xs"
          />
        </div>
      </Card>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`ملف العميل: ${selectedCustomer.name}`}
          size="lg"
        >
          <div className="space-y-6 dir-rtl text-right text-slate-200">
            {/* Header info */}
            <div className="flex items-center gap-4 p-4 bg-slate-900 rounded-2xl border border-slate-800">
              <img 
                src={selectedCustomer.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'} 
                alt="" 
                className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-500/50" 
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">{selectedCustomer.name}</h3>
                  <Badge variant={selectedCustomer.role === 'org_admin' ? 'medical' : 'primary'} size="sm">
                    {selectedCustomer.role === 'org_admin' ? 'B2B' : 'B2C'}
                  </Badge>
                </div>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{selectedCustomer.email}</p>
                <p className="text-xs text-slate-400 font-mono">{selectedCustomer.phone}</p>
              </div>

              <div className="text-left bg-slate-950 p-3 rounded-xl border border-slate-800">
                <p className="text-[10px] text-slate-400">رصيد الولاء</p>
                <p className="text-lg font-black text-amber-400 font-mono">{selectedCustomer.loyaltyPoints || 0}</p>
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                <span className="text-slate-400 block mb-1">حالة التوثيق:</span>
                <span className="font-bold text-emerald-400">موثق ومعتمد رسمياً</span>
              </div>
              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                <span className="text-slate-400 block mb-1">تاريخ الانضمام:</span>
                <span className="font-bold text-white font-mono">{new Date(selectedCustomer.createdAt).toLocaleString('ar-SA')}</span>
              </div>
            </div>

            {/* Recent Orders by this customer */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-emerald-400" />
                سجل الطلبات المرتبطة بالعميل
              </h4>

              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-xs space-y-2">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-mono text-cyan-400 font-bold">#IQR-2026-892</span>
                  <span className="text-slate-300">أجهزة مراقبة حيوية + مستهلكات تعقيم</span>
                  <span className="font-bold text-emerald-400 font-mono">1,450.00 ر.س</span>
                  <Badge variant="success" size="xs">تم التسليم</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-cyan-400 font-bold">#IQR-2026-641</span>
                  <span className="text-slate-300">قفازات فحص طبية لاتكس 50 عبوة</span>
                  <span className="font-bold text-emerald-400 font-mono">520.00 ر.س</span>
                  <Badge variant="primary" size="xs">قيد الشحن</Badge>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" size="sm" onClick={() => setIsDetailModalOpen(false)}>
                إغلاق
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Adjust Loyalty Points Modal */}
      {selectedCustomer && (
        <Modal
          isOpen={isPointsModalOpen}
          onClose={() => setIsPointsModalOpen(false)}
          title={`تعديل نقاط الولاء: ${selectedCustomer.name}`}
          size="sm"
        >
          <div className="space-y-4 dir-rtl text-right text-xs">
            <p className="text-slate-300">
              الرصيد الحالي للعميل: <strong className="text-amber-400 font-mono">{selectedCustomer.loyaltyPoints || 0} نقطة</strong>
            </p>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">مقدار التعديل (موجب للإضافة، سالب للخصم):</label>
              <input
                type="number"
                value={pointsChange}
                onChange={(e) => setPointsChange(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">سبب التعديل (سيتم تسجيله في سجل التدقيق):</label>
              <input
                type="text"
                value={pointsReason}
                onChange={(e) => setPointsReason(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                placeholder="مثال: تعويض عن تأخير شحنة، مكافأة ولاء..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <Button variant="secondary" size="sm" onClick={() => setIsPointsModalOpen(false)}>
                إلغاء
              </Button>
              <Button variant="primary" size="sm" onClick={handleAdjustPoints}>
                حفظ التعديل
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Customer Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="إنشاء حساب عميل / طبيب جديد"
        size="md"
      >
        <form onSubmit={handleAddCustomer} className="space-y-4 dir-rtl text-right text-xs">
          <div>
            <label className="block text-slate-300 mb-1 font-bold">اسم العميل الكامل أو المؤسسة *</label>
            <input
              type="text"
              required
              value={newCustomer.name}
              onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
              placeholder="د. محمد العتيبي"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1 font-bold">البريد الإلكتروني *</label>
              <input
                type="email"
                required
                value={newCustomer.email}
                onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:border-brand-500"
                placeholder="doctor@example.com"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1 font-bold">رقم الجوال *</label>
              <input
                type="tel"
                required
                value={newCustomer.phone}
                onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:border-brand-500"
                placeholder="+966500000000"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1 font-bold">نوع الحساب</label>
              <select
                value={newCustomer.role}
                onChange={(e: any) => setNewCustomer({ ...newCustomer, role: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
              >
                <option value="customer">طبيب / عميل فردي (B2C)</option>
                <option value="org_admin">مسؤول مستشفى / مؤسسة (B2B)</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-300 mb-1 font-bold">رصيد نقاط الترحيب</label>
              <input
                type="number"
                value={newCustomer.loyaltyPoints}
                onChange={(e) => setNewCustomer({ ...newCustomer, loyaltyPoints: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsAddModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary" size="sm">
              حفظ وإنشاء الحساب
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
