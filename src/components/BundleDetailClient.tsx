"use client";

import { useTranslations, useLocale } from "next-intl";
import { useTheme } from "@/context/ThemeContext";
import { Link } from "@/i18n/routing";
import Image from "next/image";
import { ArrowLeft, Layers, Star, X } from "lucide-react";
import AddBundleToCartButton from "@/components/AddBundleToCartButton";

interface BundleItem {
  product_id: number;
  quantity: number;
  products?: { name_es: string; name_en: string; price: number; image_url?: string };
}

interface Bundle {
  id: number;
  name_es: string;
  name_en: string;
  slug: string;
  description_es?: string;
  description_en?: string;
  price: number;
  original_price?: number | null;
  image_url?: string | null;
  tag_label_1_es?: string;
  tag_label_1_en?: string;
  tag_label_2_es?: string;
  tag_label_2_en?: string;
  tag_label_3_es?: string;
  tag_label_3_en?: string;
}

export default function BundleDetailClient({ bundle, items }: { bundle: Bundle; items: BundleItem[] }) {
  const t = useTranslations("bundle");
  const locale = useLocale();
  const { theme } = useTheme();

  const tagLabel1 = locale === "en" 
    ? bundle.tag_label_1_en || t("bestPrice") 
    : bundle.tag_label_1_es || t("bestPrice");

  const tagLabel2 = locale === "en" 
    ? bundle.tag_label_2_en || t("premiumQuality") 
    : bundle.tag_label_2_es || t("premiumQuality");

  const tagLabel3 = locale === "en" 
    ? bundle.tag_label_3_en || t("exclusiveCombo") 
    : bundle.tag_label_3_es || t("exclusiveCombo");

  let hasDiscount = false;
  let discountPercent = 0;
  if (bundle.original_price != null && bundle.original_price > bundle.price) {
    hasDiscount = true;
    discountPercent = Math.round(((bundle.original_price - bundle.price) / bundle.original_price) * 100);
  }

  const description = locale === "en" ? bundle.description_en : bundle.description_es;

  // Imagen con fallback dinámico según tema
  const imageSrc =
    !bundle.image_url ||
    bundle.image_url === "/images/placeholder-product.webp" ||
    bundle.image_url === "/images/placeholder-product.webp"
      ? theme === "dark"
        ? "/images/placeholder-product-dark.webp"
        : "/images/placeholder-product-light.webp"
      : bundle.image_url;

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/paquetes"
            className="flex items-center gap-2 text-text-secondary hover:text-accent-mint transition-colors text-sm font-semibold uppercase tracking-wider group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            {t("backToBundles")}
          </Link>
          <div className="hidden sm:flex items-center gap-2 text-xs text-text-secondary font-medium">
            <Link href="/" className="hover:text-accent-mint transition-colors">Inicio</Link>
            <span>/</span>
            <Link href="/paquetes" className="hover:text-accent-mint transition-colors">{t("backToBundles")}</Link>
            <span>/</span>
            <span className="text-text-primary font-bold">{locale === "en" ? bundle.name_en : bundle.name_es}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 bg-bg-secondary/20 backdrop-blur-md border border-border-subtle rounded-3xl p-6 md:p-8 lg:p-10 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-accent-mint/5 rounded-full blur-3xl pointer-events-none" />
          <Link
            href="/paquetes"
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-bg-primary/80 backdrop-blur-sm border border-border-subtle text-text-secondary hover:text-accent-mint hover:border-accent-mint transition-colors"
            aria-label={t("close")}
          >
            <X size={20} />
          </Link>

          <div className="flex flex-col gap-4">
            <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-bg-primary border border-border-subtle rounded-2xl flex items-center justify-center shadow-md">
              <Image
                src={imageSrc}
                alt={locale === "en" ? bundle.name_en : bundle.name_es}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className=""
                style={{ objectFit: 'cover' }}
                priority
              />
              {hasDiscount && (
                <span className="absolute top-4 left-4 z-10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-accent-magenta text-white rounded-full shadow-neon-magenta">
                  -{discountPercent}% {t("discount")}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-accent-cyan uppercase tracking-widest">
                <Layers size={12} />
                <span>{t("bundleTag")}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
                {locale === "en" ? bundle.name_en : bundle.name_es}
              </h1>
              <div className="flex items-baseline gap-3 py-2">
                <span className="text-3xl font-extrabold text-text-primary font-mono">
                  ${bundle.price.toFixed(2)} <span className="text-sm font-semibold text-text-secondary">MXN</span>
                </span>
                {hasDiscount && (
                  <span className="text-lg text-text-secondary line-through font-mono">
                    ${bundle.original_price!.toFixed(2)} <span className="text-xs">MXN</span>
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">{t("description")}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {description || t("noDescription")}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">{t("includedProducts")}</h3>
                <div className="grid grid-cols-1 gap-3">
                  {(items || []).map((item, index) => (
                    <div key={`${item.product_id}-${index}`} className="flex items-center gap-4 p-3 bg-bg-primary rounded-xl border border-border-subtle/50">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-bg-secondary shrink-0">
                        <Image
                          src={
                            !item.products?.image_url ||
                            item.products?.image_url === "/images/placeholder-product.png" ||
                            item.products?.image_url === "/images/placeholder-product.webp" ||
                            item.products?.image_url === "/images/placeholder-product.svg"
                              ? theme === "dark"
                                ? "/images/placeholder-product-dark.webp"
                                : "/images/placeholder-product-light.webp"
                              : item.products.image_url
                          }
                          alt={locale === "en" ? (item.products?.name_en || item.products?.name_es || "Product") : (item.products?.name_es || "Producto")}
                          width={48}
                          height={48}
                          className="object-cover w-full h-full"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary truncate">
                          {locale === "en"
                            ? (item.products?.name_en || item.products?.name_es || `Product #${item.product_id}`)
                            : (item.products?.name_es || `Producto #${item.product_id}`)}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {t("quantity")} {item.quantity} × ${item.products?.price || "—"} MXN
                        </p>
                      </div>
                      <div className="text-sm font-mono font-bold text-accent-mint">
                        ${((item.products?.price || 0) * item.quantity).toFixed(2)} MXN
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="pt-6 border-t border-border-subtle/50">
              <AddBundleToCartButton bundle={bundle} />
            </div>
            <div className="grid grid-cols-3 gap-2 text-center pt-6">
              <div className="flex flex-col items-center p-2 rounded-xl bg-bg-primary/50 border border-border-subtle/50 text-[10px] font-medium text-text-secondary">
                <ArrowLeft size={16} className="text-accent-cyan mb-1" />
                <span>{tagLabel1}</span>
              </div>
              <div className="flex flex-col items-center p-2 rounded-xl bg-bg-primary/50 border border-border-subtle/50 text-[10px] font-medium text-text-secondary">
                <Star size={16} className="text-accent-cyan mb-1" />
                <span>{tagLabel2}</span>
              </div>
              <div className="flex flex-col items-center p-2 rounded-xl bg-bg-primary/50 border border-border-subtle/50 text-[10px] font-medium text-text-secondary">
                <Layers size={16} className="text-accent-cyan mb-1" />
                <span>{tagLabel3}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}