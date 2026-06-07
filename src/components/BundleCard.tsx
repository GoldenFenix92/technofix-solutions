"use client";

import { useTranslations, useLocale } from "next-intl";
import { useCartStore } from "@/store/cartStore";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import Image from "next/image";
import { ShoppingCart, Eye, Tag, Layers } from "lucide-react";
import { Link } from "@/i18n/routing";
import { formatPrice } from "@/lib/formatPrice";

interface BundleItem {
  product_id: number;
  quantity: number;
  products: {
    name_es: string;
    name_en: string;
    price: number;
    image_url?: string;
  };
}

interface Bundle {
  id: number;
  name_es: string;
  name_en: string;
  slug: string;
  description_es?: string;
  description_en?: string;
  price: number;
  original_price?: number;
  image_url?: string;
  active: boolean;
  items: BundleItem[];
  bundle_items?: BundleItem[];
  bundle_categories?: Array<{ category_id: number; categories: { name_es: string; name_en: string } | null }>;
}

export default function BundleCard({ bundle }: { bundle: Bundle }) {
  const tb = useTranslations("bundle");
  const locale = useLocale();
  const { addToast } = useToast();
  const { addItem } = useCartStore();
  const { theme } = useTheme();

  const hasDiscount = bundle.original_price && bundle.original_price > bundle.price;
  const discountPercent = hasDiscount
    ? Math.round(((bundle.original_price! - bundle.price) / bundle.original_price!) * 100)
    : 0;
  const description = locale === "en" ? bundle.description_en : bundle.description_es;

  const handleAddBundleToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const bundleName = locale === "en" ? bundle.name_en : bundle.name_es;
    addItem({
      product_id: bundle.id,
      slug: bundle.slug,
      name: bundleName,
      price: bundle.price,
      quantity: 1,
      image_url: bundle.image_url || undefined,
      isBundle: true,
    });
    addToast(
      locale === "en"
        ? `Bundle "${bundleName}" added to cart!`
        : `¡Paquete "${bundleName}" agregado al carrito!`,
      "success"
    );
  };

  return (
    <div className="group relative flex flex-col bg-bg-secondary/40 backdrop-blur-md rounded-2xl border border-border-subtle overflow-hidden hover:border-border-neon hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all duration-300">
      <Link
        href={`/paquetes/${bundle.slug}`}
        className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-bg-primary border-b border-border-subtle cursor-pointer"
      >
        <Image
          src={
            !bundle.image_url || bundle.image_url === "/images/placeholder-product.webp"
              ? theme === "dark"
                ? "/images/placeholder-product-dark.webp"
                : "/images/placeholder-product-light.webp"
              : bundle.image_url
          }
          alt={locale === "en" ? bundle.name_en : bundle.name_es}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="group-hover:scale-105 transition-transform duration-500"
          style={{ objectFit: 'cover' }}
        />
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="self-start px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-accent-magenta text-white rounded-full shadow-neon-magenta">
              -{discountPercent}% OFF
            </span>
          )}
          <span className="self-start px-2 py-1 text-[10px] font-bold uppercase tracking-widest bg-accent-cyan/15 text-accent-cyan rounded-md border border-accent-cyan/35 flex items-center gap-1 backdrop-blur-sm">
            <Layers size={10} /> {tb("bundleTag")}
          </span>
        </div>
        <div className="absolute inset-0 bg-linear-to-t from-bg-secondary/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
          <span className="flex items-center gap-2 px-4 py-2 bg-accent-mint/90 backdrop-blur-xs text-bg-primary font-bold rounded-xl shadow-neon-mint text-xs uppercase tracking-wider">
            <Eye size={14} />
            {tb("viewDetails")}
          </span>
        </div>
      </Link>

      <div className="flex-1 p-6 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5 items-center mb-1 text-[9px] font-bold text-text-secondary uppercase tracking-wider">
            <Tag size={10} className="text-accent-mint shrink-0" />
            {bundle.bundle_categories && bundle.bundle_categories.length > 0
              ? bundle.bundle_categories
                  .filter((bc) => bc.categories !== null)
                  .map((bc, idx) => (
                    <span
                      key={idx}
                      className="bg-bg-primary/60 border border-border-subtle/50 px-1.5 py-0.5 rounded-md leading-none"
                    >
                      {locale === "en"
                        ? bc.categories!.name_en || bc.categories!.name_es
                        : bc.categories!.name_es}
                    </span>
                  ))
              : null}
            {bundle.bundle_categories &&
              bundle.bundle_categories.length > 0 &&
              bundle.bundle_categories.every((bc) => bc.categories === null) && (
                <span className="bg-bg-primary/60 border border-border-subtle/50 px-1.5 py-0.5 rounded-md leading-none">
                  {tb("bundleTag")}
                </span>
              )}
            {(!bundle.bundle_categories || bundle.bundle_categories.length === 0) && (
              <span className="bg-bg-primary/60 border border-border-subtle/50 px-1.5 py-0.5 rounded-md leading-none">
                {tb("bundleTag")}
              </span>
            )}
          </div>
          <h3 className="font-extrabold text-text-primary text-lg font-mono line-clamp-1 group-hover:text-accent-mint transition-colors">
            {locale === "en" ? bundle.name_en : bundle.name_es}
          </h3>
          {description && (
            <p className="text-text-secondary text-xs leading-relaxed line-clamp-2">
              {description}
            </p>
          )}
        </div>

        <div className="bg-bg-primary/50 border border-border-subtle/50 rounded-xl p-3 space-y-2">
          <span className="text-[10px] uppercase font-extrabold text-text-secondary tracking-widest">
            {tb("includedProducts")}:
          </span>
          <ul className="space-y-1.5">
            {(bundle.bundle_items || bundle.items)?.map((item, idx) => (
              <li key={`${item.product_id}-${idx}`} className="text-xs text-text-primary flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-accent-mint rounded-full shadow-neon-mint" />
                <span className="font-semibold text-accent-mint">{item.quantity}x</span>
                <span className="truncate">
                  {locale === "en"
                    ? item.products?.name_en || item.products?.name_es
                    : item.products?.name_es || `Componente #${item.product_id}`}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-2 border-t border-border-subtle/40 space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-text-primary font-mono">
              {formatPrice(bundle.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-text-secondary line-through font-mono">
                {formatPrice(bundle.original_price)}
              </span>
            )}
          </div>

          <div className="flex gap-2">
            <Link
              href={`/paquetes/${bundle.slug}`}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-accent-mint/35 text-accent-mint hover:bg-accent-mint/10 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer"
            >
              <Eye size={14} /> {tb("viewDetails")}
            </Link>
            <button
              onClick={handleAddBundleToCart}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-accent-mint text-bg-primary rounded-xl text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all duration-300 cursor-pointer"
            >
              <ShoppingCart size={14} /> {tb("addToCart")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
