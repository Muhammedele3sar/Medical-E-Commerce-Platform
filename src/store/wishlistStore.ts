import { create } from 'zustand';
import { Product } from '../types/product';

interface WishlistState {
  items: Product[];
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  removeItem: (productId: string) => void;
  clearWishlist: () => void;
}

const getInitialWishlist = (): Product[] => {
  try {
    const saved = localStorage.getItem('iqraa_wishlist') || localStorage.getItem('iqraa-medical-wishlist-v2');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: getInitialWishlist(),

  toggleWishlist: (product) => {
    const { items } = get();
    const exists = items.some(p => p.id === product.id);
    const newItems = exists ? items.filter(p => p.id !== product.id) : [...items, product];
    try {
      localStorage.setItem('iqraa_wishlist', JSON.stringify(newItems));
    } catch {}
    set({ items: newItems });
  },

  isInWishlist: (productId) => {
    return get().items.some(p => p.id === productId);
  },

  removeItem: (productId) => {
    set((state) => {
      const newItems = state.items.filter(p => p.id !== productId);
      try {
        localStorage.setItem('iqraa_wishlist', JSON.stringify(newItems));
      } catch {}
      return { items: newItems };
    });
  },

  clearWishlist: () => {
    try {
      localStorage.removeItem('iqraa_wishlist');
      localStorage.removeItem('iqraa-medical-wishlist-v2');
    } catch {}
    set({ items: [] });
  }
}));

