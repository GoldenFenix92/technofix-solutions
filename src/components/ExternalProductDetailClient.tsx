"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useTheme } from "@/context/ThemeContext";
import { Link } from "@/i18n/routing";
import Image from "next/image";
import { ArrowLeft, Heart, ExternalLink, Star, Tag, AlertTriangle, X } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { useFavorites } from "@/hooks/useFavorites";
import { formatPrice } from "@/lib/formatPrice";

interface Product {
  id: number;
  name_es: string;
  name_en: string;
  slug: string;
  description_es?: string;
  description_en?: string;
  price: number;
  original_price?: number | null;
  image_url?: string | null;
  external_url: string;
}

export default function ExternalProductDetailClient({ product }: { product: Product }) {
  const t = useTranslations("externalProduct");
  const locale = useLocale();
  const { theme } = useTheme();
  const { addToast } = useToast();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [showConfirm, setShowConfirm] = useState(false);

  const hasDiscount = product.original_price != null && product.original_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.original_price! - product.price) / product.original_price!) * 100)
    : 0;

  const productName = locale === "en" ? product.name_en || product.name_es : product.name_es;
  const description = locale === "en" ? product.description_en : product.description_es;

  const imageSrc =
    !product.image_url || product.image_url === "/images/placeholder-product.webp"
      ? theme === "dark"
        ? "/images/placeholder-product-dark.webp"
        : "/images/placeholder-product-light.webp"
      : product.image_url;

  const handleBuy = () => setShowConfirm(true);

  const confirmRedirect = () => {
    setShowConfirm(false);
    addToast(t("buyWarning"), "info");
    window.open(product.external_url, "_blank", "noopener,noreferrer");
  };

  const handleToggleFavorite = () => {
    toggleFavorite(product.id);
    if (isFavorite(product.id)) {
      addToast(t("removeFavorite"), "info");
    } else {
      addToast(t("addFavorite"), "success");
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/productos"
            className="flex items-center gap-2 text-text-secondary hover:text-accent-mint transition-colors text-sm font-semibold uppercase tracking-wider group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            {t("backToCatalog")}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 bg-bg-secondary/20 backdrop-blur-md border border-border-subtle rounded-3xl p-6 md:p-8 lg:p-10 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-accent-mint/5 rounded-full blur-3xl pointer-events-none" />
          <Link
            href="/productos"
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-bg-primary/80 backdrop-blur-sm border border-border-subtle text-text-secondary hover:text-accent-mint hover:border-accent-mint transition-colors"
            aria-label={t("close")}
          >
            <X size={20} />
          </Link>

          <div className="flex flex-col gap-4">
            <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-bg-primary border border-border-subtle rounded-2xl flex items-center justify-center shadow-md">
              <Image
                src={imageSrc}
                alt={productName}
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
              <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
                {productName}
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
                  {formatPrice(product.price)}
                </span>
                {hasDiscount && (
                  <span className="text-lg text-text-secondary line-through font-mono">
                    {formatPrice(product.original_price)}
                  </span>
                )}
              </div>
              <div className="pt-2">
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">{t("description")}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {description || t("noDescription")}
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-border-subtle/50 space-y-3">
              <button
                onClick={handleBuy}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-[1.02] active:scale-95 transition-all text-sm uppercase tracking-wider cursor-pointer"
              >
                <ExternalLink size={18} />
                {t("buyNow")}
              </button>
              <p className="text-[10px] text-text-secondary/60 text-center">
                {t("buyWarning")}
              </p>
              <button
                onClick={handleToggleFavorite}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 border border-border-subtle text-text-secondary hover:text-accent-mint hover:border-accent-mint rounded-xl transition-all text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                <Heart
                  size={16}
                  className={isFavorite(product.id) ? "fill-accent-magenta text-accent-magenta" : ""}
                />
                {isFavorite(product.id) ? t("removeFavorite") : t("addFavorite")}
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-text-secondary/60">
              <Tag size={12} />
              <span>{t("externalStore")}</span>
            </div>
          </div>
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowConfirm(false)}>
          <div className="bg-bg-secondary border border-border-subtle rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-amber-500/20">
                  <AlertTriangle size={24} className="text-amber-500" />
                </div>
                <h3 className="text-lg font-bold text-text-primary">{locale === "en" ? "External Purchase" : "Compra Externa"}</h3>
              </div>
              <button onClick={() => setShowConfirm(false)} className="p-1 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                <X size={18} className="text-text-secondary" />
              </button>
            </div>
            <p className="text-text-secondary text-sm leading-relaxed">
              {t("buyWarning")}
            </p>
            <p className="text-xs text-text-secondary/70 font-medium">
              {productName}
            </p>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowConfirm(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-border-subtle text-text-secondary hover:bg-bg-primary transition-all text-sm font-semibold cursor-pointer">
                {locale === "en" ? "Cancel" : "Cancelar"}
              </button>
              <button onClick={confirmRedirect} className="flex-1 px-4 py-2.5 rounded-xl bg-accent-mint text-bg-primary font-bold hover:shadow-neon-mint transition-all text-sm cursor-pointer">
                <ExternalLink size={14} className="inline mr-1.5" />
                {locale === "en" ? "Continue" : "Continuar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
