"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/store/cartStore";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import { ShoppingCart, Package as PackageIcon, ArrowLeft, Layers, Eye } from "lucide-react";
import Link from "next/link";

interface BundleItem {
  product_id: number;
  quantity: number;
  products: {
    name_es: string;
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
}

export default function PaquetesPage() {
  const { addToast } = useToast();
  const { addItem } = useCartStore();
  const { theme } = useTheme();
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchBundles = async () => {
      try {
        // 1. Obtener todos los bundles activos
        const { data: bundlesData, error: bundlesError } = await supabase
          .from("bundles")
          .select("*")
          .eq("active", true);

        if (bundlesError) {
          console.error("Error fetching bundles:", bundlesError);
          setLoading(false);
          return;
        }

        if (bundlesData && bundlesData.length > 0) {
          // 2. Obtener TODOS los bundle_items de una sola vez
          const { data: allItems, error: itemsError } = await supabase
            .from("bundle_items")
            .select("*, products(name_es, price, image_url)")
            .in("bundle_id", bundlesData.map((b) => b.id));

          if (itemsError) {
            console.error("Error fetching items:", itemsError);
            // Dejamos bundles sin items
            setBundles(bundlesData.map((b) => ({ ...b, items: [] })));
          } else {
            // 3. Agrupar items por bundle_id manualmente (rápido en cliente)
            const itemsByBundle = new Map<number, BundleItem[]>();
            (allItems || []).forEach((item: any) => {
              const bid = item.bundle_id;
              if (!itemsByBundle.has(bid)) itemsByBundle.set(bid, []);
              itemsByBundle.get(bid)!.push(item);
            });

            const bundlesWithItems = bundlesData.map((bundle) => ({
              ...bundle,
              items: itemsByBundle.get(bundle.id) || [],
            }));
            setBundles(bundlesWithItems);
          }
        } else {
          setBundles([]);
        }
      } catch (err) {
        console.error("General error loading bundles:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBundles();
  }, [supabase]);

  const handleAddBundleToCart = (bundle: Bundle) => {
    addItem({
      product_id: bundle.id,
      slug: bundle.slug,
      name: bundle.name_es,
      price: bundle.price,
      quantity: 1,
      image_url: bundle.image_url || undefined,
      isBundle: true,
    });
    addToast(`¡Paquete "${bundle.name_es}" agregado al carrito!`, "success");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center py-20 gap-4 transition-all">
        <div className="w-10 h-10 border-3 border-accent-mint border-t-transparent rounded-full animate-spin shadow-neon-mint" />
        <span className="text-text-secondary font-mono text-sm uppercase tracking-widest animate-pulse">
          Cargando paquetes...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8 transition-all duration-1000">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Back navigation & breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/productos"
            className="flex items-center gap-2 text-text-secondary hover:text-accent-mint transition-colors text-sm font-semibold uppercase tracking-wider group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Volver a Productos
          </Link>
        </div>

        {/* Banner Section */}
        <div className="relative rounded-3xl overflow-hidden bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 md:p-12 shadow-lg flex flex-col justify-center min-h-[220px]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-mint/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-magenta/10 rounded-full blur-3xl pointer-events-none" />
          <div className="z-10">
            <h1 className="text-3xl md:text-5xl font-extrabold font-sans text-text-primary tracking-tight mb-2 uppercase">
              PAQUETES <span className="text-accent-mint font-mono text-glow">COMPUESTOS</span>
            </h1>
            <p className="text-text-secondary text-sm md:text-lg max-w-xl">
              Consigue el máximo rendimiento al mejor precio combinando hardware selecto en kits optimizados.
            </p>
          </div>
        </div>

        {/* Catalog grid */}
        {bundles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border-subtle rounded-3xl bg-bg-secondary/10">
            <PackageIcon size={48} className="text-text-secondary/40 mb-4" />
            <h3 className="text-lg font-bold text-text-primary mb-1">Sin paquetes activos</h3>
            <p className="text-text-secondary text-sm">Vuelve a visitarnos pronto para descubrir nuevas promociones.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bundles.map((bundle) => {
              const hasDiscount = bundle.original_price && bundle.original_price > bundle.price;
              const discountPercent = hasDiscount
                ? Math.round(((bundle.original_price! - bundle.price) / bundle.original_price!) * 100)
                : 0;

              return (
                <div
                  key={bundle.id}
                  className="group relative flex flex-col bg-bg-secondary/40 backdrop-blur-md rounded-2xl border border-border-subtle overflow-hidden hover:border-border-neon hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all duration-300"
                >
                  {/* Image Container (Link único, sin div exterior) */}
                  <Link
                    href={`/paquetes/${bundle.slug}`}
                    className="relative aspect-square overflow-hidden bg-bg-primary border-b border-border-subtle cursor-pointer"
                  >
                    <img
                      src={
                        !bundle.image_url ||
                        bundle.image_url === "/images/placeholder-product.png" ||
                        bundle.image_url === "/images/placeholder-product.svg"
                          ? theme === "dark"
                            ? "/images/placeholder-product-dark.jpg"
                            : "/images/placeholder-product-light.png"
                          : bundle.image_url
                      }
                      alt={bundle.name_es}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Badges */}
                    {hasDiscount && (
                      <span className="absolute top-3 left-3 z-10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-accent-magenta text-white rounded-full shadow-neon-magenta">
                        -{discountPercent}% OFF
                      </span>
                    )}
                    <span className="absolute top-3 right-3 z-10 px-2 py-1 text-[10px] font-bold uppercase tracking-widest bg-accent-cyan/15 text-accent-cyan rounded-md border border-accent-cyan/35 flex items-center gap-1 backdrop-blur-sm">
                      <Layers size={10} /> Paquete
                    </span>
                    {/* Overlay "Ver Detalles" */}
                    <div className="absolute inset-0 bg-linear-to-t from-bg-secondary/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                      <span className="flex items-center gap-2 px-4 py-2 bg-accent-mint/90 backdrop-blur-xs text-bg-primary font-bold rounded-xl shadow-neon-mint text-xs uppercase tracking-wider">
                        <Eye size={14} />
                        Ver Detalles
                      </span>
                    </div>
                  </Link>

                  {/* Body Content */}
                  <div className="flex-1 p-6 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-extrabold text-text-primary text-lg font-mono line-clamp-1 group-hover:text-accent-mint transition-colors">
                        {bundle.name_es}
                      </h3>
                      {bundle.description_es && (
                        <p className="text-text-secondary text-xs leading-relaxed line-clamp-2">
                          {bundle.description_es}
                        </p>
                      )}
                    </div>

                    {/* Included Components list */}
                    <div className="bg-bg-primary/50 border border-border-subtle/50 rounded-xl p-3 space-y-2">
                      <span className="text-[10px] uppercase font-extrabold text-text-secondary tracking-widest">
                        Componentes Incluidos:
                      </span>
                      <ul className="space-y-1.5">
                        {bundle.items?.map((item) => (
                          <li
                            key={item.product_id}
                            className="text-xs text-text-primary flex items-center gap-2"
                          >
                            <span className="w-1.5 h-1.5 bg-accent-mint rounded-full shadow-neon-mint" />
                            <span className="font-semibold text-accent-mint">{item.quantity}x</span>
                            <span className="truncate">{item.products?.name_es || `Componente #${item.product_id}`}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Footer pricing & action buttons */}
                    <div className="pt-2 border-t border-border-subtle/40 space-y-3">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-extrabold text-text-primary font-mono">
                          ${bundle.price.toFixed(2)}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs text-text-secondary line-through font-mono">
                            ${bundle.original_price!.toFixed(2)}
                          </span>
                        )}
                      </div>

                      {/* Action buttons (mismo estilo que ProductCard) */}
                      <div className="flex gap-2">
                        <Link
                          href={`/paquetes/${bundle.slug}`}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-accent-mint/35 text-accent-mint hover:bg-accent-mint/10 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer"
                        >
                          <Eye size={14} /> Ver detalles
                        </Link>
                        <button
                          onClick={() => handleAddBundleToCart(bundle)}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-accent-mint text-bg-primary rounded-xl text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all duration-300 cursor-pointer"
                        >
                          <ShoppingCart size={14} /> Agregar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}