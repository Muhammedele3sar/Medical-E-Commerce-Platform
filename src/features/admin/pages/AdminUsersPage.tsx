import React, { useState } from 'react';
import { 
  ShieldCheck, 
  UserPlus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Key, 
  CheckCircle2, 
  XCircle, 
  Mail, 
  Phone, 
  Lock,
  Eye,
  Ban
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Table } from '../../../components/ui/Table';
import { toast } from '../../../components/ui/Toast';

interface AdminStaff {
  id: string;
  name: string;
  email: string;
  phone: string;
  roleId: string;
  roleName: string;
  status: 'active' | 'suspended';
  lastLogin: string;
  createdAt: string;
}

export const AdminUsersPage: React.FC = () => {
  const [staff, setStaff] = useState<AdminStaff[]>([
    {
      id: 'adm-1',
      name: 'سوبر أدمن المنصة (Store Owner)',
      email: 'admin@iqraa.med',
      phone: '+966500000001',
      roleId: 'r-1',
      roleName: 'مدير خارق (Super Admin)',
      status: 'active',
      lastLogin: '2026-08-20 21:40',
      createdAt: '2025-01-01',
    },
    {
      id: 'adm-2',
      name: 'م. يوسف القحطاني',
      email: 'youssef.q@iqraa.med',
      phone: '+966502233445',
      roleId: 'r-2',
      roleName: 'مدير المستودع واللوجستيات',
      status: 'active',
      lastLogin: '2026-08-20 17:15',
      createdAt: '2025-03-15',
    },
    {
      id: 'adm-3',
      name: 'أ. ريم الدوسري',
      email: 'reem.d@iqraa.med',
      phone: '+966504455667',
      roleId: 'r-3',
      roleName: 'مسؤول مبيعات B2B واعتمادات المستشفيات',
      status: 'active',
      lastLogin: '2026-08-20 14:50',
      createdAt: '2025-05-10',
    },
    {
      id: 'adm-4',
      name: 'أ. فهد الشمري',
      email: 'fahad.s@iqraa.med',
      phone: '+966506677889',
      roleId: 'r-4',
      roleName: 'المحاسب المالي ومدير الفواتير',
      status: 'active',
      lastLogin: '2026-08-19 16:30',
      createdAt: '2025-06-01',
    },
    {
      id: 'adm-5',
      name: 'أ. منى العبدالله',
      email: 'mona.a@iqraa.med',
      phone: '+966508899001',
      roleId: 'r-5',
      roleName: 'خدمة العملاء والدعم الفني',
      status: 'suspended',
      lastLogin: '2026-08-10 09:00',
      createdAt: '2025-07-20',
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<AdminStaff | null>(null);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    roleId: 'r-2',
    roleName: 'مدير المستودع واللوجستيات',
    password: '',
    status: 'active' as 'active' | 'suspended',
  });

  const availableRoles = [
    { id: 'r-1', name: 'مدير خارق (Super Admin)' },
    { id: 'r-2', name: 'مدير المستودع واللوجستيات' },
    { id: 'r-3', name: 'مسؤول مبيعات B2B واعتمادات المستشفيات' },
    { id: 'r-4', name: 'المحاسب المالي ومدير الفواتير' },
    { id: 'r-5', name: 'خدمة العملاء والدعم الفني' },
    { id: 'r-6', name: 'مدير التسويق والمحتوى' },
  ];

  // Toggle status
  const handleToggleStatus = (id: string) => {
    setStaff(prev => prev.map(s => {
      if (s.id === id) {
        if (s.id === 'adm-1') {
          toast({ title: 'خطأ', message: 'لا يمكن إيقاف حساب السوبر أدمن الرئيسي', type: 'error' });
          return s;
        }
        const updated = s.status === 'active' ? 'suspended' : 'active';
        toast({
          title: updated === 'active' ? 'تم تفعيل الحساب' : 'تم إيقاف الحساب',
          message: `تم تحديث حالة ${s.name} إلى ${updated === 'active' ? 'نشط' : 'معلق'}`,
          type: updated === 'active' ? 'success' : 'warning',
        });
        return { ...s, status: updated };
      }
      return s;
    }));
  };

  // Save Staff
  const handleSaveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.email) {
      toast({ title: 'خطأ', message: 'يرجى ملء كافة الحقول الإلزامية', type: 'error' });
      return;
    }

    const matchedRole = availableRoles.find(r => r.id === formState.roleId);

    if (editingStaff) {
      setStaff(prev => prev.map(s => s.id === editingStaff.id ? {
        ...s,
        name: formState.name,
        email: formState.email,
        phone: formState.phone,
        roleId: formState.roleId,
        roleName: matchedRole?.name || formState.roleName,
        status: formState.status,
      } : s));
      toast({ title: 'تم التحديث', message: 'تم تحديث بيانات المسؤول بنجاح', type: 'success' });
    } else {
      const newAdmin: AdminStaff = {
        id: `adm-${Date.now()}`,
        name: formState.name,
        email: formState.email,
        phone: formState.phone || '+966500000000',
        roleId: formState.roleId,
        roleName: matchedRole?.name || 'مسؤول إداري',
        status: formState.status,
        lastLogin: 'لم يسجل دخول بعد',
        createdAt: new Date().toISOString().split('T')[0],
      };
      setStaff([newAdmin, ...staff]);
      toast({ title: 'تمت الإضافة', message: 'تم إنشاء حساب المسؤول الإداري بنجاح', type: 'success' });
    }

    setIsAddModalOpen(false);
    setEditingStaff(null);
  };

  // Delete staff
  const handleDeleteStaff = (id: string) => {
    if (id === 'adm-1') {
      toast({ title: 'خطأ', message: 'لا يمكن حذف حساب السوبر أدمن الرئيسي', type: 'error' });
      return;
    }
    setStaff(prev => prev.filter(s => s.id !== id));
    toast({ title: 'تم الحذف', message: 'تم حذف الحساب الإداري بنجاح', type: 'success' });
  };

  const filteredStaff = staff.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || s.roleId === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6 dir-rtl text-right font-cairo">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            إدارة مسؤولي النظام والموظفين (Staff & Admins)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            إنشاء حسابات الموظفين، تعيين الأدوار والصلاحيات، ومتابعة آخر حركات الدخول
          </p>
        </div>

        <Button 
          variant="primary" 
          size="sm" 
          leftIcon={<UserPlus className="w-4 h-4" />}
          onClick={() => {
            setEditingStaff(null);
            setFormState({
              name: '',
              email: '',
              phone: '',
              roleId: 'r-2',
              roleName: 'مدير المستودع واللوجستيات',
              password: '',
              status: 'active',
            });
            setIsAddModalOpen(true);
          }}
        >
          إضافة مسؤول جديد
        </Button>
      </div>

      {/* Filter and Search */}
      <Card className="p-4 bg-slate-900/90 border-slate-800 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="بحث بالاسم أو البريد الإلكتروني للمسؤول..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-10 pl-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-brand-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-hidden"
          >
            <option value="all">جميع الأدوار الإدارية</option>
            {availableRoles.map(r => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Staff Table */}
      <Card className="p-0 bg-slate-900/90 border-slate-800 overflow-hidden text-white">
        <div className="overflow-x-auto">
          <Table
            columns={[
              {
                header: 'المسؤول الإداري',
                cell: (s) => (
                  <div className="flex items-center gap-3 py-1">
                    <div className="w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 font-bold">
                      {s.name.charAt(0)}
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-200 text-xs">{s.name}</h5>
                      <span className="text-[10px] text-slate-400 font-mono block">{s.email}</span>
                    </div>
                  </div>
                )
              },
              {
                header: 'رقم الهاتف',
                cell: (s) => <span className="font-mono text-xs text-slate-300">{s.phone}</span>
              },
              {
                header: 'الدور الإداري المخصص',
                cell: (s) => (
                  <Badge variant={s.roleId === 'r-1' ? 'medical' : 'primary'} size="sm">
                    {s.roleName}
                  </Badge>
                )
              },
              {
                header: 'حالة الحساب',
                cell: (s) => (
                  <Badge variant={s.status === 'active' ? 'success' : 'danger'} size="xs">
                    {s.status === 'active' ? 'نشط ومفعل' : 'معلق'}
                  </Badge>
                )
              },
              {
                header: 'آخر تسجيل دخول',
                cell: (s) => <span className="text-[11px] font-mono text-slate-400">{s.lastLogin}</span>
              },
              {
                header: 'الإجراءات',
                cell: (s) => (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="xs"
                      leftIcon={<Edit className="w-3.5 h-3.5" />}
                      onClick={() => {
                        setEditingStaff(s);
                        setFormState({
                          name: s.name,
                          email: s.email,
                          phone: s.phone,
                          roleId: s.roleId,
                          roleName: s.roleName,
                          password: '',
                          status: s.status,
                        });
                        setIsAddModalOpen(true);
                      }}
                    >
                      تعديل
                    </Button>

                    {s.id !== 'adm-1' && (
                      <>
                        <Button
                          variant={s.status === 'active' ? 'danger' : 'medical'}
                          size="xs"
                          leftIcon={s.status === 'active' ? <Ban className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                          onClick={() => handleToggleStatus(s.id)}
                        >
                          {s.status === 'active' ? 'إيقاف' : 'تفعيل'}
                        </Button>

                        <Button
                          variant="danger"
                          size="xs"
                          leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                          onClick={() => handleDeleteStaff(s.id)}
                        >
                          حذف
                        </Button>
                      </>
                    )}
                  </div>
                )
              }
            ]}
            data={filteredStaff}
            keyExtractor={(s) => s.id}
            className="border-slate-800 bg-slate-950 text-slate-200 text-xs"
          />
        </div>
      </Card>

      {/* Add / Edit Admin Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={editingStaff ? 'تعديل حساب المسؤول الإداري' : 'إنشاء حساب مسؤول إداري جديد'}
        size="md"
      >
        <form onSubmit={handleSaveStaff} className="space-y-4 dir-rtl text-right text-xs">
          <div>
            <label className="block text-slate-300 mb-1 font-bold">الاسم الكامل *</label>
            <input
              type="text"
              required
              value={formState.name}
              onChange={(e) => setFormState({ ...formState, name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
              placeholder="مثال: أ. محمد العتيبي"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1 font-bold">البريد الإلكتروني المهني *</label>
              <input
                type="email"
                required
                value={formState.email}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:border-brand-500"
                placeholder="staff@iqraa.med"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1 font-bold">رقم الهاتف</label>
              <input
                type="tel"
                value={formState.phone}
                onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                placeholder="+966500000000"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">الدور والصلاحيات الإدارية (RBAC) *</label>
            <select
              value={formState.roleId}
              onChange={(e) => setFormState({ ...formState, roleId: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
            >
              {availableRoles.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">
              {editingStaff ? 'كلمة المرور الجديدة (اتركه فارغاً للإبقاء على الحالية)' : 'كلمة المرور الإدارية *'}
            </label>
            <input
              type="password"
              required={!editingStaff}
              value={formState.password}
              onChange={(e) => setFormState({ ...formState, password: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:border-brand-500"
              placeholder="••••••••"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsAddModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {editingStaff ? 'تحديث الحساب' : 'إنشاء الحساب الإداري'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
