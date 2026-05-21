import Link from "next/link";
import Image from "next/image";
import { Eye, Tag, ShoppingCart } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";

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
  const { addItem } = useCartStore();
  const { addToast } = useToast();
  const { theme } = useTheme();

  const hasDiscount = product.original_price && product.original_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.original_price! - product.price) / product.original_price!) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      product_id: product.id,
      slug: product.slug,
      name: product.name_es,
      price: product.price,
      quantity: 1,
      image_url: product.image_url || undefined,
    });
    addToast(`"${product.name_es}" agregado al carrito`, "success");
  };

  return (
    <div className="group relative bg-bg-secondary/50 backdrop-blur-md border border-border-subtle rounded-2xl overflow-hidden hover:border-border-neon hover:shadow-neon-mint transition-all duration-300 flex flex-col h-full">
      {/* Discount badge */}
      {hasDiscount && (
        <span className="absolute top-3 left-3 z-10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-accent-magenta text-white rounded-full shadow-neon-magenta">
          -{discountPercent}% OFF
        </span>
      )}

      {/* Image container */}
      <Link href={`/productos/${product.slug}`} className="relative aspect-square overflow-hidden bg-bg-primary cursor-pointer block">
        <Image
          src={
            !product.image_url ||
            product.image_url === "/images/placeholder-product.png" ||
            product.image_url === "/images/placeholder-product.svg"
              ? theme === "dark"
                ? "/images/placeholder-product-dark.jpg"
                : "/images/placeholder-product-light.png"
              : product.image_url
          }
          alt={product.name_es}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-linear-to-t from-bg-secondary/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
          <span className="flex items-center gap-2 px-4 py-2 bg-accent-mint/90 backdrop-blur-xs text-bg-primary font-bold rounded-xl shadow-neon-mint text-xs uppercase tracking-wider">
            <Eye size={14} />
            Ver Detalles
          </span>
        </div>
      </Link>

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

        {/* Action buttons */}
        <div className="flex gap-2 mt-4">
          <Link
            href={`/productos/${product.slug}`}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-accent-mint/35 text-accent-mint hover:bg-accent-mint/10 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer"
          >
            <Eye size={14} /> Ver detalles
          </Link>
          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-accent-mint disabled:bg-bg-primary disabled:text-text-secondary disabled:border-border-subtle disabled:shadow-none text-bg-primary rounded-xl text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all duration-300 cursor-pointer"
          >
            <ShoppingCart size={14} /> Agregar
          </button>
        </div>
      </div>
    </div>
  );
}
