"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useTheme } from "@/context/ThemeContext";
import { Link } from "@/i18n/routing";
import Image from "next/image";
import { ArrowLeft, ShieldCheck, Truck, RefreshCw, Star, Tag, X, ChevronLeft, ChevronRight } from "lucide-react";
import AddToCartSection from "@/components/AddToCartSection";
import { formatPrice } from "@/lib/formatPrice";

interface Variation {
  id: string;
  name_es: string;
  name_en: string;
  price_modifier: number;
}

interface Product {
  id: number;
  name_es: string;
  name_en: string;
  slug: string;
  description_es?: string;
  description_en?: string;
  price: number;
  original_price?: number | null;
  stock: number;
  image_url?: string | null;
  images?: string[] | null;
  categories?: { name_es: string; name_en: string } | null;
  product_categories?: Array<{ category_id: number; categories: { name_es: string; name_en: string } }> | null;
  has_variations: boolean;
  variations: Variation[];
  tag_shipping_es?: string;
  tag_shipping_en?: string;
  tag_warranty_es?: string;
  tag_warranty_en?: string;
  tag_return_es?: string;
  tag_return_en?: string;
  item_type?: string;
}

export default function ServiceDetailClient({
  product,
  backHref,
}: {
  product: Product;
  backHref?: "/servicios" | "/productos";
}) {
  const t = useTranslations("product");
  const locale = useLocale();
  const { theme } = useTheme();

  const resolvedBackHref = backHref || (product.item_type === "product" ? "/productos" : "/servicios");

  const [selectedVariation, setSelectedVariation] = useState<Variation | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const variationsList: Variation[] = (() => {
    if (Array.isArray(product.variations)) return product.variations;
    if (typeof product.variations === "string") {
      try {
        const parsed = JSON.parse(product.variations);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  })();

  const currentPrice = selectedVariation !== null ? selectedVariation.price_modifier : product.price;

  const tagShipping = locale === "en"
    ? product.tag_shipping_en || t("shipping")
    : product.tag_shipping_es || t("shipping");

  const tagWarranty = locale === "en"
    ? product.tag_warranty_en || t("warranty")
    : product.tag_warranty_es || t("warranty");

  const tagReturn = locale === "en"
    ? product.tag_return_en || t("return")
    : product.tag_return_es || t("return");

  let hasDiscount = false;
  let discountPercent = 0;
  if (product.original_price != null && product.original_price > product.price) {
    hasDiscount = true;
    discountPercent = Math.round(((product.original_price - product.price) / product.original_price) * 100);
  }

  const description = locale === "en" ? product.description_en : product.description_es;

  const categoriesList = product.product_categories && product.product_categories.length > 0
    ? product.product_categories.map((pc) => {
        const cat = pc.categories;
        if (!cat) return locale === "en" ? "General" : "General";
        return locale === "en" ? cat.name_en || cat.name_es : cat.name_es;
      })
    : product.categories
    ? [locale === "en" ? product.categories.name_en || product.categories.name_es : product.categories.name_es]
    : [];

  const categoryName = categoriesList.join(", ") || t("category");

  const placeholderUrl =
    theme === "dark"
      ? "/images/placeholder-product-dark.webp"
      : "/images/placeholder-product-light.webp";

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
  const imageSrc = galleryImages[safeIndex] || placeholderUrl;

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Link
            href={resolvedBackHref}
            className="flex items-center gap-2 text-text-secondary hover:text-accent-mint transition-colors text-sm font-semibold uppercase tracking-wider group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            {t("backToCatalog")}
          </Link>
          <div className="hidden sm:flex items-center gap-2 text-xs text-text-secondary font-medium">
            <Link href="/" className="hover:text-accent-mint transition-colors">{t("breadcrumbHome")}</Link>
            <span>/</span>
            <Link href={resolvedBackHref} className="hover:text-accent-mint transition-colors">{t("backToCatalog")}</Link>
            <span>/</span>
            <span className="text-text-primary font-bold">{categoryName}</span>
          </div>
        </div>

        {/* Product Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 bg-bg-secondary/20 backdrop-blur-md border border-border-subtle rounded-3xl p-6 md:p-8 lg:p-10 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-accent-mint/5 rounded-full blur-3xl pointer-events-none" />
          <Link
            href={resolvedBackHref}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-bg-primary/80 backdrop-blur-sm border border-border-subtle text-text-secondary hover:text-accent-mint hover:border-accent-mint transition-colors"
            aria-label={t("close")}
          >
            <X size={20} />
          </Link>

          {/* Image Reel */}
          <div className="flex flex-col gap-4">
            <div className="group relative aspect-4/3 sm:aspect-square overflow-hidden bg-bg-primary border border-border-subtle rounded-2xl flex items-center justify-center shadow-md">
              <Image
                key={imageSrc}
                src={imageSrc}
                alt={locale === "en" ? product.name_en || product.name_es : product.name_es}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                style={{ objectFit: "cover" }}
                priority
              />
              {hasDiscount && (
                <span className="absolute top-4 left-4 z-10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-accent-magenta text-white rounded-full shadow-neon-magenta">
                  -{discountPercent}% {t("discount")}
                </span>
              )}
              {hasMultipleImages && (
                <>
                  <button
                    type="button"
                    onClick={() => setCurrentImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)}
                    aria-label={locale === "en" ? "Previous image" : "Imagen anterior"}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-bg-primary/80 hover:bg-accent-mint text-text-primary hover:text-bg-primary border border-border-subtle hover:border-accent-mint shadow-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentImageIndex((prev) => (prev + 1) % galleryImages.length)}
                    aria-label={locale === "en" ? "Next image" : "Siguiente imagen"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-bg-primary/80 hover:bg-accent-mint text-text-primary hover:text-bg-primary border border-border-subtle hover:border-accent-mint shadow-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                  >
                    <ChevronRight size={20} />
                  </button>
                  <span className="absolute bottom-3 right-3 z-20 px-2.5 py-1 text-xs font-mono font-bold bg-black/65 text-white rounded-full">
                    {safeIndex + 1}/{galleryImages.length}
                  </span>
                </>
              )}
            </div>

            {hasMultipleImages && (
              <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-thin">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`relative w-16 h-16 shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      idx === safeIndex
                        ? "border-accent-mint shadow-[0_0_10px_var(--accent-mint-glow)] scale-105"
                        : "border-border-subtle opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={imgUrl}
                      alt={`Thumbnail ${idx + 1}`}
                      fill
                      sizes="64px"
                      style={{ objectFit: "cover" }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent-mint">
                <Tag size={12} className="shrink-0" />
                {categoriesList.map((catName, idx) => (
                  <span key={idx} className="bg-accent-mint/10 border border-accent-mint/20 px-2.5 py-1 rounded-md">
                    {catName}
                  </span>
                ))}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
                {locale === "en" ? product.name_en || product.name_es : product.name_es}
              </h1>
              <div className="flex items-center gap-1 text-amber-500">
                <Star size={16} className="fill-amber-500" />
                <Star size={16} className="fill-amber-500" />
                <Star size={16} className="fill-amber-500" />
                <Star size={16} className="fill-amber-500" />
                <Star size={16} className="fill-amber-500" />
                <span className="text-xs text-text-secondary font-semibold ml-2">{t("rating")}</span>
              </div>
              <div className="flex items-baseline gap-3 py-2">
                <span className="text-3xl font-extrabold text-text-primary font-mono tracking-tight">
                  {formatPrice(currentPrice)}
                </span>
                {hasDiscount && (
                  <span className="text-lg text-text-secondary line-through font-mono">
                    {formatPrice(product.original_price!)}
                  </span>
                )}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-text-secondary uppercase tracking-wider">{t("inventoryStatus")}</span>
                  <span className={product.stock > 0 ? "text-accent-mint" : "text-error"}>
                    {product.stock > 0 ? t("unitsAvailable", { stock: product.stock }) : t("noUnits")}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-bg-primary rounded-full overflow-hidden border border-border-subtle/50">
                  <div
                    className={`h-full transition-all duration-500 ${
                      product.stock > 10 ? "bg-accent-mint shadow-neon-mint" : product.stock > 0 ? "bg-amber-500" : "bg-error"
                    }`}
                    style={{ width: `${Math.min((product.stock / 50) * 100, 100)}%` }}
                  />
                </div>
              </div>
              <div className="pt-2">
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">{t("description")}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {description || t("noDescription")}
                </p>
              </div>
            </div>
            {product.has_variations && variationsList.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-border-subtle/50">
                <span className="text-xs font-bold text-text-secondary uppercase tracking-wider block">
                  {locale === "en" ? "Select variation" : "Selecciona variación"}:
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedVariation(null)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border-2 transition-all cursor-pointer ${
                      selectedVariation === null
                        ? "border-accent-mint bg-accent-mint/10 text-accent-mint shadow-[0_0_10px_var(--accent-mint-glow)]"
                        : "border-border-subtle text-text-secondary hover:border-accent-cyan hover:text-text-primary"
                    }`}
                  >
                    {locale === "en" ? "Standard" : "Estándar"}
                  </button>
                  {variationsList.map((v) => {
                    const price = v.price_modifier;
                    const priceText = `(${formatPrice(price)})`;
                    const name = locale === "en" ? v.name_en : v.name_es;
                    const isSelected = selectedVariation?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVariation(v)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border-2 transition-all cursor-pointer ${
                          isSelected
                            ? "border-accent-mint bg-accent-mint/10 text-accent-mint shadow-[0_0_10px_var(--accent-mint-glow)]"
                            : "border-border-subtle text-text-secondary hover:border-accent-cyan hover:text-text-primary"
                        }`}
                      >
                        {name} {priceText}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="pt-6 border-t border-border-subtle/50">
              <AddToCartSection product={product} selectedVariation={selectedVariation || undefined} />
            </div>
            <div className="grid grid-cols-3 gap-2 text-center pt-6">
              <div className="flex flex-col items-center p-2 rounded-xl bg-bg-primary/50 border border-border-subtle/50 text-[10px] font-medium text-text-secondary">
                <Truck size={16} className="text-accent-cyan mb-1" />
                <span>{tagShipping}</span>
              </div>
              <div className="flex flex-col items-center p-2 rounded-xl bg-bg-primary/50 border border-border-subtle/50 text-[10px] font-medium text-text-secondary">
                <ShieldCheck size={16} className="text-accent-cyan mb-1" />
                <span>{tagWarranty}</span>
              </div>
              <div className="flex flex-col items-center p-2 rounded-xl bg-bg-primary/50 border border-border-subtle/50 text-[10px] font-medium text-text-secondary">
                <RefreshCw size={16} className="text-accent-cyan mb-1" />
                <span>{tagReturn}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
