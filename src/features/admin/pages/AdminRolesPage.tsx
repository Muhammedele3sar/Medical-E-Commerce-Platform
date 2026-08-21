import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Plus, 
  Check, 
  Edit2, 
  Users, 
  Trash2, 
  Lock, 
  CheckSquare, 
  Square,
  Layers,
  Key
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Table } from '../../../components/ui/Table';
import { Modal } from '../../../components/ui/Modal';
import { toast } from '../../../components/ui/Toast';

interface RolePermissionGroup {
  groupName: string;
  permissions: { id: string; name: string }[];
}

const ALL_PERMISSION_GROUPS: RolePermissionGroup[] = [
  {
    groupName: 'لوحة التحكم والتقارير',
    permissions: [
      { id: 'dashboard.view', name: 'عرض الإحصائيات العامة' },
      { id: 'reports.view', name: 'الوصول للتقارير والتحليلات المالية' },
    ]
  },
  {
    groupName: 'المنتجات والكتالوج الطبي',
    permissions: [
      { id: 'products.view', name: 'تصفح المنتجات' },
      { id: 'products.create', name: 'إضافة منتجات جديدة' },
      { id: 'products.edit', name: 'تعديل بيانات المنتجات والأسعار' },
      { id: 'products.delete', name: 'حذف وأرشفة المنتجات' },
    ]
  },
  {
    groupName: 'التصنيفات والسلع الطبية',
    permissions: [
      { id: 'categories.view', name: 'عرض التصنيفات' },
      { id: 'categories.create', name: 'إنشاء تصنيف طبي جديد' },
      { id: 'categories.edit', name: 'تعديل التصنيفات' },
      { id: 'categories.delete', name: 'حذف التصنيفات' },
    ]
  },
  {
    groupName: 'الطلبات والمبيعات',
    permissions: [
      { id: 'orders.view', name: 'عرض وإدارة الطلبات' },
      { id: 'orders.edit', name: 'تحديث حالة الطلب وتعيين التتبع' },
      { id: 'orders.cancel', name: 'إلغاء الطلبات ومعالجة المرتجعات' },
    ]
  },
  {
    groupName: 'المستودع والمخزون',
    permissions: [
      { id: 'inventory.view', name: 'عرض كميات المخزون والتنبيهات' },
      { id: 'inventory.manage', name: 'إجراء تسويات الجرد وتعديل الكميات' },
    ]
  },
  {
    groupName: 'العملاء والمستشفيات (B2B)',
    permissions: [
      { id: 'customers.view', name: 'عرض قائمة العملاء والأطباء' },
      { id: 'customers.manage', name: 'إدارة وتفعيل حسابات العملاء' },
      { id: 'organizations.view', name: 'عرض ملفات المستشفيات B2B' },
      { id: 'organizations.manage', name: 'توثيق المستشفيات وتحديد الائتمان' },
    ]
  },
  {
    groupName: 'المالية والشحن والتسويق',
    permissions: [
      { id: 'payments.view', name: 'عرض سجل المدفوعات والعمليات' },
      { id: 'payments.manage', name: 'إدارة بوابات الدفع والاسترداد' },
      { id: 'shipping.view', name: 'عرض طرق ومناطق الشحن' },
      { id: 'shipping.manage', name: 'تعديل أسعار الشحن والمناطق' },
      { id: 'coupons.manage', name: 'إدارة كوبونات الخصم' },
      { id: 'loyalty.manage', name: 'إدارة برنامج الولاء والنقاط' },
    ]
  },
  {
    groupName: 'إدارة النظام والأمان',
    permissions: [
      { id: 'users.view', name: 'عرض الموظفين والمسؤولين' },
      { id: 'users.manage', name: 'إضافة وتعديل حسابات المسؤولين' },
      { id: 'roles.manage', name: 'تعديل الأدوار والصلاحيات (RBAC)' },
      { id: 'settings.manage', name: 'تعديل إعدادات المتجر العامة' },
      { id: 'audit_logs.view', name: 'الاطلاع على سجل التدقيق الأمني' },
    ]
  }
];

interface CustomRole {
  id: string;
  name: string;
  slug: string;
  description: string;
  usersCount: number;
  isSystem: boolean;
  permissions: string[];
}

export const AdminRolesPage: React.FC = () => {
  const [roles, setRoles] = useState<CustomRole[]>([
    { 
      id: 'r-1', 
      name: 'مدير خارق (Super Admin)', 
      slug: 'super_admin', 
      description: 'صلاحيات كاملة ومطلقة على كافة وحدات وإعدادات النظام', 
      usersCount: 1, 
      isSystem: true,
      permissions: ['all'] 
    },
    { 
      id: 'r-2', 
      name: 'مدير المستودع واللوجستيات', 
      slug: 'inventory_manager', 
      description: 'إدارة الكتالوج الطبي، الجرد المخزني، والشحنات المبردة', 
      usersCount: 3, 
      isSystem: false,
      permissions: ['dashboard.view', 'products.view', 'products.create', 'products.edit', 'categories.view', 'inventory.view', 'inventory.manage', 'shipping.view'] 
    },
    { 
      id: 'r-3', 
      name: 'مسؤول مبيعات B2B واعتمادات المستشفيات', 
      slug: 'b2b_manager', 
      description: 'مراجعة طلبات التوثيق الطبي، الحدود الائتمانية، وطلبات التوريد', 
      usersCount: 2, 
      isSystem: false,
      permissions: ['dashboard.view', 'orders.view', 'orders.edit', 'organizations.view', 'organizations.manage', 'reports.view'] 
    },
    { 
      id: 'r-4', 
      name: 'المحاسب المالي', 
      slug: 'accountant', 
      description: 'إدارة الفواتير، التحويلات البنكية، الاستردادات، والتقارير المالية', 
      usersCount: 2, 
      isSystem: false,
      permissions: ['dashboard.view', 'orders.view', 'payments.view', 'payments.manage', 'reports.view'] 
    },
    { 
      id: 'r-5', 
      name: 'خدمة العملاء والدعم الفني', 
      slug: 'customer_support', 
      description: 'متابعة شحنات العملاء، الرد على الاستفسارات، وتعديل حالات الطلبات', 
      usersCount: 4, 
      isSystem: false,
      permissions: ['dashboard.view', 'orders.view', 'customers.view', 'loyalty.manage'] 
    },
  ]);

  // Modal State
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<CustomRole | null>(null);
  const [formState, setFormState] = useState({
    name: '',
    slug: '',
    description: '',
    permissions: [] as string[],
  });

  // Toggle single permission
  const handleTogglePermission = (permId: string) => {
    setFormState(prev => {
      const exists = prev.permissions.includes(permId);
      const updated = exists 
        ? prev.permissions.filter(p => p !== permId)
        : [...prev.permissions, permId];
      return { ...prev, permissions: updated };
    });
  };

  // Select all permissions in group
  const handleToggleGroup = (group: RolePermissionGroup) => {
    const groupPermIds = group.permissions.map(p => p.id);
    const allSelected = groupPermIds.every(id => formState.permissions.includes(id));

    setFormState(prev => {
      let updated: string[];
      if (allSelected) {
        updated = prev.permissions.filter(id => !groupPermIds.includes(id));
      } else {
        updated = Array.from(new Set([...prev.permissions, ...groupPermIds]));
      }
      return { ...prev, permissions: updated };
    });
  };

  // Save Role
  const handleSaveRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.slug) {
      toast({ title: 'خطأ', message: 'اسم الدور والرمز البرمجي حقول مطلوبة', type: 'error' });
      return;
    }

    if (editingRole) {
      setRoles(prev => prev.map(r => r.id === editingRole.id ? {
        ...r,
        name: formState.name,
        slug: formState.slug,
        description: formState.description,
        permissions: formState.permissions,
      } : r));
      toast({ title: 'تم التحديث', message: 'تم تحديث مصفوفة الصلاحيات للدور بنجاح', type: 'success' });
    } else {
      const newRole: CustomRole = {
        id: `r-${Date.now()}`,
        name: formState.name,
        slug: formState.slug.toLowerCase().replace(/\s+/g, '_'),
        description: formState.description,
        usersCount: 0,
        isSystem: false,
        permissions: formState.permissions,
      };
      setRoles([...roles, newRole]);
      toast({ title: 'تمت الإضافة', message: 'تم إنشاء الدور المخصص وتعيين الصلاحيات', type: 'success' });
    }

    setIsRoleModalOpen(false);
    setEditingRole(null);
  };

  // Delete Role
  const handleDeleteRole = (id: string) => {
    const role = roles.find(r => r.id === id);
    if (role?.isSystem) {
      toast({ title: 'خطأ', message: 'لا يمكن حذف الأدوار النظامية الأساسية', type: 'error' });
      return;
    }
    setRoles(prev => prev.filter(r => r.id !== id));
    toast({ title: 'تم الحذف', message: 'تم حذف الدور بنجاح', type: 'success' });
  };

  return (
    <div className="space-y-6 dir-rtl text-right font-cairo">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Key className="w-5 h-5 text-indigo-400" />
            إدارة الأدوار ومصفوفة الصلاحيات (RBAC Access Control)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            التحكم الدقيق في صلاحيات مسؤولي النظام وحماية البيانات وفق مبدأ الامتيازات الأقل
          </p>
        </div>

        <Button 
          variant="primary" 
          size="sm" 
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => {
            setEditingRole(null);
            setFormState({
              name: '',
              slug: '',
              description: '',
              permissions: ['dashboard.view'],
            });
            setIsRoleModalOpen(true);
          }}
        >
          إنشاء دور إداري مخصص
        </Button>
      </div>

      {/* Roles Grid / Table */}
      <div className="grid grid-cols-1 gap-4">
        {roles.map((role) => (
          <Card key={role.id} className="p-5 bg-slate-900/90 border-slate-800 text-white space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white">{role.name}</h3>
                    {role.isSystem && (
                      <Badge variant="medical" size="xs">نظامي أساسي</Badge>
                    )}
                    <span className="font-mono text-[10px] text-purple-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      {role.slug}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{role.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="primary" size="sm">
                  {role.usersCount} موظف معين
                </Badge>

                {!role.isSystem && (
                  <>
                    <Button
                      variant="secondary"
                      size="xs"
                      leftIcon={<Edit2 className="w-3 h-3" />}
                      onClick={() => {
                        setEditingRole(role);
                        setFormState({
                          name: role.name,
                          slug: role.slug,
                          description: role.description,
                          permissions: role.permissions,
                        });
                        setIsRoleModalOpen(true);
                      }}
                    >
                      تعديل الصلاحيات
                    </Button>

                    <Button
                      variant="danger"
                      size="xs"
                      leftIcon={<Trash2 className="w-3 h-3" />}
                      onClick={() => handleDeleteRole(role.id)}
                    >
                      حذف
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Permissions list preview */}
            <div>
              <span className="text-[11px] text-slate-400 block mb-1.5 font-bold">الأذونات الممنوحة:</span>
              <div className="flex flex-wrap gap-1.5">
                {role.permissions.includes('all') ? (
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-md font-bold">
                    ✨ صلاحيات كاملة ومطلقة على كافة أجزاء النظام (ALL_PERMISSIONS)
                  </span>
                ) : (
                  role.permissions.map(p => (
                    <span key={p} className="text-[10px] bg-slate-950 border border-slate-800 text-slate-300 px-2.5 py-0.5 rounded font-mono">
                      {p}
                    </span>
                  ))
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Add / Edit Role Modal with Checkbox Matrix */}
      <Modal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        title={editingRole ? `تعديل صلاحيات الدور: ${editingRole.name}` : 'إنشاء دور إداري وصلاحيات جديدة'}
        size="lg"
      >
        <form onSubmit={handleSaveRole} className="space-y-4 dir-rtl text-right text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1 font-bold">اسم الدور الوظيفي *</label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
                placeholder="مثال: مسؤول المخزون والجرد"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1 font-bold">الرمز البرمجي (Slug) *</label>
              <input
                type="text"
                required
                value={formState.slug}
                onChange={(e) => setFormState({ ...formState, slug: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:border-brand-500"
                placeholder="inventory_specialist"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">وصف المهام والمسؤوليات</label>
            <input
              type="text"
              value={formState.description}
              onChange={(e) => setFormState({ ...formState, description: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
              placeholder="وصف مختصر للمهام المنوطة بهذا الدور..."
            />
          </div>

          {/* Granular Permission Matrix */}
          <div className="space-y-3 pt-2">
            <label className="block text-slate-200 font-bold border-b border-slate-800 pb-1">
              مصفوفة الأذونات والصلاحيات التفصيلية:
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-80 overflow-y-auto pr-1">
              {ALL_PERMISSION_GROUPS.map((group) => {
                const groupPermIds = group.permissions.map(p => p.id);
                const allSelected = groupPermIds.every(id => formState.permissions.includes(id));

                return (
                  <div key={group.groupName} className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                      <span className="font-bold text-cyan-400 text-xs">{group.groupName}</span>
                      <button
                        type="button"
                        onClick={() => handleToggleGroup(group)}
                        className="text-[10px] text-slate-400 hover:text-white"
                      >
                        {allSelected ? 'إلغاء تحديد الكل' : 'تحديد الكل'}
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      {group.permissions.map((perm) => {
                        const isChecked = formState.permissions.includes(perm.id);
                        return (
                          <label key={perm.id} className="flex items-center gap-2 cursor-pointer hover:bg-slate-900/60 p-1 rounded">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleTogglePermission(perm.id)}
                              className="rounded border-slate-700 bg-slate-900 text-brand-600 focus:ring-0"
                            />
                            <div>
                              <span className="text-slate-200 block text-[11px]">{perm.name}</span>
                              <span className="text-[9px] text-slate-500 font-mono">{perm.id}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsRoleModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary" size="sm">
              حفظ وتطبيق الصلاحيات
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
