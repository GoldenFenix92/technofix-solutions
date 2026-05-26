import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  product_id: number;
  slug: string;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
  isBundle?: boolean;
  selectedVariation?: {
    id: string;
    name_es: string;
    name_en: string;
    price_modifier: number;
  };
}

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  couponId: number | null;
  discount: number; // descuento aplicado en dinero
  discountType: 'percentage' | 'fixed' | null;
  // Acciones
  addItem: (product: CartItem) => void;
  removeItem: (productId: number, isBundle?: boolean, selectedVariationId?: string) => void;
  updateQuantity: (productId: number, quantity: number, isBundle?: boolean, selectedVariationId?: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string, discount: number, type: 'percentage' | 'fixed', couponId: number) => void;
  removeCoupon: () => void;
  getTotal: () => number;
  getTotalItems: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      couponId: null,
      discount: 0,
      discountType: null,

      addItem: (product) => {
        const items = get().items;
        const existing = items.find(
          (i) =>
            i.product_id === product.product_id &&
            !!i.isBundle === !!product.isBundle &&
            i.selectedVariation?.id === product.selectedVariation?.id
        );
        if (existing) {
          set({
            items: items.map((i) =>
              i.product_id === product.product_id &&
              !!i.isBundle === !!product.isBundle &&
              i.selectedVariation?.id === product.selectedVariation?.id
                ? { ...i, quantity: i.quantity + product.quantity }
                : i
            ),
          });
        } else {
          set({ items: [...items, product] });
        }
      },

      removeItem: (productId, isBundle = false, selectedVariationId) => {
        set({
          items: get().items.filter(
            (i) =>
              !(
                i.product_id === productId &&
                !!i.isBundle === !!isBundle &&
                i.selectedVariation?.id === selectedVariationId
              )
          ),
        });
      },

      updateQuantity: (productId, quantity, isBundle = false, selectedVariationId) => {
        if (quantity <= 0) {
          get().removeItem(productId, isBundle, selectedVariationId);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.product_id === productId &&
            !!i.isBundle === !!isBundle &&
            i.selectedVariation?.id === selectedVariationId
              ? { ...i, quantity }
              : i
          ),
        });
      },

      clearCart: () => set({ items: [], couponCode: null, couponId: null, discount: 0, discountType: null }),

      applyCoupon: (code, discount, type, couponId) => set({ couponCode: code, discount, discountType: type, couponId }),

      removeCoupon: () => set({ couponCode: null, couponId: null, discount: 0, discountType: null }),

      getTotal: () => {
        const items = get().items;
        const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
        return Math.max(0, subtotal - get().discount);
      },

      getTotalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: 'cart-storage', // clave en localStorage
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
        couponId: state.couponId,
        discount: state.discount,
        discountType: state.discountType,
      }),
    }
  )
);
