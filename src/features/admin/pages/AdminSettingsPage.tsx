import React, { useState } from 'react';
import { 
  Building2, 
  CreditCard, 
  Truck, 
  Coins, 
  Megaphone, 
  Save, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  RefreshCw,
  ShieldCheck,
  Landmark,
  FileCheck,
  AlertTriangle
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { Switch } from '../../../components/ui/Switch';
import { Modal } from '../../../components/ui/Modal';
import { useAdminStore } from '../../../store/adminStore';
import { useAuthStore } from '../../../store/authStore';
import { useUIStore } from '../../../store/uiStore';
import { LibyanCityConfig, LibyanBankAccount } from '../../../types/admin';
import { clsx } from 'clsx';

export const AdminSettingsPage: React.FC = () => {
  const { 
    settings, 
    updateSettings, 
    updateCityShipping, 
    addCity, 
    deleteCity, 
    togglePaymentGateway, 
    addBankAccount, 
    updateBankAccount, 
    deleteBankAccount, 
    resetToDefaults,
    factoryResetSystem,
    purgeAllAccountsAndOrders
  } = useAdminStore();
  const { resetAllAccountsAndSessions, logout } = useAuthStore();
  const { addToast } = useUIStore();

  const [activeTab, setActiveTab] = useState<'identity' | 'payments' | 'shipping' | 'tax_fx' | 'announcements' | 'system_reset'>('identity');

  // Local Form State
  const [formData, setFormData] = useState({ ...settings });

  // Bank Modal State
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [editingBankId, setEditingBankId] = useState<string | null>(null);
  const [bankForm, setBankForm] = useState<Omit<LibyanBankAccount, 'id'>>({
    bankName: 'مصرف الجمهورية',
    branchName: 'الفرع الرئيسي - طرابلس',
    accountName: 'شركة إقرأ للتجهيزات الطبية',
    accountNumber: '',
    iban: '',
    swiftCode: '',
    currency: 'د.ل (LYD)',
    isActive: true,
  });

  // City Modal State
  const [isCityModalOpen, setIsCityModalOpen] = useState(false);
  const [cityForm, setCityForm] = useState<LibyanCityConfig>({
    id: '',
    nameAr: '',
    nameEn: '',
    shippingFee: 30,
    freeShippingThreshold: 600,
    estimatedDays: '24 - 48 ساعة',
    isActive: true,
  });

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
    addToast({
      type: 'success',
      title: 'تم حفظ إعدادات النظام بنجاح 🇱🇾',
      description: 'حُفظت إعدادات الهوية والامتثال الليبي والربط البنكي في قاعدة البيانات.',
    });
  };

  const handleOpenAddBank = () => {
    setEditingBankId(null);
    setBankForm({
      bankName: 'مصرف الجمهورية (Jumhouria Bank)',
      branchName: 'فرع الميدان - طرابلس',
      accountName: 'شركة إقرأ للتجهيزات والسلع الطبية المساهمة',
      accountNumber: '',
      iban: '',
      swiftCode: 'JUMBTTLY',
      currency: 'د.ل (LYD)',
      isActive: true,
    });
    setIsBankModalOpen(true);
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankForm.accountNumber || !bankForm.accountName) {
      addToast({ type: 'error', title: 'خطأ', description: 'يرجى إدخال اسم الحساب ورقم الحساب البنكي' });
      return;
    }

    if (editingBankId) {
      updateBankAccount(editingBankId, bankForm);
      addToast({ type: 'success', title: 'تم تحديث بيانات الحساب المصرفي' });
    } else {
      addBankAccount(bankForm);
      addToast({ type: 'success', title: 'تمت إضافة حساب بنكي ليبي جديد' });
    }
    setIsBankModalOpen(false);
  };

  const handleSaveCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityForm.nameAr) return;
    const cityId = cityForm.id || `city-${Date.now()}`;
    addCity({ ...cityForm, id: cityId });
    addToast({ type: 'success', title: 'تمت إضافة المدينة الليبية وقواعد شحنها بنجاح' });
    setIsCityModalOpen(false);
  };

  return (
    <div className="space-y-6 dir-rtl text-right">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-900 to-brand-950/80 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brand-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              مركز التحكم والسيادة للسوبر أدمن
            </span>
            <span className="text-xs text-slate-400 font-mono">LIBYA STORE LOCALIZATION</span>
          </div>
          <h1 className="text-2xl font-black text-white">إعدادات المنصة وإدارة الدولة الليبية 🇱🇾</h1>
          <p className="text-xs text-slate-400 mt-1">
            التحكم الكامل في هوية المتجر، بوابات الدفع الليبية (سداد، تداول، موبي كاش)، تسعيرة المدن، الضرائب، والتراخيص الطبية
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              if (window.confirm('هل تريد استعادة الإعدادات الأولية للمنصة وبيانات ليبيا الافتراضية؟')) {
                resetToDefaults();
                setFormData(settings);
                addToast({ type: 'info', title: 'تمت استعادة الإعدادات الأولية بنجاح' });
              }
            }}
            className="text-slate-400 hover:text-rose-400 border-slate-700 text-xs"
          >
            <RefreshCw className="w-3.5 h-3.5 ml-1.5" />
            استعادة الافتراضي
          </Button>

          <Button
            type="button"
            variant="medical"
            size="sm"
            onClick={handleSaveGeneral}
            className="font-bold shadow-lg shadow-cyan-500/20 text-xs"
          >
            <Save className="w-4 h-4 ml-1.5" />
            حفظ كافة التغييرات
          </Button>
        </div>
      </div>

      {/* Settings Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800">
        {[
          { id: 'identity', label: 'الهوية والتراخيص الليبية', icon: <Building2 className="w-4 h-4" /> },
          { id: 'payments', label: 'بوابات وطرق الدفع الليبية', icon: <CreditCard className="w-4 h-4" /> },
          { id: 'shipping', label: 'المدن الليبية وتسعيرة الشحن', icon: <Truck className="w-4 h-4" /> },
          { id: 'tax_fx', label: 'العملات، الصرف والضرائب', icon: <Coins className="w-4 h-4" /> },
          { id: 'announcements', label: 'شريط التنبيهات ونمط الصيانة', icon: <Megaphone className="w-4 h-4" /> },
          { id: 'system_reset', label: 'تصفير السيستم والحسابات (Reset)', icon: <AlertTriangle className="w-4 h-4 text-rose-400" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={clsx(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer",
              activeTab === tab.id
                ? "bg-brand-600 text-white shadow-md shadow-brand-600/30 border border-cyan-400/40"
                : "bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800"
            )}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab 1: Identity & Libyan Medical Licenses */}
      {activeTab === 'identity' && (
        <form onSubmit={handleSaveGeneral} className="space-y-6">
          <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="p-2.5 rounded-xl bg-brand-500/10 text-cyan-400 border border-cyan-500/20">
                <FileCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">بيانات المنصة والتراخيص الرسمية بدولة ليبيا</h2>
                <p className="text-xs text-slate-400">تظهر هذه البيانات في الفواتير الرسمية، الترويسة، وبوالص الشحن</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="اسم المنصة بالعربية"
                value={formData.storeNameAr}
                onChange={(e) => setFormData({ ...formData, storeNameAr: e.target.value })}
                required
              />
              <Input
                label="اسم المنصة بالإنجليزية"
                value={formData.storeNameEn}
                onChange={(e) => setFormData({ ...formData, storeNameEn: e.target.value })}
                required
              />
            </div>

            <Input
              label="الوصف التعريفي والشعار (Tagline)"
              value={formData.tagline}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="رقم الهاتف الأساسي (المدار/ليبيانا)"
                value={formData.phonePrimary}
                onChange={(e) => setFormData({ ...formData, phonePrimary: e.target.value })}
                placeholder="+218 91 0000000"
              />
              <Input
                label="رقم الهاتف الثانوي (مبيعات/واتساب)"
                value={formData.phoneSecondary || ''}
                onChange={(e) => setFormData({ ...formData, phoneSecondary: e.target.value })}
                placeholder="+218 92 0000000"
              />
              <Input
                label="الهاتف الأرضي للمقر (طرابلس)"
                value={formData.phoneLandline || ''}
                onChange={(e) => setFormData({ ...formData, phoneLandline: e.target.value })}
                placeholder="+218 21 0000000"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="البريد الإلكتروني الرسمي للتواصل والمبيعات"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
              />
              <Input
                label="رقم السجل التجاري الليبي المعتمد"
                value={formData.commercialRegister}
                onChange={(e) => setFormData({ ...formData, commercialRegister: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="رخصة وزارة الصحة الليبية للمعدات الطبية"
                value={formData.healthMinistryLicense}
                onChange={(e) => setFormData({ ...formData, healthMinistryLicense: e.target.value })}
              />
              <Input
                label="رخصة مركز الرقابة على الأغذية والأدوية (FDCL)"
                value={formData.fdclLicense}
                onChange={(e) => setFormData({ ...formData, fdclLicense: e.target.value })}
              />
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-800">
              <h3 className="text-xs font-bold text-cyan-300">عناوين المقرات والمستودعات الطبية في ليبيا</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="المقر والمستودع الرئيسي (طرابلس)"
                  value={formData.mainAddressTripoli}
                  onChange={(e) => setFormData({ ...formData, mainAddressTripoli: e.target.value })}
                />
                <Input
                  label="فرع ومستودع المنطقة الشرقية (بنغازي)"
                  value={formData.branchAddressBenghazi || ''}
                  onChange={(e) => setFormData({ ...formData, branchAddressBenghazi: e.target.value })}
                />
                <Input
                  label="فرع ومستودع المنطقة الوسطى (مصراتة)"
                  value={formData.branchAddressMisrata || ''}
                  onChange={(e) => setFormData({ ...formData, branchAddressMisrata: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="medical" size="md" className="font-bold">
                <Save className="w-4 h-4 ml-2" />
                حفظ بيانات الهوية
              </Button>
            </div>
          </Card>
        </form>
      )}

      {/* Tab 2: Libyan Payment Gateways & Bank Accounts */}
      {activeTab === 'payments' && (
        <div className="space-y-6">
          <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">تفعيل بوابات ومحافظ الدفع الإلكتروني الليبية</h2>
                  <p className="text-xs text-slate-400">حدد وسائل الدفع المتاحة للعملاء والمصحات أثناء إتمام الطلب</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Sadad */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-red-600/20 text-red-400 font-bold flex items-center justify-center text-xs">سداد</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">خدمة سداد (Sadad)</h4>
                      <p className="text-[10px] text-slate-400">المدار الجديد</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.paymentGateways.sadad}
                    onCheckedChange={(checked: boolean) => togglePaymentGateway('sadad', checked)}
                  />
                </div>
                <Input
                  label="رقم التاجر (Merchant No)"
                  value={formData.sadadMerchantNumber || ''}
                  onChange={(e) => setFormData({ ...formData, sadadMerchantNumber: e.target.value })}
                  placeholder="SDD-91-XXXXX"
                  className="text-xs"
                />
              </div>

              {/* MobiCash */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 font-bold flex items-center justify-center text-[10px]">موبي</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">موبي كاش (MobiCash)</h4>
                      <p className="text-[10px] text-slate-400">مصرف الوحدة</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.paymentGateways.mobicash}
                    onCheckedChange={(checked: boolean) => togglePaymentGateway('mobicash', checked)}
                  />
                </div>
                <Input
                  label="معرف التاجر بمصرف الوحدة"
                  value={formData.mobicashMerchantNumber || ''}
                  onChange={(e) => setFormData({ ...formData, mobicashMerchantNumber: e.target.value })}
                  placeholder="MC-WB-XXXXX"
                  className="text-xs"
                />
              </div>

              {/* Tadawul */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-emerald-600/20 text-emerald-400 font-bold flex items-center justify-center text-[10px]">تداول</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">تداول للخدمات المالية</h4>
                      <p className="text-[10px] text-slate-400">شبكة تداول</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.paymentGateways.tadawul}
                    onCheckedChange={(checked: boolean) => togglePaymentGateway('tadawul', checked)}
                  />
                </div>
                <Input
                  label="معرف التاجر (Tadawul ID)"
                  value={formData.tadawulMerchantId || ''}
                  onChange={(e) => setFormData({ ...formData, tadawulMerchantId: e.target.value })}
                  placeholder="TDW-LY-XXXXX"
                  className="text-xs"
                />
              </div>

              {/* Edfa3ly */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-amber-600/20 text-amber-400 font-bold flex items-center justify-center text-[10px]">إدفع لي</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">إدفع لي (Edfa3ly)</h4>
                      <p className="text-[10px] text-slate-400">مصرف التجارة والتنمية</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.paymentGateways.edfa3ly}
                    onCheckedChange={(checked: boolean) => togglePaymentGateway('edfa3ly', checked)}
                  />
                </div>
                <p className="text-[11px] text-slate-400 pt-3">تتيح الخصم المباشر لعملاء مصرف التجارة والتنمية عبر رمز الـ OTP.</p>
              </div>

              {/* Local Debit Card */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">البطاقات المصرفية المحلية</h4>
                  <p className="text-[10px] text-slate-400">نمو / الموزع الوطني الليبي</p>
                </div>
                <Switch
                  checked={settings.paymentGateways.localCard}
                  onCheckedChange={(checked: boolean) => togglePaymentGateway('localCard', checked)}
                />
              </div>

              {/* Cash On Delivery */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">الدفع نقداً عند الاستلام (COD)</h4>
                  <p className="text-[10px] text-slate-400">لجميع المدن الليبية</p>
                </div>
                <Switch
                  checked={settings.paymentGateways.cod}
                  onCheckedChange={(checked: boolean) => togglePaymentGateway('cod', checked)}
                />
              </div>

              {/* Direct Bank Wire */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">التحويل المصرفي المباشر</h4>
                  <p className="text-[10px] text-slate-400">مع رفع إشعار الإيداع البنكي</p>
                </div>
                <Switch
                  checked={settings.paymentGateways.bankTransfer}
                  onCheckedChange={(checked: boolean) => togglePaymentGateway('bankTransfer', checked)}
                />
              </div>

              {/* B2B Credit Term */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">ائتمان المصحات والمستشفيات</h4>
                  <p className="text-[10px] text-slate-400">فواتير آجلة 30/60 يوماً</p>
                </div>
                <Switch
                  checked={settings.paymentGateways.orgCredit}
                  onCheckedChange={(checked: boolean) => togglePaymentGateway('orgCredit', checked)}
                />
              </div>
            </div>
          </Card>

          {/* Libyan Bank Accounts Management */}
          <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                  <Landmark className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">الحسابات المصرفية الليبية الرسمية المعتمدة</h2>
                  <p className="text-xs text-slate-400">تظهر هذه الحسابات للعملاء والعيادات عند اختيار الدفع عبر التحويل البنكي</p>
                </div>
              </div>
              <Button onClick={handleOpenAddBank} variant="medical" size="sm" className="text-xs font-bold">
                <Plus className="w-3.5 h-3.5 ml-1.5" />
                إضافة حساب مصرفي جديد
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {settings.bankAccounts.map((bank) => (
                <div key={bank.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-cyan-300">{bank.bankName}</h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono font-bold">{bank.currency}</span>
                    </div>
                    <p className="text-[11px] text-slate-400">الفرع: {bank.branchName}</p>
                    <div className="bg-slate-900 p-2.5 rounded-lg space-y-1 font-mono text-xs text-slate-200">
                      <p className="text-[10px] text-slate-400">اسم الحساب: <span className="text-white font-sans">{bank.accountName}</span></p>
                      <p className="text-[11px] text-emerald-400">رقم الحساب: {bank.accountNumber}</p>
                      <p className="text-[10px] text-slate-400">IBAN: {bank.iban}</p>
                      {bank.swiftCode && <p className="text-[10px] text-slate-400">SWIFT: {bank.swiftCode}</p>}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-slate-800/80">
                    <button
                      onClick={() => {
                        setEditingBankId(bank.id);
                        setBankForm({ ...bank });
                        setIsBankModalOpen(true);
                      }}
                      className="p-1.5 text-slate-400 hover:text-cyan-300 hover:bg-slate-800 rounded-lg text-xs"
                      title="تعديل الحساب"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`هل أنت متأكد من حذف حساب ${bank.bankName}؟`)) {
                          deleteBankAccount(bank.id);
                          addToast({ type: 'info', title: 'تم حذف الحساب البنكي' });
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg text-xs"
                      title="حذف الحساب"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Tab 3: Libyan Cities & Delivery Pricing */}
      {activeTab === 'shipping' && (
        <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">تسعيرة الشحن والتوصيل للمدن والبلديات الليبية</h2>
                <p className="text-xs text-slate-400">تخصيص رسوم الشحن وحد التوصيل المجاني وزمن الوصول لكل مدينة</p>
              </div>
            </div>

            <Button
              onClick={() => {
                setCityForm({
                  id: `city-${Date.now()}`,
                  nameAr: '',
                  nameEn: '',
                  shippingFee: 30,
                  freeShippingThreshold: 600,
                  estimatedDays: '24 - 48 ساعة',
                  isActive: true,
                });
                setIsCityModalOpen(true);
              }}
              variant="medical"
              size="sm"
              className="text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5 ml-1.5" />
              إضافة مدينة ليبية جديدة
            </Button>
          </div>

          {/* Cities Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">المدينة / البلدية</th>
                  <th className="p-3">الاسم اللاتيني</th>
                  <th className="p-3">تكلفة الشحن (د.ل)</th>
                  <th className="p-3">حد الشحن المجاني (د.ل)</th>
                  <th className="p-3">مدة التوصيل المقدرة</th>
                  <th className="p-3">الحالة</th>
                  <th className="p-3 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {settings.cities.map((city) => (
                  <tr key={city.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-bold text-white flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-cyan-400" />
                      {city.nameAr}
                    </td>
                    <td className="p-3 font-mono text-slate-400">{city.nameEn}</td>
                    <td className="p-3">
                      <input
                        type="number"
                        value={city.shippingFee}
                        onChange={(e) => updateCityShipping(city.id, { shippingFee: Number(e.target.value) })}
                        className="w-20 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-white font-mono text-xs"
                      />
                      <span className="mr-1 text-slate-400">د.ل</span>
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        value={city.freeShippingThreshold}
                        onChange={(e) => updateCityShipping(city.id, { freeShippingThreshold: Number(e.target.value) })}
                        className="w-24 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-white font-mono text-xs"
                      />
                      <span className="mr-1 text-slate-400">د.ل</span>
                    </td>
                    <td className="p-3 text-slate-300">{city.estimatedDays}</td>
                    <td className="p-3">
                      <Switch
                        checked={city.isActive}
                        onCheckedChange={(checked: boolean) => updateCityShipping(city.id, { isActive: checked })}
                      />
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => {
                          if (window.confirm(`هل أنت متأكد من حذف ${city.nameAr}؟`)) {
                            deleteCity(city.id);
                            addToast({ type: 'info', title: `تم حذف ${city.nameAr}` });
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 4: Currency, FX & Tax */}
      {activeTab === 'tax_fx' && (
        <form onSubmit={handleSaveGeneral} className="space-y-6">
          <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Coins className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">إعدادات العملات، أسعار الصرف، والضرائب الليبية</h2>
                <p className="text-xs text-slate-400">التحكم في العملة الرئيسية للفوترة وسعر صرف الدينار الليبي مقابل الدولار واليورو</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <label className="text-xs font-bold text-slate-300">العملة الافتراضية للمتجر</label>
                <div className="p-3 rounded-lg bg-brand-600/20 border border-brand-500/30 text-cyan-300 font-bold text-sm">
                  الدينار الليبي (د.ل / LYD) - افتراضي
                </div>
              </div>

              <Input
                label="سعر صرف الدولار الأمريكي (1 USD = X LYD)"
                type="number"
                step="0.01"
                value={formData.usdExchangeRate}
                onChange={(e) => setFormData({ ...formData, usdExchangeRate: Number(e.target.value) })}
              />

              <Input
                label="سعر صرف اليورو الأوروبي (1 EUR = X LYD)"
                type="number"
                step="0.01"
                value={formData.eurExchangeRate}
                onChange={(e) => setFormData({ ...formData, eurExchangeRate: Number(e.target.value) })}
              />
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-cyan-300">الضرائب ورسوم الدمغة المالية الليبية</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="نسبة الضريبة / الرسوم المحلية (%)"
                  type="number"
                  step="0.1"
                  value={formData.taxRate}
                  onChange={(e) => setFormData({ ...formData, taxRate: Number(e.target.value) })}
                />
                <Input
                  label="رسم الدمغة المالية الثابت (د.ل لكل فاتورة)"
                  type="number"
                  value={formData.stampDutyFee}
                  onChange={(e) => setFormData({ ...formData, stampDutyFee: Number(e.target.value) })}
                />
                <Input
                  label="الرقم الضريبي المعتمد للشركة"
                  value={formData.taxNumber}
                  onChange={(e) => setFormData({ ...formData, taxNumber: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="medical" size="md" className="font-bold">
                <Save className="w-4 h-4 ml-2" />
                حفظ إعدادات العملات والضرائب
              </Button>
            </div>
          </Card>
        </form>
      )}

      {/* Tab 5: Announcements & Maintenance */}
      {activeTab === 'announcements' && (
        <form onSubmit={handleSaveGeneral} className="space-y-6">
          <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Megaphone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">شريط التنبيهات العاجلة ونمط صيانة المنصة</h2>
                <p className="text-xs text-slate-400">إظهار شريط إعلاني أعلى الموقع لكافة الزوار أو تفعيل نمط الصيانة المؤقتة</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">تفعيل الشريط الإعلاني العلوي للمتجر</h4>
                  <p className="text-[11px] text-slate-400">يظهر في أعلى صفحات المتجر لكافة الزوار والعملاء في ليبيا</p>
                </div>
                <Switch
                  checked={formData.announcement.enabled}
                  onCheckedChange={(checked: boolean) =>
                    setFormData({
                      ...formData,
                      announcement: { ...formData.announcement, enabled: checked },
                    })
                  }
                />
              </div>

              <Input
                label="نص الإعلان أو التنبيه الطبي"
                value={formData.announcement.text}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    announcement: { ...formData.announcement, text: e.target.value },
                  })
                }
              />

              <Input
                label="رابط التوجيه (اختياري)"
                value={formData.announcement.link || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    announcement: { ...formData.announcement, link: e.target.value },
                  })
                }
                placeholder="/products"
              />
            </div>

            {/* Maintenance Mode */}
            <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-900/40 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-400" />
                  <div>
                    <h4 className="text-xs font-bold text-white">نمط الصيانة الشاملة (Maintenance Mode)</h4>
                    <p className="text-[11px] text-slate-400">عند تفعيله، سيتم تحويل الزوار لصفحة صيانة ويبقى السوبر أدمن قادراً على الوصول</p>
                  </div>
                </div>
                <Switch
                  checked={formData.maintenanceMode}
                  onCheckedChange={(checked: boolean) => setFormData({ ...formData, maintenanceMode: checked })}
                />
              </div>

              <Input
                label="رسالة الصيانة التي تظهر للزوار"
                value={formData.maintenanceMessage || ''}
                onChange={(e) => setFormData({ ...formData, maintenanceMessage: e.target.value })}
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="medical" size="md" className="font-bold">
                <Save className="w-4 h-4 ml-2" />
                حفظ التنبيهات والإعدادات
              </Button>
            </div>
          </Card>
        </form>
      )}

      {/* Tab 6: Complete System Reset & Accounts Purge (تصفير السيستم والحسابات) */}
      {activeTab === 'system_reset' && (
        <div className="space-y-6">
          <Card className="p-6 bg-rose-950/20 border-rose-900/40 text-white space-y-6">
            <div className="flex items-center gap-3 border-b border-rose-900/30 pb-4">
              <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">منطقة الخطر والعمليات السيادية: تصفير السيستم والحسابات</h3>
                <p className="text-xs text-rose-300">أدوات مسح وتصفير قواعد البيانات المحلية، مسح الجلسات النشطة، والبدء بنسخة نظيفة للمنصة</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Option 1: Reset Accounts and Active Sessions */}
              <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold">1</div>
                    <h4 className="text-sm font-bold text-white">تصفير الحسابات والجلسات</h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    تسجيل الخروج الفوري ومسح جميع توكنات الدخول والبيانات المحفوظة للحسابات في المتصفح للبدء من شاشة تسجيل دخول نظيفة تماماً.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (window.confirm('هل أنت متأكد من تصفير ومسح جميع الحسابات والجلسات النشطة؟')) {
                      resetAllAccountsAndSessions();
                      addToast({
                        type: 'success',
                        title: 'تم تصفير الحسابات والجلسات بنجاح',
                        description: 'تم مسح كافة الجلسات المسجلة وحسابات الدخول.',
                      });
                    }
                  }}
                  className="w-full text-amber-400 border-amber-500/30 hover:bg-amber-500/10 font-bold text-xs"
                >
                  تصفير الحسابات والجلسات
                </Button>
              </div>

              {/* Option 2: Purge Orders & Invoices */}
              <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold">2</div>
                    <h4 className="text-sm font-bold text-white">تصفير الطلبات والفواتير</h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    مسح كافة الطلبات التجريبية، الفواتير، عروض الأسعار المسجلة، وسجلات التتبع والبدء بسجل طلبات فارغ تماماً.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (window.confirm('هل أنت متأكد من مسح وتصفير كافة الطلبات والفواتير؟')) {
                      purgeAllAccountsAndOrders();
                      addToast({
                        type: 'success',
                        title: 'تم تصفير الطلبات والفواتير',
                        description: 'أصبح سجل الطلبات والمبيعات خالياً ونظيفاً.',
                      });
                    }
                  }}
                  className="w-full text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/10 font-bold text-xs"
                >
                  تصفير الطلبات والفواتير
                </Button>
              </div>

              {/* Option 3: Full Factory Reset */}
              <div className="p-5 rounded-2xl bg-slate-900/90 border border-rose-900/40 space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center font-bold">3</div>
                    <h4 className="text-sm font-bold text-white">إعادة ضبط المصنع الشامل</h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    تصفير كامل وشامل للمنصة والحسابات والسلة وتعيين إعدادات ليبيا الافتراضية والكتالوج الطبي المعتمد.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    if (window.confirm('تحذير: سيتم إجراء إعادة ضبط مصنع شامل وتصفير كامل للسيستم والحسابات والسلة. هل ترغب بالاستمرار؟')) {
                      factoryResetSystem();
                      resetAllAccountsAndSessions();
                      addToast({
                        type: 'success',
                        title: 'تمت إعادة ضبط المصنع وتصفير السيستم بالكامل 🇱🇾',
                        description: 'أعيدت المنصة لحالتها الأولية النظيفة المعتمدة.',
                      });
                      setTimeout(() => {
                        window.location.reload();
                      }, 1000);
                    }
                  }}
                  className="w-full font-bold text-xs shadow-lg shadow-rose-900/20"
                >
                  إعادة ضبط المصنع الشامل
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Bank Account Modal */}
      <Modal
        isOpen={isBankModalOpen}
        onClose={() => setIsBankModalOpen(false)}
        title={editingBankId ? 'تعديل الحساب المصرفي الليبي' : 'إضافة حساب مصرفي ليبي جديد'}
      >
        <form onSubmit={handleSaveBank} className="space-y-4 text-right">
          <Input
            label="اسم المصرف"
            value={bankForm.bankName}
            onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
            placeholder="مثال: مصرف الجمهورية أو مصرف التجارة والتنمية"
            required
          />
          <Input
            label="اسم الفرع"
            value={bankForm.branchName}
            onChange={(e) => setBankForm({ ...bankForm, branchName: e.target.value })}
            placeholder="فرع برج طرابلس"
            required
          />
          <Input
            label="اسم صاحب الحساب (المستفيد)"
            value={bankForm.accountName}
            onChange={(e) => setBankForm({ ...bankForm, accountName: e.target.value })}
            required
          />
          <Input
            label="رقم الحساب المصرفي"
            value={bankForm.accountNumber}
            onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
            required
          />
          <Input
            label="رقم الآيبان (IBAN الدولي)"
            value={bankForm.iban}
            onChange={(e) => setBankForm({ ...bankForm, iban: e.target.value })}
            placeholder="LY8901020049281010000000"
            required
          />
          <Input
            label="رمز السويفت (SWIFT Code)"
            value={bankForm.swiftCode || ''}
            onChange={(e) => setBankForm({ ...bankForm, swiftCode: e.target.value })}
          />

          <div className="flex items-center justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setIsBankModalOpen(false)}>إلغاء</Button>
            <Button type="submit" variant="medical">حفظ الحساب</Button>
          </div>
        </form>
      </Modal>

      {/* City Modal */}
      <Modal
        isOpen={isCityModalOpen}
        onClose={() => setIsCityModalOpen(false)}
        title="إضافة مدينة ليبية لشبكة التوصيل"
      >
        <form onSubmit={handleSaveCity} className="space-y-4 text-right">
          <Input
            label="اسم المدينة بالعربية"
            value={cityForm.nameAr}
            onChange={(e) => setCityForm({ ...cityForm, nameAr: e.target.value })}
            placeholder="مثال: سبها"
            required
          />
          <Input
            label="اسم المدينة بالإنجليزية"
            value={cityForm.nameEn}
            onChange={(e) => setCityForm({ ...cityForm, nameEn: e.target.value })}
            placeholder="Sabha"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="تكلفة الشحن (د.ل)"
              type="number"
              value={cityForm.shippingFee}
              onChange={(e) => setCityForm({ ...cityForm, shippingFee: Number(e.target.value) })}
              required
            />
            <Input
              label="حد الشحن المجاني (د.ل)"
              type="number"
              value={cityForm.freeShippingThreshold}
              onChange={(e) => setCityForm({ ...cityForm, freeShippingThreshold: Number(e.target.value) })}
              required
            />
          </div>
          <Input
            label="المدة المقدرة للتوصيل"
            value={cityForm.estimatedDays}
            onChange={(e) => setCityForm({ ...cityForm, estimatedDays: e.target.value })}
            placeholder="24 - 48 ساعة"
            required
          />

          <div className="flex items-center justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setIsCityModalOpen(false)}>إلغاء</Button>
            <Button type="submit" variant="medical">إضافة المدينة</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
