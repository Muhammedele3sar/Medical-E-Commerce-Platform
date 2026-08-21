import React, { useState } from 'react';
import { Building2, CheckCircle2, XCircle, Search, ShieldCheck, CreditCard, Phone, Mail, MapPin, Edit3 } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';
import { useAdminStore } from '../../../store/adminStore';
import { useUIStore } from '../../../store/uiStore';
import { Organization } from '../../../types/user';
import { formatPrice } from '../../../utils/currency';

export const AdminOrganizationsPage: React.FC = () => {
  const { organizations, approveOrganization, rejectOrganization, updateOrganizationCredit } = useAdminStore();
  const { addToast } = useUIStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const [newCreditLimit, setNewCreditLimit] = useState(250000);

  const handleOpenCreditModal = (org: Organization) => {
    setSelectedOrg(org);
    setNewCreditLimit(org.creditLimit);
    setIsCreditModalOpen(true);
  };

  const handleSaveCredit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrg) return;

    updateOrganizationCredit(selectedOrg.id, Number(newCreditLimit));
    addToast({
      type: 'success',
      title: 'تم تحديث السقف الائتماني للمصحة 🇱🇾',
      description: `تم تعيين الحد الائتماني لـ ${selectedOrg.name} بمبلغ ${formatPrice(newCreditLimit, 'LYD')}`,
    });
    setIsCreditModalOpen(false);
  };

  const filteredOrgs = organizations.filter(
    (o) =>
      o.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.commercialRegister.includes(searchTerm) ||
      o.medicalLicenseNo.includes(searchTerm) ||
      o.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 dir-rtl text-right">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
              قطاع الأعمال الطبي والمصحات B2B
            </span>
            <span className="text-xs text-slate-400 font-mono">({organizations.length} منشأة مسجلة)</span>
          </div>
          <h1 className="text-2xl font-black text-white">المستشفيات، المصحات والصيدليات الليبية 🇱🇾</h1>
          <p className="text-xs text-slate-400 mt-1">
            اعتماد الحسابات المؤسسية، فحص التراخيص الطبية والسجلات التجارية، وتخصيص التسهيلات الائتمانية بالدينار الليبي
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <Card className="p-4 bg-slate-900/90 border-slate-800 text-white">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="ابحث باسم المستشفى أو المصحة، السجل التجاري، الترخيص الطبي، أو المدينة..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pr-10 pl-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </Card>

      {/* Organizations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredOrgs.map((org) => (
          <Card key={org.id} className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">{org.name}</h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-brand-400" />
                    {org.address}
                  </p>
                </div>
              </div>

              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                  org.status === 'verified'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : org.status === 'pending'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}
              >
                {org.status === 'verified' ? 'معتمد رسمياً' : org.status === 'pending' ? 'قيد المراجعة' : 'موقوف'}
              </span>
            </div>

            {/* Regulatory & Contact Info */}
            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs">
              <div>
                <p className="text-slate-400">السجل التجاري الليبي:</p>
                <span className="font-mono text-cyan-300 font-bold">{org.commercialRegister}</span>
              </div>
              <div>
                <p className="text-slate-400">رخصة وزارة الصحة:</p>
                <span className="font-mono text-emerald-300 font-bold">{org.medicalLicenseNo}</span>
              </div>
              <div>
                <p className="text-slate-400">البريد الإلكتروني:</p>
                <span className="text-slate-300 truncate block">{org.contactEmail}</span>
              </div>
              <div>
                <p className="text-slate-400">الهاتف:</p>
                <span className="font-mono text-slate-300">{org.contactPhone}</span>
              </div>
            </div>

            {/* Credit Limits in LYD */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">السقف الائتماني المعتمد:</span>
                <span className="font-bold font-mono text-emerald-400">{formatPrice(org.creditLimit, 'LYD')}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">الرصيد المستخدم حالياً:</span>
                <span className="font-bold font-mono text-amber-400">{formatPrice(org.usedCredit, 'LYD')}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-bold pt-2 border-t border-slate-800">
                <span className="text-slate-300">الرصيد المتاح للطلبات:</span>
                <span className="text-cyan-300 font-mono">{formatPrice(Math.max(0, org.creditLimit - org.usedCredit), 'LYD')}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <Button
                onClick={() => handleOpenCreditModal(org)}
                variant="outline"
                size="sm"
                className="text-xs text-cyan-300 border-slate-700 hover:bg-slate-800"
              >
                <Edit3 className="w-3.5 h-3.5 ml-1.5" />
                تعديل السقف الائتماني
              </Button>

              <div className="flex items-center gap-2">
                {org.status !== 'verified' && (
                  <Button
                    onClick={() => {
                      approveOrganization(org.id, org.creditLimit || 250000);
                      addToast({ type: 'success', title: `تم اعتماد ${org.name} بنجاح` });
                    }}
                    variant="medical"
                    size="sm"
                    className="text-xs font-bold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 ml-1.5" />
                    اعتماد المؤسسة
                  </Button>
                )}
                {org.status === 'verified' && (
                  <button
                    onClick={() => {
                      if (window.confirm(`هل أنت متأكد من تجميد حساب ${org.name}؟`)) {
                        rejectOrganization(org.id);
                        addToast({ type: 'info', title: `تم تجميد حساب ${org.name}` });
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg text-xs"
                    title="تجميد الحساب"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Credit Limit Modal */}
      {selectedOrg && (
        <Modal
          isOpen={isCreditModalOpen}
          onClose={() => setIsCreditModalOpen(false)}
          title={`تعديل السقف الائتماني: ${selectedOrg.name}`}
        >
          <form onSubmit={handleSaveCredit} className="space-y-4 text-right">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
              <p className="text-xs text-slate-400">الرصيد المستخدم حالياً بالفواتير الآجلة:</p>
              <p className="text-base font-bold text-amber-400 font-mono">{formatPrice(selectedOrg.usedCredit, 'LYD')}</p>
            </div>

            <Input
              label="الحد الائتماني الجديد (بالدينار الليبي د.ل)"
              type="number"
              value={newCreditLimit}
              onChange={(e) => setNewCreditLimit(Number(e.target.value))}
              required
            />

            <div className="flex items-center justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsCreditModalOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit" variant="medical">
                تأكيد السقف الائتماني
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
