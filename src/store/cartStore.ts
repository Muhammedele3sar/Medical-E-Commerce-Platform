import { create } from 'zustand';
import { CartItem, Coupon } from '../types/order';
import { Product } from '../types/product';
import { MOCK_PRODUCTS } from '../services/mockData';

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  appliedCoupon: Coupon | null;
  
  addItem: (product: Product, quantity?: number, variantId?: string) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, newQuantity: number) => void;
  clearCart: () => void;
  setDrawerOpen: (open: boolean) => void;
  toggleDrawer: () => void;
  applyCoupon: (coupon: Coupon) => void;
  removeCoupon: () => void;
  
  // Computed values
  getSubtotal: () => number;
  getDiscount: () => number;
  getTax: () => number;
  getShippingFee: () => number;
  getTotal: () => number;
  getItemCount: () => number;
}

const getInitialCart = (): CartItem[] => {
  try {
    const saved = localStorage.getItem('iqraa_cart') || localStorage.getItem('iqraa-medical-cart-v2');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const roundMoney = (num: number): number => Math.round((num + Number.EPSILON) * 100) / 100;

export const useCartStore = create<CartState>((set, get) => ({
  items: getInitialCart(),
  isDrawerOpen: false,
  appliedCoupon: null,

  addItem: (product, quantity = 1, variantId) => {
    set((state) => {
      const existingIndex = state.items.findIndex(
        (item) => item.productId === product.id && item.variantId === variantId
      );

      let updated: CartItem[];
      if (existingIndex > -1) {
        updated = [...state.items];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
      } else {
        const newItem: CartItem = {
          id: `cart-item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          productId: product.id,
          variantId,
          product,
          quantity,
          price: product.price,
        };
        updated = [...state.items, newItem];
      }
      try {
        localStorage.setItem('iqraa_cart', JSON.stringify(updated));
      } catch {}
      return { items: updated };
    });
  },

  removeItem: (itemId) => {
    set((state) => {
      const updated = state.items.filter((item) => item.id !== itemId);
      try {
        localStorage.setItem('iqraa_cart', JSON.stringify(updated));
      } catch {}
      return { items: updated };
    });
  },

  updateQuantity: (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    set((state) => {
      const updated = state.items.map((item) =>
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      );
      try {
        localStorage.setItem('iqraa_cart', JSON.stringify(updated));
      } catch {}
      return { items: updated };
    });
  },

  clearCart: () => {
    try {
      localStorage.removeItem('iqraa_cart');
      localStorage.removeItem('iqraa-medical-cart-v2');
    } catch {}
    set({ items: [], appliedCoupon: null });
  },

  setDrawerOpen: (open) => set({ isDrawerOpen: open }),
  toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),

  applyCoupon: (coupon) => set({ appliedCoupon: coupon }),
  removeCoupon: () => set({ appliedCoupon: null }),

  getSubtotal: () => {
    const subtotal = get().items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return roundMoney(subtotal);
  },

  getDiscount: () => {
    const subtotal = get().getSubtotal();
    const coupon = get().appliedCoupon;
    if (!coupon || subtotal === 0) return 0;

    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = (subtotal * coupon.discountValue) / 100;
    } else {
      discount = Math.min(coupon.discountValue, subtotal);
    }
    return roundMoney(discount);
  },

  getShippingFee: () => {
    const subtotal = get().getSubtotal();
    if (subtotal === 0) return 0;
    return subtotal > 1500 ? 0 : 50; // Free shipping over 1500 SAR
  },

  getTax: () => {
    const taxableAmount = Math.max(0, get().getSubtotal() - get().getDiscount());
    return roundMoney(taxableAmount * 0.15); // 15% VAT
  },

  getTotal: () => {
    const subtotal = get().getSubtotal();
    if (subtotal === 0) return 0;
    const finalTotal = subtotal - get().getDiscount() + get().getShippingFee() + get().getTax();
    return roundMoney(finalTotal);
  },

  getItemCount: () => {
    return get().items.reduce((count, item) => count + item.quantity, 0);
  }
}));
