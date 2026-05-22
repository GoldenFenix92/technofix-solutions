"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { ShoppingCart, Plus, Minus } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { useTranslations } from "next-intl";

interface AddToCartSectionProps {
  product: {
    id: number;
    slug: string;
    name_es: string;
    price: number;
    stock: number;
    image_url?: string | null;
  };
}

export default function AddToCartSection({ product }: AddToCartSectionProps) {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCartStore();
  const { addToast } = useToast();
  const t = useTranslations("product");

  const handleIncrement = () => {
    if (quantity < product.stock) {
      setQuantity((prev) => prev + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleAddToCart = () => {
    if (product.stock <= 0) return;
    addItem({
      product_id: product.id,
      slug: product.slug,
      name: product.name_es,
      price: product.price,
      quantity,
      image_url: product.image_url || undefined,
    });
    addToast(
      quantity > 1
        ? `Se agregaron ${quantity} unidades de "${product.name_es}" al carrito`
        : `"${product.name_es}" agregado al carrito`,
      "success"
    );
  };

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="space-y-4">
      {!isOutOfStock && (
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">{t("quantity")}</span>
          <div className="flex items-center border border-border-subtle rounded-xl bg-bg-secondary/40 overflow-hidden">
            <button
              onClick={handleDecrement}
              disabled={quantity <= 1}
              className="px-3 py-2 text-text-secondary hover:text-text-primary hover:bg-bg-secondary/60 disabled:opacity-30 transition-colors cursor-pointer"
            >
              <Minus size={14} />
            </button>
            <span className="px-4 text-sm font-mono font-bold text-text-primary min-w-[2.5rem] text-center select-none">
              {quantity}
            </span>
            <button
              onClick={handleIncrement}
              disabled={quantity >= product.stock}
              className="px-3 py-2 text-text-secondary hover:text-text-primary hover:bg-bg-secondary/60 disabled:opacity-30 transition-colors cursor-pointer"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      )}

      <button
        onClick={handleAddToCart}
        disabled={isOutOfStock}
        className="w-full flex items-center justify-center gap-3 px-6 py-3.5 bg-accent-mint disabled:bg-bg-primary disabled:text-text-secondary disabled:border-border-subtle disabled:shadow-none text-bg-primary font-extrabold uppercase tracking-wider rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer text-sm"
      >
        <ShoppingCart size={18} />
        {isOutOfStock ? t("outOfStock") : t("addToCart")}
      </button>
    </div>
  );
}
