import React, { useState } from 'react';
import { 
  LayoutTemplate, 
  Image as ImageIcon, 
  Plus, 
  Edit, 
  Trash2, 
  Save, 
  Eye, 
  Megaphone, 
  ShieldCheck, 
  Sparkles, 
  Layers, 
  Link as LinkIcon,
  CheckCircle2
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Switch } from '../../../components/ui/Switch';
import { toast } from '../../../components/ui/Toast';
import { ImageUploadInput } from '../../../components/ui/ImageUploadInput';

interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  buttonText: string;
  buttonLink: string;
  badge: string;
  isActive: boolean;
}

interface TrustBadgeItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  buttonText: string;
  isActive: boolean;
}

export const AdminStorefrontPage: React.FC = () => {
  // Announcement Banner
  const [announcement, setAnnouncement] = useState({
    enabled: true,
    text: '🚚 شحن طبي مبرد ومجاني للطلبات الطبية فوق 500 ريال لكافة مدن المملكة!',
    link: '/products',
    variant: 'brand' as 'brand' | 'warning' | 'info' | 'success',
  });

  // Hero Slides
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([
    {
      id: 'slide-1',
      title: 'أكبر منصة للتجهيزات والمستلزمات الطبية المعتمدة',
      subtitle: 'نوفر للمستشفيات، العيادات، والأطباء أفضل الأجهزة والمستهلكات الطبية المعتمدة من هيئة الغذاء والدواء SFDA',
      image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80',
      buttonText: 'استكشف الكتالوج الطبي',
      buttonLink: '/products',
      badge: 'توريد معتمد 100%',
      isActive: true,
    },
    {
      id: 'slide-2',
      title: 'حلول التوريد المؤسسي للمستشفيات والمجمعات الطبية B2B',
      subtitle: 'تسهيلات ائتمانية مرنة، عروض أسعار فورية، وربط إلكتروني متكامل للتجهيز الطبي الشامل',
      image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1200&q=80',
      buttonText: 'بوابة التوريد للمستشفيات',
      buttonLink: '/b2b',
      badge: 'خدمات المستشفيات B2B',
      isActive: true,
    },
  ]);

  // Promotional Banner
  const [promoBanner, setPromoBanner] = useState<PromoBanner>({
    id: 'promo-1',
    title: 'عروض الأجهزة التشخيصية وغرف العمليات',
    subtitle: 'خصومات حصرية تصل إلى 25% على أجهزة الموجات فوق الصوتية والمراقبة الحيوية',
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
    link: '/products',
    buttonText: 'تسوق العروض الطبية',
    isActive: true,
  });

  // Trust Badges
  const [trustBadges, setTrustBadges] = useState<TrustBadgeItem[]>([
    {
      id: 'tb-1',
      iconName: 'ShieldCheck',
      title: 'معتمد من SFDA',
      description: 'جميع المنتجات مرخصة ومطابقة للمواصفات القياسية الطبية',
    },
    {
      id: 'tb-2',
      iconName: 'Truck',
      title: 'شحن طبي مبرد ومعقم',
      description: 'توصيل مبرد وفق درجات الحرارة المعتمدة للأدوية والمستلزمات',
    },
    {
      id: 'tb-3',
      iconName: 'CreditCard',
      title: 'دفع إلكتروني وائتمان B2B',
      description: 'خيارات دفع مرنة للمستشفيات، العيادات، والأفراد',
    },
    {
      id: 'tb-4',
      iconName: 'Headphones',
      title: 'دعم فني واستشاري طبي',
      description: 'فريق هندسة طبية متخصص لمساعدتك على مدار الساعة',
    },
  ]);

  // Modal State for Hero Slide
  const [isSlideModalOpen, setIsSlideModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [slideForm, setSlideForm] = useState({
    title: '',
    subtitle: '',
    image: '',
    buttonText: 'استكشف الآن',
    buttonLink: '/products',
    badge: 'عرض حصري',
    isActive: true,
  });

  // Save All CMS changes
  const handleSaveStorefront = () => {
    toast({
      title: 'تم حفظ وتحديث واجهة المتجر بنجاح',
      message: 'تم تطبيق التغييرات مباشرة على الصفحة الرئيسية للمتجر',
      type: 'success',
    });
  };

  // Toggle slide
  const handleToggleSlide = (id: string) => {
    setHeroSlides(prev => prev.map(s => s.id === id ? { ...s, isActive: !s.isActive } : s));
  };

  // Save Slide
  const handleSaveSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideForm.title || !slideForm.image) {
      toast({ title: 'خطأ', message: 'يرجى إدخال العنوان ورابط الصورة', type: 'error' });
      return;
    }

    if (editingSlide) {
      setHeroSlides(prev => prev.map(s => s.id === editingSlide.id ? { ...s, ...slideForm } : s));
      toast({ title: 'تم التحديث', message: 'تم تحديث شريحة العرض بنجاح', type: 'success' });
    } else {
      const newSlide: HeroSlide = {
        id: `slide-${Date.now()}`,
        ...slideForm,
      };
      setHeroSlides([...heroSlides, newSlide]);
      toast({ title: 'تمت الإضافة', message: 'تمت إضافة شريحة العرض الجديدة', type: 'success' });
    }

    setIsSlideModalOpen(false);
    setEditingSlide(null);
  };

  // Delete slide
  const handleDeleteSlide = (id: string) => {
    if (heroSlides.length <= 1) {
      toast({ title: 'تنبيه', message: 'يجب الإبقاء على شريحة واحدة على الأقل', type: 'warning' });
      return;
    }
    setHeroSlides(prev => prev.filter(s => s.id !== id));
    toast({ title: 'تم الحذف', message: 'تم حذف شريحة العرض', type: 'success' });
  };

  return (
    <div className="space-y-6 dir-rtl text-right font-cairo">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5 text-purple-400" />
            إدارة واجهة المتجر الرئيسية (Storefront CMS)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            التحكم الكامل في البانرات الإعلانية، الشرائح الترويجية، شريط الإعلانات، وميزات المتجر
          </p>
        </div>

        <Button 
          variant="primary" 
          size="sm" 
          leftIcon={<Save className="w-4 h-4" />}
          onClick={handleSaveStorefront}
        >
          حفظ ونشر التغييرات
        </Button>
      </div>

      {/* 1. Announcement Bar Manager */}
      <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Megaphone className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold text-white">شريط الإعلانات والتنبيهات العلوي (Announcement Bar)</h3>
          </div>
          <Switch
            checked={announcement.enabled}
            onChange={(val) => setAnnouncement({ ...announcement, enabled: val })}
            aria-label="تفعيل شريط الإعلانات"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="md:col-span-2">
            <label className="block text-slate-300 mb-1 font-bold">نص الإعلان الترويجي</label>
            <input
              type="text"
              value={announcement.text}
              onChange={(e) => setAnnouncement({ ...announcement, text: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">رابط التوجيه (Link)</label>
            <input
              type="text"
              value={announcement.link}
              onChange={(e) => setAnnouncement({ ...announcement, link: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:border-brand-500"
            />
          </div>
        </div>

        {announcement.enabled && (
          <div className="p-2.5 bg-gradient-to-r from-brand-600 to-medical-600 rounded-xl text-white text-xs font-bold text-center flex items-center justify-center gap-2">
            <span>معاينة حية:</span>
            <span>{announcement.text}</span>
          </div>
        )}
      </Card>

      {/* 2. Hero Slider Management */}
      <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">شرائح البانر الرئيسي (Hero Slider)</h3>
          </div>
          <Button 
            variant="secondary" 
            size="xs" 
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => {
              setEditingSlide(null);
              setSlideForm({
                title: '',
                subtitle: '',
                image: '',
                buttonText: 'استكشف الآن',
                buttonLink: '/products',
                badge: 'عرض جديد',
                isActive: true,
              });
              setIsSlideModalOpen(true);
            }}
          >
            إضافة شريحة جديدة
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {heroSlides.map((slide, idx) => (
            <div key={slide.id} className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3 relative overflow-hidden group">
              <div className="relative h-36 rounded-xl overflow-hidden">
                <img src={slide.image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-3 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] bg-brand-500 text-white px-2 py-0.5 rounded-md font-bold">
                      {slide.badge}
                    </span>
                    <Switch
                      checked={slide.isActive}
                      onChange={() => handleToggleSlide(slide.id)}
                      aria-label="تفعيل الشريحة"
                    />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white line-clamp-1">{slide.title}</h4>
                    <p className="text-[10px] text-slate-300 line-clamp-1">{slide.subtitle}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-400 font-mono text-[11px]">الزر: {slide.buttonText} → {slide.buttonLink}</span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="secondary"
                    size="xs"
                    leftIcon={<Edit className="w-3 h-3" />}
                    onClick={() => {
                      setEditingSlide(slide);
                      setSlideForm({
                        title: slide.title,
                        subtitle: slide.subtitle,
                        image: slide.image,
                        buttonText: slide.buttonText,
                        buttonLink: slide.buttonLink,
                        badge: slide.badge,
                        isActive: slide.isActive,
                      });
                      setIsSlideModalOpen(true);
                    }}
                  >
                    تعديل
                  </Button>
                  <Button
                    variant="danger"
                    size="xs"
                    leftIcon={<Trash2 className="w-3 h-3" />}
                    onClick={() => handleDeleteSlide(slide.id)}
                  >
                    حذف
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 3. Promotional Section Management */}
      <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">البانر الترويجي والعروض الخاصة (Promotional Section)</h3>
          </div>
          <Switch
            checked={promoBanner.isActive}
            onChange={(val) => setPromoBanner({ ...promoBanner, isActive: val })}
            aria-label="تفعيل البانر الترويجي"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-slate-300 mb-1 font-bold">عنوان العرض الترويجي</label>
            <input
              type="text"
              value={promoBanner.title}
              onChange={(e) => setPromoBanner({ ...promoBanner, title: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">الوصف الفرعي</label>
            <input
              type="text"
              value={promoBanner.subtitle}
              onChange={(e) => setPromoBanner({ ...promoBanner, subtitle: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
            />
          </div>

          <div>
            <ImageUploadInput
              label="صورة البانر الترويجي"
              value={promoBanner.image}
              onChange={(url) => setPromoBanner({ ...promoBanner, image: url })}
              aspectRatio="video"
            />
          </div>
        </div>
      </Card>

      {/* 4. Trust Badges Config */}
      <Card className="p-6 bg-slate-900/90 border-slate-800 text-white space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <ShieldCheck className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm font-bold text-white">مؤشرات الثقة والمزايا الطبية (Trust Indicators)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trustBadges.map((badge, idx) => (
            <div key={badge.id} className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2 text-xs">
              <div>
                <label className="block text-slate-400 text-[11px] mb-1 font-bold">عنوان الميزة #{idx + 1}</label>
                <input
                  type="text"
                  value={badge.title}
                  onChange={(e) => {
                    const updated = [...trustBadges];
                    updated[idx].title = e.target.value;
                    setTrustBadges(updated);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-[11px] mb-1 font-bold">الشرح</label>
                <input
                  type="text"
                  value={badge.description}
                  onChange={(e) => {
                    const updated = [...trustBadges];
                    updated[idx].description = e.target.value;
                    setTrustBadges(updated);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Add / Edit Slide Modal */}
      <Modal
        isOpen={isSlideModalOpen}
        onClose={() => setIsSlideModalOpen(false)}
        title={editingSlide ? 'تعديل شريحة البانر' : 'إضافة شريحة عرض جديدة'}
        size="md"
      >
        <form onSubmit={handleSaveSlide} className="space-y-4 dir-rtl text-right text-xs">
          <div>
            <label className="block text-slate-300 mb-1 font-bold">العنوان الرئيسي للشريحة *</label>
            <input
              type="text"
              required
              value={slideForm.title}
              onChange={(e) => setSlideForm({ ...slideForm, title: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
              placeholder="مثال: أحدث أجهزة السونار والتشخيص"
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">الوصف والتفاصيل</label>
            <textarea
              value={slideForm.subtitle}
              onChange={(e) => setSlideForm({ ...slideForm, subtitle: e.target.value })}
              rows={2}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
              placeholder="نص فرعي يشرح الميزة أو التخفيض..."
            />
          </div>

          <ImageUploadInput
            label="صورة خلفية الشريحة (رفع مباشر)"
            value={slideForm.image}
            onChange={(url) => setSlideForm({ ...slideForm, image: url })}
            aspectRatio="banner"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1 font-bold">نص زر التوجيه (CTA Text)</label>
              <input
                type="text"
                value={slideForm.buttonText}
                onChange={(e) => setSlideForm({ ...slideForm, buttonText: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1 font-bold">رابط التوجيه (Link)</label>
              <input
                type="text"
                value={slideForm.buttonLink}
                onChange={(e) => setSlideForm({ ...slideForm, buttonLink: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">شارة الشريحة (Badge Text)</label>
            <input
              type="text"
              value={slideForm.badge}
              onChange={(e) => setSlideForm({ ...slideForm, badge: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
              placeholder="مثال: خصم 20%، توريد معتمد..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsSlideModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary" size="sm">
              حفظ الشريحة
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
