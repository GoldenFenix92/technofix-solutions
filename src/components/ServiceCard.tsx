"use client";

import { useState } from "react";
import { Link, useRouter } from "@/i18n/routing";
import Image from "next/image";
import { Eye, Tag, ShoppingCart, ChevronLeft, ChevronRight } from "lucide-react";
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
    images?: string[] | null;
    categories?: { name_es: string; name_en: string } | null;
    product_categories?: Array<{ category_id: number; categories: { name_es: string; name_en: string } }> | null;
    has_variations?: boolean;
    item_type?: string;
  };
  basePath?: "/servicios" | "/productos";
}

export default function ServiceCard({ product, basePath }: ServiceCardProps) {
  const t = useTranslations("common");
  const pTrans = useTranslations("product");
  const tr = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const { addItem } = useCartStore();
  const { addToast } = useToast();
  const { theme } = useTheme();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const resolvedBasePath = basePath || (product.item_type === "product" ? "/productos" : "/servicios");
  const detailHref = `${resolvedBasePath}/${product.slug}`;

  const placeholderUrl =
    theme === "dark" ? "/images/placeholder-product-dark.webp" : "/images/placeholder-product-light.webp";

  const rawGallery = Array.isArray(product.images)
    ? product.images.filter((url): url is string => typeof url === "string" && url.trim().length > 0)
    : [];

  const galleryImages =
    rawGallery.length > 0
      ? rawGallery
      : product.image_url && product.image_url !== "/images/placeholder-product.webp"
      ? [product.image_url]
      : [placeholderUrl];

  const hasMultipleImages = galleryImages.length > 1;
  const safeIndex = currentImageIndex >= galleryImages.length ? 0 : currentImageIndex;
  const activeImageUrl = galleryImages[safeIndex] || placeholderUrl;

  const handlePrevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const handleSelectDot = (e: React.MouseEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex(index);
  };

  const hasDiscount = product.original_price && product.original_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.original_price! - product.price) / product.original_price!) * 100)
    : 0;

  const productName = locale === "en" ? product.name_en || product.name_es : product.name_es;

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
      addToast(tr("admin.errors.multipleVariations"), "info");
      router.push(detailHref);
      return;
    }

    addItem({
      product_id: product.id,
      slug: product.slug,
      name: productName,
      price: product.price,
      quantity: 1,
      image_url: galleryImages[0] !== placeholderUrl ? galleryImages[0] : product.image_url || undefined,
    });
    addToast(tr("admin.errors.productAddedToCart"), "success");
  };

  return (
    <div className="group relative bg-bg-secondary/50 backdrop-blur-md border border-border-subtle rounded-2xl overflow-hidden hover:border-border-neon hover:shadow-neon-mint transition-all duration-300 flex flex-col h-full">
      {hasDiscount && (
        <span className="absolute top-3 left-3 z-20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-accent-magenta text-white rounded-full shadow-neon-magenta">
          -{discountPercent}% OFF
        </span>
      )}
      {hasMultipleImages && (
        <span className="absolute top-3 right-3 z-20 px-2 py-0.5 text-[10px] font-mono font-bold bg-black/65 backdrop-blur-xs text-white border border-white/15 rounded-full">
          {safeIndex + 1}/{galleryImages.length}
        </span>
      )}
      <Link href={detailHref} className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-bg-primary cursor-pointer block">
        <Image
          key={activeImageUrl}
          src={activeImageUrl}
          alt={`${productName} - ${safeIndex + 1}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="group-hover:scale-105 transition-transform duration-500"
          style={{ objectFit: "cover" }}
        />

        {hasMultipleImages && (
          <>
            <button
              type="button"
              onClick={handlePrevImage}
              aria-label={locale === "en" ? "Previous image" : "Imagen anterior"}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-bg-primary/80 hover:bg-accent-mint text-text-primary hover:text-bg-primary border border-border-subtle hover:border-accent-mint shadow-md opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={handleNextImage}
              aria-label={locale === "en" ? "Next image" : "Siguiente imagen"}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-bg-primary/80 hover:bg-accent-mint text-text-primary hover:text-bg-primary border border-border-subtle hover:border-accent-mint shadow-md opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer"
            >
              <ChevronRight size={18} />
            </button>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/50 backdrop-blur-xs">
              {galleryImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => handleSelectDot(e, idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex ? "w-4 bg-accent-mint" : "w-1.5 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </>
        )}

        <div className="absolute inset-0 bg-linear-to-t from-bg-secondary/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-8 pointer-events-none">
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
          <Link href={detailHref} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-accent-mint/35 text-accent-mint hover:bg-accent-mint/10 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 conversational-glow cursor-pointer">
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
