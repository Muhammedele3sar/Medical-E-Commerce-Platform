import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Check, 
  MapPin, 
  CreditCard, 
  Building2, 
  ShieldCheck, 
  ArrowLeft, 
  CheckCircle2,
  FileText,
  Sparkles,
  Coins,
  Truck,
  HelpCircle,
  Tag,
  AlertCircle,
  Upload,
  Phone,
  Landmark,
  FileCheck,
  Globe,
  Wallet,
  Lock
} from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { useAdminStore } from '../store/adminStore';
import { formatPrice } from '../utils/currency';
import { PaymentMethod, Order } from '../types/order';

const checkoutSchema = z.object({
  recipientName: z.string().min(3, 'اسم المستلم مطلوب (3 أحرف على الأقل)'),
  phone: z.string().min(6, 'رقم التواصل مطلوب'),
  country: z.string().min(2, 'الدولة مطلوبة'),
  city: z.string().min(2, 'المدينة مطلوبة'),
  area: z.string().min(2, 'المنطقة أو الحي أو الرمز البريدي مطلوب'),
  street: z.string().min(2, 'اسم الشارع مطلوب'),
  building: z.string().min(1, 'رقم المبنى أو المعلم القريب مطلوب'),
  notes: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, organization } = useAuthStore();
  const { items, getSubtotal, getDiscount, clearCart } = useCartStore();
  const { addToast } = useUIStore();
  const { settings, currency, addOrder } = useAdminStore();

  // Selected Country
  const [selectedCountryId, setSelectedCountryId] = useState<string>(
    settings.countries?.[0]?.id || 'c-ly'
  );
  const selectedCountryObj = (settings.countries || []).find((c) => c.id === selectedCountryId) || settings.countries?.[0];
  const isDomestic = selectedCountryObj?.isDomestic || selectedCountryObj?.code === 'LY';

  // Selected City (for domestic Libya)
  const [selectedCityId, setSelectedCityId] = useState<string>(settings.cities?.[0]?.id || 'city-tripoli');
  const selectedCityObj = settings.cities?.find((c) => c.id === selectedCityId) || settings.cities?.[0];

  // Default Payment Method based on region & B2B status
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    organization ? 'org_credit' : isDomestic ? 'sadad' : 'credit_card'
  );

  const subtotal = getSubtotal();
  const discount = getDiscount();
  
  // Calculate dynamic shipping based on selected Country/City & free shipping threshold
  const applicableShippingFee = isDomestic 
    ? (selectedCityObj ? (subtotal >= selectedCityObj.freeShippingThreshold ? 0 : selectedCityObj.shippingFee) : 20)
    : (selectedCountryObj ? (subtotal >= selectedCountryObj.freeShippingThreshold ? 0 : selectedCountryObj.shippingFee) : 150);

  const isFreeShipping = applicableShippingFee === 0;

  // Tax calculation
  const tax = settings.enableTax ? (subtotal * settings.taxRate) / 100 : 0;
  const grandTotal = Math.max(0, subtotal - discount + applicableShippingFee + tax);

  // Credit Card / Global Payment Details State
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardHolder, setCardHolder] = useState(user?.name || '');

  // Libyan Payment Details State
  const [sadadPhone, setSadadPhone] = useState(user?.phone || '+218 91 0000000');
  const [sadadOtp, setSadadOtp] = useState('');
  const [mobicashPhone, setMobicashPhone] = useState(user?.phone || '+218 92 0000000');
  const [selectedBankId, setSelectedBankId] = useState(settings.bankAccounts?.[0]?.id || 'bank-1');
  const [bankSenderName, setBankSenderName] = useState(user?.name || '');
  const [bankDepositRef, setBankDepositRef] = useState('');

  // Prescription file upload state
  const [prescriptionFileName, setPrescriptionFileName] = useState<string | null>(null);

  // Confirmation Order State
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      recipientName: user?.name || 'د. عثمان مصطفى الزوي',
      phone: user?.phone || (selectedCountryObj ? `${selectedCountryObj.phoneCode} ` : '+218 '),
      country: selectedCountryObj?.nameAr || 'ليبيا',
      city: isDomestic ? (selectedCityObj?.nameAr || 'طرابلس') : 'القاهرة',
      area: 'حي الأندلس',
      street: 'شارع مجمع القادسية',
      building: 'مبنى الشفاء الطبي',
      notes: '',
    },
  });

  const onCountrySelectChange = (countryId: string) => {
    setSelectedCountryId(countryId);
    const country = (settings.countries || []).find((c) => c.id === countryId);
    if (country) {
      setValue('country', country.nameAr);
      setValue('phone', `${country.phoneCode} `);
      if (country.isDomestic || country.code === 'LY') {
        setValue('city', selectedCityObj?.nameAr || 'طرابلس');
        setPaymentMethod('sadad');
      } else {
        setValue('city', country.nameAr === 'جمهورية مصر العربية' ? 'القاهرة' : country.nameAr === 'تونس' ? 'تونس العاصمة' : 'دبي');
        setPaymentMethod('credit_card');
      }
    }
  };

  const onCitySelectChange = (cityId: string) => {
    setSelectedCityId(cityId);
    const city = settings.cities?.find((c) => c.id === cityId);
    if (city) {
      setValue('city', city.nameAr);
    }
  };

  const onSubmit = async (values: CheckoutFormValues) => {
    if (items.length === 0) {
      addToast({ type: 'error', title: 'السلة فارغة', description: 'يرجى إضافة منتجات قبل إتمام الطلب' });
      return;
    }

    const orderNumber = `IQR-${selectedCountryObj?.code || 'GL'}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      userId: user?.id,
      customerName: values.recipientName,
      customerEmail: user?.email || 'customer@iqraa-med.com',
      customerPhone: values.phone,
      organizationId: organization?.id,
      organizationName: organization?.name,
      items: items.map((item) => ({
        id: `oi-${Date.now()}-${Math.random()}`,
        productId: item.product.id,
        productName: item.product.name,
        productSku: item.product.sku,
        productImage: item.product.thumbnail || item.product.images[0],
        quantity: item.quantity,
        unitPrice: item.price,
        totalPrice: item.price * item.quantity,
        batchNumber: item.product.batchNumber,
        expiryDate: item.product.expiryDate,
      })),
      shippingAddress: {
        id: `addr-${Date.now()}`,
        title: 'عنوان التوصيل',
        recipientName: values.recipientName,
        phone: values.phone,
        city: `${values.city} - ${values.country}`,
        area: values.area,
        street: values.street,
        building: values.building,
        isDefault: true,
      },
      shippingMethod: {
        id: `sm-${selectedCountryId}`,
        name: isDomestic 
          ? `الشحن الطبي السريع - ${values.city}` 
          : `الشحن الطبي الدولي (${settings.internationalCourier}) - ${values.country}`,
        description: isDomestic 
          ? (selectedCityObj?.estimatedDays || 'خلال 24 - 48 ساعة')
          : (selectedCountryObj?.estimatedDays || '3 - 5 أيام عمل'),
        price: applicableShippingFee,
        estimatedDays: isDomestic 
          ? (selectedCityObj?.estimatedDays || '24-48 ساعة')
          : (selectedCountryObj?.estimatedDays || '3-5 أيام'),
      },
      paymentMethod,
      paymentStatus: paymentMethod === 'sadad' || paymentMethod === 'mobicash' || paymentMethod === 'credit_card' || paymentMethod === 'paypal' || paymentMethod === 'apple_pay' || paymentMethod === 'org_credit' ? 'paid' : 'pending',
      paymentReference: paymentMethod === 'sadad' ? `SDD-${Math.floor(100000 + Math.random() * 900000)}` : paymentMethod === 'credit_card' ? `AUTH-VISA-${Math.floor(100000 + Math.random() * 900000)}` : bankDepositRef || undefined,
      status: 'pending',
      subtotal,
      discount,
      shippingFee: applicableShippingFee,
      tax,
      total: grandTotal,
      loyaltyPointsEarned: Math.round(grandTotal / 10),
      courierCompany: isDomestic ? settings.defaultCourier : settings.internationalCourier,
      estimatedDelivery: isDomestic ? selectedCityObj?.estimatedDays : selectedCountryObj?.estimatedDays,
      notes: values.notes,
      prescriptionUrl: prescriptionFileName ? `/uploads/prescriptions/${prescriptionFileName}` : undefined,
      prescriptionStatus: prescriptionFileName ? 'pending' : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save directly to central Admin Store
    addOrder(newOrder);
    setCreatedOrder(newOrder);
    clearCart();

    addToast({
      type: 'success',
      title: 'تم اعتماد طلبك الطبي بنجاح 🌍',
      description: `رقم الطلب: #${newOrder.orderNumber} - جاري التجهيز بالمستودع والشحن.`,
    });
  };

  // If order was created, show rich confirmation & invoice link
  if (createdOrder) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 dir-rtl text-right py-8">
        <Card className="p-8 bg-white border-slate-200 text-center space-y-6 shadow-xl rounded-3xl">
          <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold text-xs border border-emerald-200">
              تم تسجيل الطلب وتوليد الفاتورة الضريبية 🇱🇾
            </span>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900">
              شكراً لك، تم استلام طلبك الطبي بنجاح!
            </h1>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              تم إرسال إشعار فوري لمستودع التوزيع الطبي لتجهيز الشحنة وإصدار بوليصة التوصيل لـ ({createdOrder.shippingAddress.city}).
            </p>
          </div>

          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs max-w-lg mx-auto text-right">
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">رقم الطلب الرسمي:</span>
              <span className="font-bold font-mono text-brand-700 text-sm">{createdOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">طريقة الدفع:</span>
              <span className="font-bold text-slate-800">{createdOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">مدينة التوصيل:</span>
              <span className="font-bold text-slate-800">{createdOrder.shippingAddress.city}</span>
            </div>
            <div className="flex justify-between pt-1 text-sm font-bold">
              <span className="text-slate-700">المبلغ الإجمالي النهائي:</span>
              <span className="text-emerald-700 font-mono">{formatPrice(createdOrder.total, 'LYD')}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Link to={`/orders/${createdOrder.id}/invoice`} target="_blank">
              <Button variant="medical" size="lg" className="font-bold text-xs w-full sm:w-auto">
                <FileText className="w-4 h-4 ml-2" />
                عرض وطباعة الفاتورة الضريبية المعتمدة
              </Button>
            </Link>

            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/products')}
              className="text-xs font-bold w-full sm:w-auto"
            >
              العودة للتسوق بالمتجر
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 dir-rtl text-right">
      <Breadcrumb
        items={[
          { label: 'سلة المشتريات', href: '/cart' },
          { label: 'إتمام الطلب والشحن في ليبيا 🇱🇾' },
        ]}
      />

      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900">إتمام الشراء والطلب الطبي العالمي والمحلي 🌍</h1>
          <p className="text-xs text-slate-500 mt-1">
            شحن طبي معتمد لكافة المدن الليبية وجميع دول العالم، مع خيارات الدفع العالمية والمحلية
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 font-bold">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>معاملة طبية مشفرة وآمنة عالمياً 100%</span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form: Delivery & Payment Details (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Global & Local Shipping Destination */}
          <Card className="p-6 bg-white border-slate-200 space-y-5 shadow-xs">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">1. دولة ومدينة وجهة الشحن والتوصيل</h3>
                <p className="text-xs text-slate-500">اختر الدولة والمدينة لتحديد تكلفة ومدة الشحن المباشر</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Country Selector */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">الدولة أو الإقليم *</label>
                <select
                  value={selectedCountryId}
                  onChange={(e) => onCountrySelectChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 font-bold focus:outline-none focus:border-brand-500 cursor-pointer"
                >
                  {(settings.countries || []).map((country) => (
                    <option key={country.id} value={country.id}>
                      {country.flag} {country.nameAr} - ({country.estimatedDays})
                    </option>
                  ))}
                </select>
              </div>

              {/* City: Dropdown if Libya, or Text Input if International */}
              {isDomestic ? (
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">المدينة أو البلدية الليبية *</label>
                  <select
                    value={selectedCityId}
                    onChange={(e) => onCitySelectChange(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 font-bold focus:outline-none focus:border-brand-500 cursor-pointer"
                  >
                    {settings.cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.nameAr} - ({city.shippingFee} د.ل / مجاني فوق {city.freeShippingThreshold} د.ل)
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <Input
                  label="المدينة / الولاية / المقاطعة *"
                  {...register('city')}
                  error={errors.city?.message}
                  placeholder="مثال: القاهرة، تونس، دبي، لندن، فرانكفورت..."
                />
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="المنطقة أو الحي السكني / الرمز البريدي *"
                {...register('area')}
                error={errors.area?.message}
                placeholder="حي الأندلس، المعادي، داون تاون، الرمز البريدي..."
              />
              <Input
                label="رقم هاتف التواصل مع رمز الدولة *"
                {...register('phone')}
                error={errors.phone?.message}
                placeholder="+218 91 XXXXXXX أو +20 10 XXXXXXX"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="اسم الطبيب المستلم أو اسم المؤسسة الطبية *"
                {...register('recipientName')}
                error={errors.recipientName?.message}
                placeholder="د. ..."
              />
              <Input
                label="اسم الشارع الرئيسي *"
                {...register('street')}
                error={errors.street?.message}
                placeholder="اسم الشارع أو المجمع الطبي..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="رقم المبنى / العيادة أو أقرب نقطة دالة *"
                {...register('building')}
                error={errors.building?.message}
                placeholder="برج الأطباء - الطابق 2"
              />
              <Input
                label="تعليمات خاصة بالتوصيل للمندوب (اختياري)"
                {...register('notes')}
                placeholder="تسليم لقسم الاستقبال الطبي..."
              />
            </div>

            {/* Carrier info note */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs flex items-center justify-between text-slate-600">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-brand-600" />
                <span>الناقل المعتمد للوجهة ({selectedCountryObj?.nameAr}): <strong className="text-slate-900">{isDomestic ? settings.defaultCourier : settings.internationalCourier}</strong></span>
              </div>
              <span className="font-bold text-brand-700">{selectedCountryObj?.estimatedDays}</span>
            </div>
          </Card>

          {/* 2. Prescription / Medical License Upload */}
          <Card className="p-6 bg-white border-slate-200 space-y-4 shadow-xs">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                <FileCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">2. إرفاق الوصفة الطبية أو ترخيص المزاولة (اختياري)</h3>
                <p className="text-xs text-slate-500">للأجهزة والسلع الخاضعة للرقابة والوصفات الطبية (Rx)</p>
              </div>
            </div>

            <div className="p-4 border-2 border-dashed border-slate-200 rounded-2xl text-center space-y-2 bg-slate-50">
              <Upload className="w-6 h-6 text-slate-400 mx-auto" />
              <p className="text-xs text-slate-600 font-bold">
                {prescriptionFileName ? `الملف المرفق: ${prescriptionFileName}` : 'اضغط لاختيار صورة الوصفة الطبية أو ترخيص العيادة'}
              </p>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setPrescriptionFileName(e.target.files[0].name);
                    addToast({ type: 'info', title: 'تم إرفاق الملف الطبي' });
                  }
                }}
                className="text-xs text-slate-500 file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-brand-50 file:text-brand-700 cursor-pointer"
              />
            </div>
          </Card>

          {/* 3. Universal & Local Payment Methods */}
          <Card className="p-6 bg-white border-slate-200 space-y-5 shadow-xs">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">3. اختيار وسيلة الدفع (عالمية ومحلية)</h3>
                <p className="text-xs text-slate-500">بطاقات دولية، محافظ إلكترونية، تحويلات بنكية، أو دفع عند الاستلام</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* International Visa / Mastercard */}
              {settings.paymentGateways.creditCard && (
                <div
                  onClick={() => setPaymentMethod('credit_card')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                    paymentMethod === 'credit_card'
                      ? 'border-brand-600 bg-brand-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-cyan-300 flex items-center justify-center font-bold text-xs">
                      💳
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <span>بطاقة دولية (Visa / MasterCard)</span>
                        <span className="text-[10px] bg-brand-100 text-brand-700 px-1.5 py-0.2 rounded font-mono">GLOBAL</span>
                      </h4>
                      <p className="text-[11px] text-slate-500">دفع آمن وفوري عبر Stripe / 3D Secure</p>
                    </div>
                  </div>
                  {paymentMethod === 'credit_card' && <CheckCircle2 className="w-5 h-5 text-brand-600" />}
                </div>
              )}

              {/* PayPal */}
              {settings.paymentGateways.paypal && (
                <div
                  onClick={() => setPaymentMethod('paypal')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                    paymentMethod === 'paypal'
                      ? 'border-blue-600 bg-blue-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-900 text-white flex items-center justify-center font-black text-xs font-mono">
                      PP
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">بايبال (PayPal International)</h4>
                      <p className="text-[11px] text-slate-500">دفع سريع عبر حساب PayPal المعتمد</p>
                    </div>
                  </div>
                  {paymentMethod === 'paypal' && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
                </div>
              )}

              {/* Apple Pay */}
              {settings.paymentGateways.applePay && (
                <div
                  onClick={() => setPaymentMethod('apple_pay')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                    paymentMethod === 'apple_pay'
                      ? 'border-slate-900 bg-slate-50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center font-bold text-xs">
                      Pay
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">أبل باي (Apple Pay / GPay)</h4>
                      <p className="text-[11px] text-slate-500">دفع فوري بلمسة واحدة</p>
                    </div>
                  </div>
                  {paymentMethod === 'apple_pay' && <CheckCircle2 className="w-5 h-5 text-slate-900" />}
                </div>
              )}

              {/* International SWIFT Wire Transfer */}
              {settings.paymentGateways.internationalWire && (
                <div
                  onClick={() => setPaymentMethod('intl_wire')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                    paymentMethod === 'intl_wire'
                      ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">تحويل مصرفي دولي (SWIFT / IBAN)</h4>
                      <p className="text-[11px] text-slate-500">حسابات دولية بالدولار واليورو</p>
                    </div>
                  </div>
                  {paymentMethod === 'intl_wire' && <CheckCircle2 className="w-5 h-5 text-indigo-600" />}
                </div>
              )}

              {/* Sadad (Libya) */}
              {settings.paymentGateways.sadad && (
                <div
                  onClick={() => setPaymentMethod('sadad')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                    paymentMethod === 'sadad'
                      ? 'border-red-500 bg-red-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-red-600 text-white font-bold text-xs flex items-center justify-center">سداد</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">سداد (Sadad - المدار 🇱🇾)</h4>
                      <p className="text-[11px] text-slate-500">خصم فوري عبر رمز التحقق</p>
                    </div>
                  </div>
                  {paymentMethod === 'sadad' && <CheckCircle2 className="w-5 h-5 text-red-600" />}
                </div>
              )}

              {/* MobiCash (Libya) */}
              {settings.paymentGateways.mobicash && (
                <div
                  onClick={() => setPaymentMethod('mobicash')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                    paymentMethod === 'mobicash'
                      ? 'border-blue-500 bg-blue-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center">موبي</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">موبي كاش (مصرف الوحدة 🇱🇾)</h4>
                      <p className="text-[11px] text-slate-500">دفع عبر الحساب المصرفي</p>
                    </div>
                  </div>
                  {paymentMethod === 'mobicash' && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
                </div>
              )}

              {/* Tadawul / Edfa3ly */}
              {settings.paymentGateways.tadawul && (
                <div
                  onClick={() => setPaymentMethod('tadawul')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                    paymentMethod === 'tadawul'
                      ? 'border-emerald-500 bg-emerald-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center">تداول</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">تداول للخدمات المالية 🇱🇾</h4>
                      <p className="text-[11px] text-slate-500">بطاقة تداول الإلكترونية</p>
                    </div>
                  </div>
                  {paymentMethod === 'tadawul' && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                </div>
              )}

              {/* Cash On Delivery */}
              {settings.paymentGateways.cod && isDomestic && (
                <div
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                    paymentMethod === 'cod'
                      ? 'border-brand-600 bg-brand-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-slate-800 text-white font-bold text-xs flex items-center justify-center">كاش</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">الدفع نقداً عند الاستلام (COD)</h4>
                      <p className="text-[11px] text-slate-500">سداد لمندوب الشحن عند المعاينة</p>
                    </div>
                  </div>
                  {paymentMethod === 'cod' && <CheckCircle2 className="w-5 h-5 text-brand-600" />}
                </div>
              )}

              {/* Direct Bank Wire */}
              {settings.paymentGateways.bankTransfer && (
                <div
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between sm:col-span-2 ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-cyan-600 bg-cyan-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-600 text-white font-bold flex items-center justify-center">
                      <Landmark className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">التحويل المصرفي المحلي المباشر</h4>
                      <p className="text-[11px] text-slate-500">إيداع بنكي مباشر مع رفع إشعار السداد</p>
                    </div>
                  </div>
                  {paymentMethod === 'bank_transfer' && <CheckCircle2 className="w-5 h-5 text-cyan-600" />}
                </div>
              )}

              {/* B2B Credit Term */}
              {organization && settings.paymentGateways.orgCredit && (
                <div
                  onClick={() => setPaymentMethod('org_credit')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between sm:col-span-2 ${
                    paymentMethod === 'org_credit'
                      ? 'border-teal-600 bg-teal-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-600 text-white font-bold flex items-center justify-center">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">ائتمان المؤسسات والمصحات الطبية (30/60 يوماً)</h4>
                      <p className="text-[11px] text-slate-500">الرصيد المتاح: {formatPrice(organization.creditLimit - organization.usedCredit, currency)}</p>
                    </div>
                  </div>
                  {paymentMethod === 'org_credit' && <CheckCircle2 className="w-5 h-5 text-teal-600" />}
                </div>
              )}
            </div>

            {/* Credit Card / Visa Form */}
            {paymentMethod === 'credit_card' && (
              <div className="p-5 bg-gradient-to-r from-slate-900 to-brand-950 text-white rounded-2xl space-y-4 text-xs border border-slate-800">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-cyan-400" />
                    <span className="font-bold text-white">بوابة الدفع الآمن الدولية (Visa / MasterCard / AMEX)</span>
                  </div>
                  <span className="font-mono text-[10px] text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800">256-BIT ENCRYPTION</span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] text-slate-300 block mb-1">رقم البطاقة الائتمانية (16 رقم)</label>
                    <input
                      type="text"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4111 2222 3333 4444"
                      className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-sm tracking-wider focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="text-[11px] text-slate-300 block mb-1">اسم حامل البطاقة كما يظهر عليها</label>
                      <input
                        type="text"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="DR. MOHAMED ALI"
                        className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs uppercase focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">تاريخ الانتهاء</label>
                      <input
                        type="text"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs text-center focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PayPal */}
            {paymentMethod === 'paypal' && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl space-y-3 text-xs text-center">
                <p className="font-bold text-blue-900">سيتم نقلك لصفحة PayPal المعتمدة لإتمام الدفع الفوري بأمان تام.</p>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0070BA] text-white font-bold shadow-md cursor-pointer hover:bg-[#005ea6]">
                  <span>متابعة الدفع عبر PayPal</span>
                  <span className="font-mono text-xs font-black">PayPal Checkout</span>
                </div>
              </div>
            )}

            {/* International Wire Transfer Bank Accounts */}
            {paymentMethod === 'intl_wire' && (
              <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl space-y-4 text-xs">
                <h5 className="font-bold text-indigo-950">بيانات الحساب المصرفي الدولي (SWIFT / IBAN):</h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {settings.bankAccounts.filter(b => b.swiftCode).map((b) => (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBankId(b.id)}
                      className={`p-3 rounded-xl border cursor-pointer ${
                        selectedBankId === b.id ? 'border-indigo-600 bg-white shadow-xs' : 'border-indigo-200 bg-white/70'
                      }`}
                    >
                      <p className="font-bold text-indigo-900">{b.bankName}</p>
                      <p className="text-[11px] text-slate-500">{b.branchName}</p>
                      <p className="font-mono text-[11px] font-bold text-slate-800 mt-1">SWIFT: {b.swiftCode}</p>
                      <p className="font-mono text-[10px] text-slate-500 break-all">IBAN: {b.iban}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold text-[10px]">{b.currency}</span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <Input
                    label="اسم صاحب الحساب المحول منه *"
                    value={bankSenderName}
                    onChange={(e) => setBankSenderName(e.target.value)}
                  />
                  <Input
                    label="رقم مرجع السويفت / الحوالة الدولية (SWIFT Ref) *"
                    value={bankDepositRef}
                    onChange={(e) => setBankDepositRef(e.target.value)}
                    placeholder="مثال: SWIFT-TXN-99824"
                  />
                </div>
              </div>
            )}

            {/* Libyan Sadad */}
            {paymentMethod === 'sadad' && (
              <div className="p-4 bg-red-50/70 border border-red-200 rounded-2xl space-y-3 text-xs">
                <h5 className="font-bold text-red-900">بيانات الدفع عبر محفظة سداد (Sadad):</h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="رقم هاتف سداد (المدار) *"
                    value={sadadPhone}
                    onChange={(e) => setSadadPhone(e.target.value)}
                    placeholder="+218 91 XXXXXXX"
                  />
                  <Input
                    label="رمز التحقق OTP (يصل برسالة SMS)"
                    value={sadadOtp}
                    onChange={(e) => setSadadOtp(e.target.value)}
                    placeholder="123456"
                  />
                </div>
              </div>
            )}

            {/* Local Bank Transfer */}
            {paymentMethod === 'bank_transfer' && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4 text-xs">
                <h5 className="font-bold text-slate-900">اختر الحساب المصرفي للإيداع:</h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {settings.bankAccounts.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBankId(b.id)}
                      className={`p-3 rounded-xl border cursor-pointer ${
                        selectedBankId === b.id ? 'border-brand-600 bg-white shadow-xs' : 'border-slate-200 bg-white/60'
                      }`}
                    >
                      <p className="font-bold text-brand-700">{b.bankName}</p>
                      <p className="text-[11px] text-slate-500">{b.branchName}</p>
                      <p className="font-mono text-[11px] font-bold text-slate-800 mt-1">حساب: {b.accountNumber}</p>
                      <p className="font-mono text-[10px] text-slate-400">IBAN: {b.iban}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <Input
                    label="اسم المودع كما بالوصل البنكي *"
                    value={bankSenderName}
                    onChange={(e) => setBankSenderName(e.target.value)}
                  />
                  <Input
                    label="رقم الإشعار / الحوالة *"
                    value={bankDepositRef}
                    onChange={(e) => setBankDepositRef(e.target.value)}
                    placeholder="مثال: REF-994821"
                  />
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Right Summary Card (4 cols) */}
        <div className="lg:col-span-4 space-y-4 sticky top-24">
          <Card className="p-6 bg-white border-slate-200 space-y-5 shadow-lg rounded-3xl">
            <h3 className="text-base font-black text-slate-900 border-b border-slate-100 pb-3">
              ملخص الطلب الطبي والفاتورة
            </h3>

            {/* Items Mini List */}
            <div className="space-y-3 max-h-52 overflow-y-auto pr-1 divide-y divide-slate-100">
              {items.map((item) => (
                <div key={item.id} className="pt-2 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <img
                      src={item.product.thumbnail || item.product.images[0]}
                      alt={item.product.name}
                      className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div>
                      <p className="font-bold text-slate-800 line-clamp-1">{item.product.name}</p>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {item.quantity} × {formatPrice(item.price, currency, { usdRate: settings.usdExchangeRate, eurRate: settings.eurExchangeRate })}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-brand-700">
                    {formatPrice(item.price * item.quantity, currency, { usdRate: settings.usdExchangeRate, eurRate: settings.eurExchangeRate })}
                  </span>
                </div>
              ))}
            </div>

            {/* Financial Calculations */}
            <div className="space-y-2 pt-3 border-t border-slate-100 text-xs font-mono">
              <div className="flex justify-between text-slate-600">
                <span>المجموع الفرعي:</span>
                <span>{formatPrice(subtotal, currency, { usdRate: settings.usdExchangeRate, eurRate: settings.eurExchangeRate })}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-rose-600 font-bold">
                  <span>الخصم المطبق:</span>
                  <span>- {formatPrice(discount, currency, { usdRate: settings.usdExchangeRate, eurRate: settings.eurExchangeRate })}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-600">
                <span>الشحن لـ ({isDomestic ? selectedCityObj?.nameAr : selectedCountryObj?.nameAr}):</span>
                <span>{applicableShippingFee === 0 ? <span className="text-emerald-600 font-bold">مجاني</span> : formatPrice(applicableShippingFee, currency, { usdRate: settings.usdExchangeRate, eurRate: settings.eurExchangeRate })}</span>
              </div>

              {settings.enableTax && (
                <div className="flex justify-between text-slate-600">
                  <span>الضريبة والدمغة ({settings.taxRate}%):</span>
                  <span>{formatPrice(tax, currency, { usdRate: settings.usdExchangeRate, eurRate: settings.eurExchangeRate })}</span>
                </div>
              )}

              <div className="flex justify-between text-base font-black text-slate-900 pt-3 border-t border-slate-200">
                <span>الإجمالي الكلي:</span>
                <span className="text-brand-700">{formatPrice(grandTotal, currency, { usdRate: settings.usdExchangeRate, eurRate: settings.eurExchangeRate })}</span>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="medical"
              size="lg"
              disabled={isSubmitting || items.length === 0}
              className="w-full font-black text-sm shadow-lg shadow-brand-600/25 cursor-pointer"
            >
              تأكيد واعتماد الطلب ({formatPrice(grandTotal, currency, { usdRate: settings.usdExchangeRate, eurRate: settings.eurExchangeRate })})
            </Button>

            <div className="text-center text-[11px] text-slate-400 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>توليد تلقائي للفاتورة الضريبية الرسمية المعتمدة</span>
            </div>
          </Card>
        </div>
      </form>
    </div>
  );
};
