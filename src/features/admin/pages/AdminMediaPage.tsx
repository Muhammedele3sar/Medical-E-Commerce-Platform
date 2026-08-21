import React, { useState } from 'react';
import { 
  Image as ImageIcon, 
  UploadCloud, 
  Trash2, 
  Copy, 
  Search, 
  Check, 
  ExternalLink, 
  Plus, 
  Filter,
  FileImage,
  FolderOpen
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { toast } from '../../../components/ui/Toast';

interface MediaItem {
  id: string;
  name: string;
  url: string;
  size: string;
  dimensions: string;
  uploadedAt: string;
  category: 'products' | 'banners' | 'categories' | 'other';
}

export const AdminMediaPage: React.FC = () => {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([
    {
      id: 'med-1',
      name: 'hospital_ultrasound_scanner.jpg',
      url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80',
      size: '245 KB',
      dimensions: '1200 x 800',
      uploadedAt: '2026-08-15',
      category: 'products',
    },
    {
      id: 'med-2',
      name: 'patient_vital_monitor.jpg',
      url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
      size: '198 KB',
      dimensions: '1200 x 800',
      uploadedAt: '2026-08-16',
      category: 'banners',
    },
    {
      id: 'med-3',
      name: 'surgical_sterile_instruments.jpg',
      url: 'https://images.unsplash.com/photo-1583912267670-6575ad47367e?auto=format&fit=crop&w=800&q=80',
      size: '312 KB',
      dimensions: '1200 x 800',
      uploadedAt: '2026-08-17',
      category: 'products',
    },
    {
      id: 'med-4',
      name: 'medical_laboratory_analyzer.jpg',
      url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
      size: '280 KB',
      dimensions: '1200 x 800',
      uploadedAt: '2026-08-18',
      category: 'products',
    },
    {
      id: 'med-5',
      name: 'protective_masks_gloves.jpg',
      url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
      size: '165 KB',
      dimensions: '800 x 800',
      uploadedAt: '2026-08-19',
      category: 'categories',
    },
    {
      id: 'med-6',
      name: 'hospital_icu_ventilator.jpg',
      url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80',
      size: '340 KB',
      dimensions: '1200 x 800',
      uploadedAt: '2026-08-20',
      category: 'products',
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Upload Modal State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadUrl, setUploadUrl] = useState('');
  const [uploadName, setUploadName] = useState('');
  const [uploadCategory, setUploadCategory] = useState<'products' | 'banners' | 'categories' | 'other'>('products');

  // Copy to clipboard
  const handleCopyUrl = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast({ title: 'تم النسخ', message: 'تم نسخ رابط الصورة إلى الحافظة', type: 'success' });
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Delete media
  const handleDeleteMedia = (id: string) => {
    setMediaItems(prev => prev.filter(m => m.id !== id));
    toast({ title: 'تم الحذف', message: 'تم حذف ملف الوسائط', type: 'success' });
  };

  // Add new media item
  const handleAddMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadUrl) {
      toast({ title: 'خطأ', message: 'يرجى إدخال رابط الصورة', type: 'error' });
      return;
    }

    const newItem: MediaItem = {
      id: `med-${Date.now()}`,
      name: uploadName || `media_asset_${Date.now()}.jpg`,
      url: uploadUrl,
      size: '210 KB',
      dimensions: '1200 x 800',
      uploadedAt: new Date().toISOString().split('T')[0],
      category: uploadCategory,
    };

    setMediaItems([newItem, ...mediaItems]);
    setIsUploadModalOpen(false);
    setUploadUrl('');
    setUploadName('');
    toast({ title: 'تمت الإضافة', message: 'تم حفظ الصورة في مكتبة الوسائط', type: 'success' });
  };

  const filteredMedia = mediaItems.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || m.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 dir-rtl text-right font-cairo">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-brand-400" />
            مكتبة الوسائط والصور الطبية (Media Library)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            رفع، تنظيم، ونسخ روابط صور المنتجات، البانرات، والشعارات الطبية
          </p>
        </div>

        <Button 
          variant="primary" 
          size="sm" 
          leftIcon={<UploadCloud className="w-4 h-4" />}
          onClick={() => setIsUploadModalOpen(true)}
        >
          رفع ملف صورة جديد
        </Button>
      </div>

      {/* Filter and Search */}
      <Card className="p-4 bg-slate-900/90 border-slate-800 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="بحث في أسماء الصور والملفات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-10 pl-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-brand-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-hidden"
          >
            <option value="all">جميع التصنيفات</option>
            <option value="products">صور المنتجات</option>
            <option value="banners">البانرات الإعلانية</option>
            <option value="categories">أيقونات التصنيفات</option>
            <option value="other">أخرى</option>
          </select>
        </div>
      </Card>

      {/* Media Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredMedia.map((item) => (
          <Card key={item.id} className="p-3 bg-slate-900/90 border-slate-800 text-white space-y-2 group overflow-hidden">
            <div className="relative h-40 rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center">
              <img 
                src={item.url} 
                alt={item.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" 
              />
              <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                <button
                  onClick={() => handleCopyUrl(item.id, item.url)}
                  className="p-2 bg-slate-800/90 hover:bg-brand-600 rounded-lg text-white transition-colors"
                  title="نسخ الرابط"
                >
                  {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 bg-slate-800/90 hover:bg-brand-600 rounded-lg text-white transition-colors"
                  title="عرض الحجم الكامل"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  onClick={() => handleDeleteMedia(item.id)}
                  className="p-2 bg-slate-800/90 hover:bg-rose-600 rounded-lg text-white transition-colors"
                  title="حذف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-white truncate" title={item.name}>{item.name}</p>
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-1">
                <span>{item.size}</span>
                <span>{item.dimensions}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Upload Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="رفع أو إضافة رابط صورة طبية جديدة"
        size="md"
      >
        <form onSubmit={handleAddMedia} className="space-y-4 dir-rtl text-right text-xs">
          <div>
            <label className="block text-slate-300 mb-1 font-bold">اسم الصورة والملف *</label>
            <input
              type="text"
              required
              value={uploadName}
              onChange={(e) => setUploadName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:border-brand-500"
              placeholder="مثال: diagnostic_scanner_4k.jpg"
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">رابط الصورة المباشر (Direct Image URL) *</label>
            <input
              type="url"
              required
              value={uploadUrl}
              onChange={(e) => setUploadUrl(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:border-brand-500"
              placeholder="https://..."
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">التصنيف</label>
            <select
              value={uploadCategory}
              onChange={(e: any) => setUploadCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
            >
              <option value="products">صور المنتجات</option>
              <option value="banners">البانرات الإعلانية</option>
              <option value="categories">أيقونات التصنيفات</option>
              <option value="other">أخرى</option>
            </select>
          </div>

          {uploadUrl && (
            <div className="p-2 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-center h-32 overflow-hidden">
              <img src={uploadUrl} alt="معاينة" className="h-full object-contain" />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsUploadModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary" size="sm">
              إضافة إلى المكتبة
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
