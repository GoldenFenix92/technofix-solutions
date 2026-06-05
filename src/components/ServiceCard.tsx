"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, Tag, ShoppingCart } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import { formatPrice } from "@/lib/formatPrice";
import { useTranslations, useLocale } from "next-intl";

interface ServiceCardProps {
  product: {
    id: number;
    name_es: string;
    name_en: string;
    slug: string;
    price: number;
    original_price?: number | null;
    stock: number;
    image_url?: string | null;
    categories?: { name_es: string; name_en: string } | null;
    product_categories?: Array<{ category_id: number; categories: { name_es: string; name_en: string } }> | null;
    has_variations?: boolean;
  };
}

export default function ServiceCard({ product }: ServiceCardProps) {
  const t = useTranslations("common");
  const pTrans = useTranslations("product");
  const locale = useLocale();
  const router = useRouter();
  const { addItem } = useCartStore();
  const { addToast } = useToast();
  const { theme } = useTheme();

  const hasDiscount = product.original_price && product.original_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.original_price! - product.price) / product.original_price!) * 100)
    : 0;

  const productName = locale === "en" ? product.name_en || product.name_es : product.name_es;

  // Lista de nombres de categorías según el idioma local
  const categoriesList = product.product_categories && product.product_categories.length > 0
    ? product.product_categories.map((pc) => {
        const cat = pc.categories;
        if (!cat) return locale === "en" ? "General" : "General";
        return locale === "en" ? cat.name_en || cat.name_es : cat.name_es;
      })
    : product.categories
    ? [locale === "en" ? product.categories.name_en || product.categories.name_es : product.categories.name_es]
    : ["General"];

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (product.has_variations) {
      addToast(
        locale === "en"
          ? "This product has multiple variations. Please select one below."
          : "Este producto cuenta con múltiples variaciones. Por favor selecciona una a continuación.",
        "info"
      );
      router.push(`/servicios/${product.slug}`);
      return;
    }

    addItem({
      product_id: product.id,
      slug: product.slug,
      name: productName,
      price: product.price,
      quantity: 1,
      image_url: product.image_url || undefined,
    });
    addToast(`"${productName}" ${t("addToCart")}`, "success");
  };

  return (
    <div className="group relative bg-bg-secondary/50 backdrop-blur-md border border-border-subtle rounded-2xl overflow-hidden hover:border-border-neon hover:shadow-neon-mint transition-all duration-300 flex flex-col h-full">
      {hasDiscount && (
        <span className="absolute top-3 left-3 z-10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-accent-magenta text-white rounded-full shadow-neon-magenta">
          -{discountPercent}% OFF
        </span>
      )}
      <Link href={`/servicios/${product.slug}`} className="relative aspect-square overflow-hidden bg-bg-primary cursor-pointer block">
        <Image
          src={
            !product.image_url || product.image_url === "/images/placeholder-product.webp" || product.image_url === "/images/placeholder-product.webp"
              ? theme === "dark" ? "/images/placeholder-product-dark.webp" : "/images/placeholder-product-light.webp"
              : product.image_url
          }
          alt={productName}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-linear-to-t from-bg-secondary/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
          <span className="flex items-center gap-2 px-4 py-2 bg-accent-mint/90 backdrop-blur-xs text-bg-primary font-bold rounded-xl shadow-neon-mint text-xs uppercase tracking-wider">
            <Eye size={14} /> {t("viewDetails")}
          </span>
        </div>
      </Link>
      <div className="p-4 flex flex-col grow">
        <div className="flex flex-wrap gap-1 items-center mb-1.5 text-[9px] font-bold text-text-secondary uppercase tracking-wider">
          <Tag size={10} className="text-accent-mint shrink-0" />
          {categoriesList.map((catName, idx) => (
            <span key={idx} className="bg-bg-primary/60 border border-border-subtle/50 px-1.5 py-0.5 rounded-md leading-none">
              {catName}
            </span>
          ))}
        </div>
        <h3 className="font-semibold text-text-primary group-hover:text-accent-mint transition-colors line-clamp-1 mb-2">
          {productName}
        </h3>
        <div className="mt-auto flex items-end justify-between">
          <div className="flex flex-col">
            {hasDiscount && <span className="text-xs text-text-secondary line-through mb-0.5">{formatPrice(product.original_price)}</span>}
            <span className="text-lg font-bold text-text-primary font-mono leading-none">{formatPrice(product.price)}</span>
          </div>
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
            product.stock > 0 ? "bg-accent-mint/10 text-accent-mint border-accent-mint/20" : "bg-error/10 text-error border-error/20"
          }`}>
            {product.stock > 0 ? pTrans("inventoryStatus") === "Estado de inventario" ? "En Stock" : "In Stock" : pTrans("outOfStock")}
          </span>
        </div>
        <div className="flex gap-2 mt-4">
          <Link href={`/servicios/${product.slug}`} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-accent-mint/35 text-accent-mint hover:bg-accent-mint/10 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 conversational-glow cursor-pointer">
            <Eye size={14} /> {t("viewDetails")}
          </Link>
          <button onClick={handleAddToCart} disabled={product.stock <= 0} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-accent-mint disabled:bg-bg-primary disabled:text-text-secondary disabled:border-border-subtle disabled:shadow-none text-bg-primary rounded-xl text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all duration-300 cursor-pointer">
            <ShoppingCart size={14} /> {t("addToCart")}
          </button>
        </div>
      </div>
    </div>
  );
}
