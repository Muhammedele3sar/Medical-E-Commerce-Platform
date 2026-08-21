import React, { useState } from 'react';
import { Building2, Users, UserPlus, CreditCard, ShieldCheck, Trash2, Mail } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Table } from '../../../components/ui/Table';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { useAuthStore } from '../../../store/authStore';
import { useAdminStore } from '../../../store/adminStore';
import { useUIStore } from '../../../store/uiStore';
import { formatPrice } from '../../../utils/currency';
import { OrganizationMember } from '../../../types/user';

export const B2BOrganizationPage: React.FC = () => {
  const { organization } = useAuthStore();
  const { currency } = useAdminStore();
  const { addToast } = useUIStore();

  const [members, setMembers] = useState<OrganizationMember[]>([
    { id: 'm-1', userId: 'usr-b2b-admin', name: 'د. إيناس الطاهر القمودي', email: 'procurement@alfirdous-clinic.ly', phone: '+218925567890', role: 'admin', status: 'active', joinedAt: '2025-08-15' },
    { id: 'm-2', userId: 'usr-buyer-1', name: 'أ. طارق الفيتوري', email: 'purchasing@alfirdous-clinic.ly', phone: '+218913344556', role: 'purchaser', status: 'active', joinedAt: '2025-09-01' },
    { id: 'm-3', userId: 'usr-approver-1', name: 'د. عادل المجبري (المدير الطبي)', email: 'medical.director@alfirdous-clinic.ly', phone: '+218917788990', role: 'approver', status: 'active', joinedAt: '2025-10-10' },
  ]);

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'purchaser' | 'approver' | 'member'>('purchaser');

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail || !inviteName) return;

    const newMember: OrganizationMember = {
      id: `m-${Date.now()}`,
      userId: `usr-${Date.now()}`,
      name: inviteName,
      email: inviteEmail,
      phone: '+218910000000',
      role: inviteRole,
      status: 'pending',
      joinedAt: new Date().toISOString().split('T')[0],
    };

    setMembers([...members, newMember]);
    setIsInviteModalOpen(false);
    setInviteEmail('');
    setInviteName('');
    addToast({
      type: 'success',
      title: 'تم إرسال الدعوة بنجاح',
      description: `تمت دعوة ${inviteName} للانضمام لحساب المؤسسة`,
    });
  };

  const handleDeleteMember = (memberId: string, memberName: string) => {
    if (confirm(`هل أنت متأكد من حذف ${memberName} من الفريق؟`)) {
      setMembers(members.filter((m) => m.id !== memberId));
      addToast({
        type: 'info',
        title: 'تم حذف العضو',
        description: `تم إزالة ${memberName} من صلاحيات الحساب`,
      });
    }
  };

  const usedCreditPercent = Math.min(
    100,
    Math.round(((organization?.usedCredit || 45000) / (organization?.creditLimit || 250000)) * 100)
  );

  return (
    <div className="space-y-6 dir-rtl text-right">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">إدارة حساب المؤسسة الطبية</h1>
          <p className="text-xs text-slate-500">بيانات التراخيص والمصحة، الخط الائتماني، وفريق الشراء المعتمد</p>
        </div>

        <Button
          variant="medical"
          size="sm"
          onClick={() => setIsInviteModalOpen(true)}
          rightIcon={<UserPlus className="w-4 h-4" />}
          className="font-bold shadow-md"
        >
          دعوة مسؤول مشتريات جديد
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Organization Details Card */}
        <Card className="lg:col-span-2 p-6 bg-white border-slate-200 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-brand-50 rounded-2xl text-brand-600">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">{organization?.name || 'مصحة الفردوس التخصصية'}</h2>
                <span className="text-xs font-mono text-slate-400">سجل تجاري: {organization?.commercialRegister || 'CR-TRIP-88412'}</span>
              </div>
            </div>
            <Badge variant="success" size="md" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
              مؤسسة طبية معتمدة
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400 block font-semibold">الرقم الضريبي:</span>
              <span className="font-mono font-bold text-slate-800">{organization?.taxNumber || 'TAX-LY-300459871'}</span>
            </div>
            <div>
              <span className="text-slate-400 block font-semibold">رخصة وزارة الصحة:</span>
              <span className="font-mono font-bold text-slate-800">{organization?.medicalLicenseNo || 'MOH-CLINIC-LY-99824'}</span>
            </div>
            <div>
              <span className="text-slate-400 block font-semibold">بريد المشتريات الرسمي:</span>
              <span className="font-mono font-bold text-slate-800">{organization?.contactEmail || 'procurement@alfirdous-clinic.ly'}</span>
            </div>
            <div>
              <span className="text-slate-400 block font-semibold">هاتف الإدارة:</span>
              <span className="font-mono font-bold text-slate-800">{organization?.contactPhone || '+218 21 360 8890'}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-slate-400 block font-semibold">العنوان المعتمد للشحن والتوريد:</span>
              <span className="font-bold text-slate-800">{organization?.address || 'شارع الظفرة، حي دمشق، طرابلس - ليبيا'}</span>
            </div>
          </div>
        </Card>

        {/* Credit Limit Card */}
        <Card className="p-6 bg-slate-900 border-slate-800 text-white space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold flex items-center gap-2 text-medical-300">
              <CreditCard className="w-4 h-4 text-medical-400" />
              الخط الائتماني المخصص
            </h3>
            <Badge variant="medical" size="sm" className="bg-medical-500/20 text-medical-200">
              دفع بالآجل 30 يوم
            </Badge>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">المستخدم حالياً:</span>
              <span className="font-bold text-amber-400">{formatPrice(organization?.usedCredit || 45000, currency)}</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700">
              <div className="bg-gradient-to-r from-brand-400 to-amber-400 h-full rounded-full" style={{ width: `${usedCreditPercent}%` }} />
            </div>
            <div className="flex justify-between text-xs pt-1">
              <span className="text-slate-400">الحد الائتماني الكلي:</span>
              <span className="font-bold text-white">{formatPrice(organization?.creditLimit || 250000, currency)}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Members Table */}
      <Card className="p-6 bg-white border-slate-200 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-4 h-4 text-brand-600" />
          أعضاء فريق المشتريات والصلاحيات ({members.length})
        </h3>

        <Table
          columns={[
            { header: 'الاسم', cell: (m) => <span className="font-bold text-slate-900">{m.name}</span> },
            { header: 'البريد الإلكتروني', cell: (m) => <span className="font-mono text-slate-600">{m.email}</span> },
            { 
              header: 'الدور الصلاحية', 
              cell: (m) => (
                <Badge variant={m.role === 'admin' ? 'purple' as any : m.role === 'approver' ? 'warning' : 'primary'} size="sm">
                  {m.role === 'admin' ? 'مدير مؤسسة' : m.role === 'approver' ? 'مسؤول واعتماد' : 'مسؤول مشتريات'}
                </Badge>
              ) 
            },
            { header: 'تاريخ الانضمام', cell: (m) => <span className="font-mono text-slate-500">{m.joinedAt}</span> },
            {
              header: 'إجراء',
              cell: (m) => (
                m.role !== 'admin' ? (
                  <button
                    onClick={() => handleDeleteMember(m.id, m.name)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="حذف العضو"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                ) : <span className="text-xs text-slate-300 font-bold">حساب رئيسي</span>
              )
            }
          ]}
          data={members}
          keyExtractor={(m) => m.id}
        />
      </Card>

      {/* Invite Member Modal */}
      <Modal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        title="دعوة عضو جديد لحساب المؤسسة"
      >
        <form onSubmit={handleInvite} className="space-y-4 dir-rtl text-right">
          <Input
            label="الاسم الكامل للعضو"
            placeholder="د. محمد العمري"
            value={inviteName}
            onChange={(e) => setInviteName(e.target.value)}
            required
          />
          <Input
            label="البريد الإلكتروني العملي"
            type="email"
            placeholder="member@hospital.com"
            leftIcon={<Mail className="w-4 h-4" />}
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            required
          />
          <Select
            label="صلاحية ودور العضو"
            options={[
              { value: 'purchaser', label: 'مشتريات (إنشاء طلبات فقط)' },
              { value: 'approver', label: 'اعتماد (إنشاء وموافقة على الطلبات)' },
              { value: 'admin', label: 'مدير كامل الحساب للمؤسسة' },
            ]}
            value={inviteRole}
            onChange={(e: any) => setInviteRole(e.target.value)}
          />
          <Button type="submit" variant="medical" size="md" className="w-full font-bold">
            إرسال دعوة الانضمام
          </Button>
        </form>
      </Modal>
    </div>
  );
};
