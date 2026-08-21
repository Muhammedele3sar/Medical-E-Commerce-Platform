import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ChevronLeft } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useUIStore } from '../../store/uiStore';
import { useAdminStore } from '../../store/adminStore';
import { formatPrice } from '../../utils/currency';

export const SearchModal: React.FC = () => {
  const navigate = useNavigate();
  const { isSearchModalOpen, setSearchModalOpen } = useUIStore();
  const { products, currency } = useAdminStore();
  const [searchTerm, setSearchTerm] = useState('');

  const query = searchTerm.toLowerCase().trim();

  const filteredProducts = query === ''
    ? products.slice(0, 4)
    : products.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.sku.toLowerCase().includes(query) ||
        p.categoryName.toLowerCase().includes(query)
      );

  const handleSelectProduct = (productSlug: string) => {
    setSearchModalOpen(false);
    setSearchTerm('');
    navigate(`/products/${productSlug}`);
  };

  return (
    <Modal
      isOpen={isSearchModalOpen}
      onClose={() => setSearchModalOpen(false)}
      title="البحث الطبي المتقدم"
      size="lg"
    >
      <div className="space-y-4 dir-rtl text-right">
        {/* Search input field */}
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ابحث باسم الجهاز، الصنف الطبي، رمز SKU، أو القسم..."
            className="w-full pl-10 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs md:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
            autoFocus
          />
          <Search className="w-5 h-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Results / Suggestions List */}
        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              لم نجد أي نتائج مطابقة لـ "{searchTerm}"
            </div>
          ) : (
            filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => handleSelectProduct(product.slug)}
                className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 border border-transparent hover:border-slate-200 cursor-pointer transition-all"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={product.thumbnail}
                    alt={product.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                  />
                  <div>
                    <h5 className="text-xs font-bold text-slate-800 line-clamp-1">{product.name}</h5>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400 font-mono">
                      <span>SKU: {product.sku}</span>
                      <span>•</span>
                      <span className="text-brand-600 font-sans font-semibold">{product.categoryName}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-extrabold text-brand-700">
                    {formatPrice(product.price, currency)}
                  </span>
                  <ChevronLeft className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
};
