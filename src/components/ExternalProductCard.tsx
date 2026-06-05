"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, ExternalLink } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import { useTranslations, useLocale } from "next-intl";
import { useFavorites } from "@/hooks/useFavorites";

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

  const hasDiscount = product.original_price && product.original_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.original_price! - product.price) / product.original_price!) * 100)
    : 0;

  const productName = locale === "en" ? product.name_en || product.name_es : product.name_es;

  const handleBuy = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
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
      <Link href={`/productos/${product.slug}`} className="relative aspect-square overflow-hidden bg-bg-primary cursor-pointer block">
        <Image
          src={
            !product.image_url || product.image_url === "/images/placeholder-product.webp"
              ? theme === "dark" ? "/images/placeholder-product-dark.webp" : "/images/placeholder-product-light.webp"
              : product.image_url
          }
          alt={productName}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </Link>
      <div className="p-4 flex flex-col grow">
        <h3 className="font-semibold text-text-primary group-hover:text-accent-mint transition-colors line-clamp-1 mb-2">
          {productName}
        </h3>
        <div className="mt-auto flex items-end justify-between">
          <div className="flex flex-col">
            {hasDiscount && <span className="text-xs text-text-secondary line-through mb-0.5">${product.original_price} MXN</span>}
            <span className="text-lg font-bold text-text-primary font-mono leading-none">${product.price} MXN</span>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <Link href={`/productos/${product.slug}`} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-accent-mint/35 text-accent-mint hover:bg-accent-mint/10 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer">
            {t("viewDetails")}
          </Link>
          <button onClick={handleBuy} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-accent-mint text-bg-primary rounded-xl text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all duration-300 cursor-pointer">
            <ExternalLink size={14} />
            {t("buy")}
          </button>
        </div>
      </div>
    </div>
  );
}
