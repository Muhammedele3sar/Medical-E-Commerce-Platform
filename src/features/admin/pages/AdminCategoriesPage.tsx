import React, { useState } from 'react';
import { FolderTree, Plus, Edit2, Trash2, Layers, Search, CheckCircle2 } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Textarea } from '../../../components/ui/Textarea';
import { Modal } from '../../../components/ui/Modal';
import { ImageUploadInput } from '../../../components/ui/ImageUploadInput';
import { useAdminStore } from '../../../store/adminStore';
import { useUIStore } from '../../../store/uiStore';
import { Category } from '../../../types/product';

export const AdminCategoriesPage: React.FC = () => {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useAdminStore();
  const { addToast } = useUIStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [formName, setFormName] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formIcon, setFormIcon] = useState('Activity');
  const [formImage, setFormImage] = useState('https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80');

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormName('');
    setFormSlug('');
    setFormDesc('');
    setFormIcon('Activity');
    setFormImage('https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: Category) => {
    setEditingCategory(c);
    setFormName(c.name);
    setFormSlug(c.slug);
    setFormDesc(c.description || '');
    setFormIcon(c.icon || 'Activity');
    setFormImage(c.image || 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) return;

    const slug = formSlug || formName.toLowerCase().replace(/\s+/g, '-');

    if (editingCategory) {
      updateCategory(editingCategory.id, {
        name: formName,
        slug,
        description: formDesc,
        icon: formIcon,
        image: formImage,
      });
      addToast({
        type: 'success',
        title: 'تم تحديث التصنيف الطبي بنجاح',
        description: `حُفظت التعديلات على "${formName}"`,
      });
    } else {
      addCategory({
        name: formName,
        slug,
        description: formDesc,
        icon: formIcon,
        image: formImage,
      });
      addToast({
        type: 'success',
        title: 'تمت إضافة التصنيف الطبي الجديد',
        description: `أضيف تصنيف "${formName}" إلى الكتالوج الرئيسي`,
      });
    }

    setIsModalOpen(false);
  };

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 dir-rtl text-right">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
              هيكلة الكتالوج الطبي
            </span>
            <span className="text-xs text-slate-400 font-mono">({categories.length} تصنيف رئيسي)</span>
          </div>
          <h1 className="text-2xl font-black text-white">تصنيفات وأقسام السلع والمعدات الطبية</h1>
          <p className="text-xs text-slate-400 mt-1">
            إضافة وإدارة تصنيفات المنتجات، ربطها بالأقسام الطبية والصور المعبرة
          </p>
        </div>

        <Button onClick={handleOpenCreate} variant="medical" size="md" className="font-bold shadow-lg shadow-cyan-500/25">
          <Plus className="w-4 h-4 ml-1.5" />
          إضافة تصنيف طبي جديد
        </Button>
      </div>

      {/* Search Bar */}
      <Card className="p-4 bg-slate-900/90 border-slate-800 text-white">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="ابحث في التصنيفات الطبية..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pr-10 pl-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </Card>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCategories.map((category) => {
          const productCount = products.filter((p) => p.categoryId === category.id).length;

          return (
            <Card key={category.id} className="p-0 bg-slate-900/90 border-slate-800 text-white overflow-hidden shadow-xl hover:border-cyan-500/40 transition-all">
              <div className="relative h-40 overflow-hidden group">
                <img
                  src={category.image || 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80'}
                  alt={category.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-[11px] font-bold text-cyan-300 border border-slate-700">
                  {productCount} منتج مرتبط
                </span>
              </div>

              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white line-clamp-1">{category.name}</h3>
                  <span className="text-[11px] text-slate-400 font-mono">{category.slug}</span>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed min-h-[36px]">
                  {category.description || 'تصنيف طبي متخصص للأجهزة والمستلزمات الطبية.'}
                </p>

                <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                  <span className="text-[11px] text-slate-500 font-mono">ID: {category.id}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(category)}
                      className="p-2 text-slate-400 hover:text-cyan-300 hover:bg-slate-800 rounded-lg transition-colors"
                      title="تعديل التصنيف"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`هل أنت متأكد من حذف تصنيف "${category.name}"؟`)) {
                          deleteCategory(category.id);
                          addToast({ type: 'info', title: 'تم حذف التصنيف الطبي' });
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Category Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'تعديل التصنيف الطبي' : 'إضافة تصنيف طبي جديد'}
      >
        <form onSubmit={handleSave} className="space-y-4 text-right">
          <Input
            label="اسم التصنيف بالعربية"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            placeholder="مثال: أجهزة التشخيص والمراقبة"
            required
          />

          <Input
            label="الاسم اللاتيني (Slug URL)"
            value={formSlug}
            onChange={(e) => setFormSlug(e.target.value)}
            placeholder="diagnostic-devices"
          />

          <ImageUploadInput
            label="صورة التصنيف الطبي"
            value={formImage}
            onChange={setFormImage}
            aspectRatio="video"
          />

          <Textarea
            label="الوصف والسلع المندرجة تحته"
            value={formDesc}
            onChange={(e) => setFormDesc(e.target.value)}
            rows={3}
            placeholder="وصف المستلزمات الطبية التابعة لهذا التصنيف..."
          />

          <div className="flex items-center justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="medical">
              حفظ التصنيف
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
