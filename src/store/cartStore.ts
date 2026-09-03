import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { trackEvent } from "@/lib/useAnalytics";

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
        
        // Track add to cart event
        if (typeof window !== "undefined") {
          trackEvent({
            event_type: "add_to_cart",
            event_properties: {
              product_id: product.product_id,
              isBundle: !!product.isBundle,
              variation_id: product.selectedVariation?.id || null,
              quantity: product.quantity,
              price: product.price,
              name: product.name,
              slug: product.slug,
            },
            page_url: window.location.href,
          });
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
        
        // Track remove from cart event
        if (typeof window !== "undefined") {
          trackEvent({
            event_type: "remove_from_cart",
            event_properties: {
              product_id: productId,
              isBundle,
              variation_id: selectedVariationId || null,
            },
            page_url: window.location.href,
          });
        }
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
        
        // Track quantity update event
        if (typeof window !== "undefined") {
          trackEvent({
            event_type: "update_cart_quantity",
            event_properties: {
              product_id: productId,
              isBundle,
              variation_id: selectedVariationId || null,
              quantity,
            },
            page_url: window.location.href,
          });
        }
      },

      clearCart: () => {
        set({ items: [], couponCode: null, couponId: null, discount: 0, discountType: null });
        
        // Track clear cart event
        if (typeof window !== "undefined") {
          trackEvent({
            event_type: "clear_cart",
            event_properties: {},
            page_url: window.location.href,
          });
        }
      },

      applyCoupon: (code: string, discount: number, type: 'percentage' | 'fixed', couponId: number) => {
        set({ couponCode: code, couponId, discount, discountType: type });
        
        // Track coupon apply event
        if (typeof window !== "undefined") {
          trackEvent({
            event_type: "apply_coupon",
            event_properties: {
              coupon_code: code,
              coupon_id: couponId,
              discount,
              discount_type: type,
            },
            page_url: window.location.href,
          });
        }
      },

      removeCoupon: () => {
        const state = get();
        if (state.couponCode) {
          set({ couponCode: null, couponId: null, discount: 0, discountType: null });
          
          // Track coupon remove event
          if (typeof window !== "undefined") {
            trackEvent({
              event_type: "remove_coupon",
              event_properties: {
                coupon_code: state.couponCode,
                coupon_id: state.couponId,
              },
              page_url: window.location.href,
            });
          }
        }
      },

      getTotal: () => {
        const { items, discount, discountType } = get();
        const subtotal = items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );
        if (discountType === 'percentage') {
          return subtotal - (subtotal * discount / 100);
        }
        return subtotal - discount;
      },

      getTotalItems: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: "technofix-cart",
    }
  )
);