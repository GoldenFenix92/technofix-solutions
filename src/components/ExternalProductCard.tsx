"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";
import Image from "next/image";
import { Heart, ExternalLink, AlertTriangle, X, Eye } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import { useTranslations, useLocale } from "next-intl";
import { useFavorites } from "@/hooks/useFavorites";
import { formatPrice } from "@/lib/formatPrice";

interface ExternalProductCardProps {
  product: {
    id: number;
    name_es: string;
    name_en: string;
    slug: string;
    price: number;
    original_price?: number | null;
    image_url?: string | null;
    external_url: string;
  };
}

export default function ExternalProductCard({ product }: ExternalProductCardProps) {
  const t = useTranslations("common");
  const locale = useLocale();
  const { addToast } = useToast();
  const { theme } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [showConfirm, setShowConfirm] = useState(false);

  const hasDiscount = product.original_price && product.original_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.original_price! - product.price) / product.original_price!) * 100)
    : 0;

  const productName = locale === "en" ? product.name_en || product.name_es : product.name_es;

  const handleBuyClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowConfirm(true);
  };

  const confirmRedirect = () => {
    setShowConfirm(false);
    addToast(t("buyExternalWarning"), "info");
    window.open(product.external_url, "_blank", "noopener,noreferrer");
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product.id);
    if (isFavorite(product.id)) {
      addToast(t("removeFromFavorites"), "info");
    } else {
      addToast(t("addToFavorites"), "success");
    }
  };

  return (
    <>
      <div className="group relative bg-bg-secondary/50 backdrop-blur-md border border-border-subtle rounded-2xl overflow-hidden hover:border-border-neon hover:shadow-neon-mint transition-all duration-300 flex flex-col h-full">
        {hasDiscount && (
          <span className="absolute top-3 left-3 z-10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-accent-magenta text-white rounded-full shadow-neon-magenta">
            -{discountPercent}% OFF
          </span>
        )}
        <button
          onClick={handleToggleFavorite}
          className="absolute top-3 right-3 z-10 p-2 rounded-full bg-bg-primary/60 backdrop-blur-sm border border-border-subtle hover:border-accent-mint transition-all cursor-pointer"
          aria-label={isFavorite(product.id) ? t("removeFromFavorites") : t("addToFavorites")}
        >
          <Heart
            size={16}
            className={isFavorite(product.id) ? "fill-accent-magenta text-accent-magenta" : "text-text-secondary"}
          />
        </button>
        <Link href={`/productos/${product.slug}`} className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-bg-primary cursor-pointer block">
          <Image
            src={
              !product.image_url || product.image_url === "/images/placeholder-product.webp"
                ? theme === "dark" ? "/images/placeholder-product-dark.webp" : "/images/placeholder-product-light.webp"
                : product.image_url
            }
            alt={productName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="group-hover:scale-105 transition-transform duration-500"
            style={{ objectFit: 'cover' }}
          />
          <div className="absolute inset-0 bg-linear-to-t from-bg-secondary/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
            <span className="flex items-center gap-2 px-4 py-2 bg-accent-mint/90 backdrop-blur-xs text-bg-primary font-bold rounded-xl shadow-neon-mint text-xs uppercase tracking-wider">
              <Eye size={14} /> {t("viewDetails")}
            </span>
          </div>
        </Link>
        <div className="p-4 flex flex-col grow">
          <h3 className="font-semibold text-text-primary group-hover:text-accent-mint transition-colors line-clamp-1 mb-2">
            {productName}
          </h3>
          <div className="mt-auto flex items-end justify-between">
            <div className="flex flex-col">
              {hasDiscount && <span className="text-xs text-text-secondary line-through mb-0.5">{formatPrice(product.original_price)}</span>}
              <span className="text-lg font-bold text-text-primary font-mono leading-none">{formatPrice(product.price)}</span>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Link href={`/productos/${product.slug}`} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-accent-mint/35 text-accent-mint hover:bg-accent-mint/10 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer">
              {t("viewDetails")}
            </Link>
            <button onClick={handleBuyClick} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-accent-mint text-bg-primary rounded-xl text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all duration-300 cursor-pointer">
              <ExternalLink size={14} />
              {t("buy")}
            </button>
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
              {t("buyExternalWarning")}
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
    </>
  );
}
