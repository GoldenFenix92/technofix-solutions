import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Eye, Tag } from "lucide-react";

interface ProductCardProps {
  product: {
    id: number;
    name_es: string;
    name_en: string;
    slug: string;
    price: number;
    original_price?: number | null;
    stock: number;
    image_url?: string | null;
    categories?: {
      name_es: string;
      name_en: string;
    } | null;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const hasDiscount = product.original_price && product.original_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.original_price! - product.price) / product.original_price!) * 100)
    : 0;

  return (
    <div className="group relative bg-bg-secondary/50 backdrop-blur-md border border-border-subtle rounded-2xl overflow-hidden hover:border-border-neon hover:shadow-neon-mint transition-all duration-300 flex flex-col h-full">
      {/* Discount badge */}
      {hasDiscount && (
        <span className="absolute top-3 left-3 z-10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-accent-magenta text-white rounded-full shadow-neon-magenta">
          -{discountPercent}% OFF
        </span>
      )}

      {/* Image container */}
      <div className="relative aspect-square overflow-hidden bg-bg-primary">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name_es}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-text-secondary gap-2">
            <ShoppingBag size={40} className="stroke-[1.5]" />
            <span className="text-xs font-semibold uppercase tracking-wider">Sin Imagen</span>
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-bg-secondary/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
          <Link
            href={`/productos/${product.slug}`}
            className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-105 active:scale-95 transition-all text-xs uppercase tracking-wider cursor-pointer"
          >
            <Eye size={14} />
            Ver Detalles
          </Link>
        </div>
      </div>

      {/* Info container */}
      <div className="p-4 flex flex-col grow">
        {/* Category tag */}
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-text-secondary uppercase tracking-widest mb-1.5">
          <Tag size={10} className="text-accent-mint" />
          <span>{product.categories?.name_es || "General"}</span>
        </div>

        {/* Title */}
        <h3 className="font-semibold text-text-primary group-hover:text-accent-mint transition-colors line-clamp-1 mb-2">
          {product.name_es}
        </h3>

        {/* Pricing & Stock */}
        <div className="mt-auto flex items-end justify-between">
          <div className="flex flex-col">
            {hasDiscount && (
              <span className="text-xs text-text-secondary line-through mb-0.5">
                ${product.original_price}
              </span>
            )}
            <span className="text-lg font-bold text-text-primary font-mono leading-none">
              ${product.price}
            </span>
          </div>

          {/* Stock state */}
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
            product.stock > 0
              ? "bg-accent-mint/10 text-accent-mint border-accent-mint/20"
              : "bg-error/10 text-error border-error/20"
          }`}>
            {product.stock > 0 ? "En Stock" : "Agotado"}
          </span>
        </div>
      </div>
    </div>
  );
}
