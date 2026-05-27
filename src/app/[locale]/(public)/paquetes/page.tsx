"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/store/cartStore";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import { ShoppingCart, Package as PackageIcon, ArrowLeft, Layers, Eye, Tag } from "lucide-react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";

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
  bundle_categories?: Array<{ category_id: number; categories: { name_es: string; name_en: string } | null }>;
}

export default function PaquetesPage() {
  const t = useTranslations("common");
  const tb = useTranslations("bundle");
  const locale = useLocale();
  const { addToast } = useToast();
  const { addItem } = useCartStore();
  const { theme } = useTheme();
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    let cancelled = false;
    let retryCount = 0;
    const maxRetries = 3;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Cargar categorías (no crítico, puede fallar)
        const { data: cats, error: catsError } = await supabase
          .from("categories")
          .select("*")
          .order("id", { ascending: true });

        if (!cancelled) {
          if (catsError) {
            console.warn("Error cargando categorías:", catsError);
            setCategories([]);
          } else {
            setCategories(cats || []);
          }
        }

        // Cargar paquetes activos con sus categorías (incluyendo las que pueden ser null)
        const { data: bundlesData, error: bundlesError } = await supabase
          .from("bundles")
          .select("*, bundle_categories(category_id, categories(name_es, name_en))")
          .eq("active", true)
          .order("id", { ascending: true });

        if (bundlesError) {
          if (
            retryCount < maxRetries &&
            (bundlesError.message?.includes("timeout") ||
              bundlesError.message?.includes("fetch") ||
              bundlesError.code === "PGRST301")
          ) {
            retryCount++;
            console.warn(`Reintentando carga de paquetes (${retryCount}/${maxRetries})...`);
            await new Promise((resolve) => setTimeout(resolve, 1000 * retryCount));
            return fetchData();
          }

          console.error("Error fatal cargando paquetes:", bundlesError);
          if (!cancelled) {
            setError("No pudimos cargar los paquetes. Intenta recargar la página.");
            setBundles([]);
            setLoading(false);
          }
          return;
        }

        if (!bundlesData || bundlesData.length === 0) {
          if (!cancelled) {
            setBundles([]);
            setLoading(false);
          }
          return;
        }

        // Cargar items de los paquetes
        const bundleIds = bundlesData.map((b) => b.id);
        const { data: allItems, error: itemsError } = await supabase
          .from("bundle_items")
          .select("*, products(name_es, price, image_url)")
          .in("bundle_id", bundleIds);

        if (!cancelled) {
          if (itemsError) {
            console.warn("Error cargando items de paquetes:", itemsError);
            setBundles(bundlesData.map((b) => ({ ...b, items: [] })));
          } else {
            const itemsByBundle = new Map<number, BundleItem[]>();
            (allItems || []).forEach((item: any) => {
              const bid = item.bundle_id;
              if (!itemsByBundle.has(bid)) itemsByBundle.set(bid, []);
              itemsByBundle.get(bid)!.push(item);
            });

            setBundles(
              bundlesData.map((bundle) => ({
                ...bundle,
                items: itemsByBundle.get(bundle.id) || [],
              }))
            );
          }
          setLoading(false);
        }
      } catch (err) {
        console.error("Error inesperado en paquetes:", err);
        if (!cancelled) {
          setError("Ocurrió un error inesperado. Por favor, recarga la página.");
          setBundles([]);
          setLoading(false);
        }
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [supabase]);

  const filteredBundles =
    selectedCategory === null
      ? bundles
      : bundles.filter((bundle) =>
          bundle.bundle_categories?.some((bc) => bc.category_id === selectedCategory)
        );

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

  // Estado de error
  if (error) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center py-20 gap-4">
        <PackageIcon size={48} className="text-accent-magenta/60 mb-2" />
        <p className="text-text-primary font-mono text-lg">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all font-bold"
        >
          {tb("retry") || "Recargar página"}
        </button>
      </div>
    );
  }

  // Estado de carga
  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center py-20 gap-4">
        <div className="w-10 h-10 border-3 border-accent-mint border-t-transparent rounded-full animate-spin shadow-neon-mint" />
        <span className="text-text-secondary font-mono text-sm uppercase tracking-widest animate-pulse">
          {tb("loadingBundles")}
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8 transition-all duration-1000">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="flex items-center justify-between">
          <Link
            href="/productos"
            className="flex items-center gap-2 text-text-secondary hover:text-accent-mint transition-colors text-sm font-semibold uppercase tracking-wider group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            {tb("backToBundles")}
          </Link>
        </div>

        {/* Banner */}
        <div className="relative rounded-3xl overflow-hidden bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 md:p-12 shadow-lg flex flex-col justify-center min-h-[220px]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-mint/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-magenta/10 rounded-full blur-3xl pointer-events-none" />
          <div className="z-10">
            <h1 className="text-3xl md:text-5xl font-extrabold font-sans text-text-primary tracking-tight mb-2 uppercase">
              {t("bundles")}{" "}
              <span className="text-accent-mint font-mono text-glow">{t("bundles")}</span>
            </h1>
            <p className="text-text-secondary text-sm md:text-lg max-w-xl">{tb("bannerDesc")}</p>
          </div>
        </div>

        {/* Filtros de categoría */}
        <div className="flex items-center gap-3 overflow-x-auto py-4 px-3 -mx-3 scrollbar-none">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer whitespace-nowrap ${
              selectedCategory === null
                ? "bg-accent-mint text-bg-primary border-accent-mint hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-105"
                : "bg-bg-secondary border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-neon"
            }`}
          >
            {t("all")}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === cat.id
                  ? "bg-accent-mint text-bg-primary border-accent-mint hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-105"
                  : "bg-bg-secondary border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-neon"
              }`}
            >
              {locale === "en" ? cat.name_en : cat.name_es}
            </button>
          ))}
        </div>

        {filteredBundles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border-subtle rounded-3xl bg-bg-secondary/10">
            <PackageIcon size={48} className="text-text-secondary/40 mb-4" />
            <h3 className="text-lg font-bold text-text-primary mb-1">{tb("notFound")}</h3>
            <p className="text-text-secondary text-sm">{t("noBundles")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBundles.map((bundle) => {
              const hasDiscount =
                bundle.original_price && bundle.original_price > bundle.price;
              const discountPercent = hasDiscount
                ? Math.round(
                    ((bundle.original_price! - bundle.price) / bundle.original_price!) * 100
                  )
                : 0;
              const description =
                locale === "en" ? bundle.description_en : bundle.description_es;

              return (
                <div
                  key={bundle.id}
                  className="group relative flex flex-col bg-bg-secondary/40 backdrop-blur-md rounded-2xl border border-border-subtle overflow-hidden hover:border-border-neon hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all duration-300"
                >
                  <Link
                    href={`/paquetes/${bundle.slug}`}
                    className="relative aspect-square overflow-hidden bg-bg-primary border-b border-border-subtle cursor-pointer"
                  >
                    <img
                      src={
                        !bundle.image_url ||
                        bundle.image_url === "/images/placeholder-product.webp" ||
                        bundle.image_url === "/images/placeholder-product.webp"
                          ? theme === "dark"
                            ? "/images/placeholder-product-dark.webp"
                            : "/images/placeholder-product-light.webp"
                          : bundle.image_url
                      }
                      alt={bundle.name_es}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {hasDiscount && (
                      <span className="absolute top-3 left-3 z-10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-accent-magenta text-white rounded-full shadow-neon-magenta">
                        -{discountPercent}% OFF
                      </span>
                    )}
                    <span className="absolute top-3 right-3 z-10 px-2 py-1 text-[10px] font-bold uppercase tracking-widest bg-accent-cyan/15 text-accent-cyan rounded-md border border-accent-cyan/35 flex items-center gap-1 backdrop-blur-sm">
                      <Layers size={10} /> {tb("bundleTag")}
                    </span>
                    <div className="absolute inset-0 bg-linear-to-t from-bg-secondary/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                      <span className="flex items-center gap-2 px-4 py-2 bg-accent-mint/90 backdrop-blur-xs text-bg-primary font-bold rounded-xl shadow-neon-mint text-xs uppercase tracking-wider">
                        <Eye size={14} />
                        {tb("viewDetails")}
                      </span>
                    </div>
                  </Link>

                  <div className="flex-1 p-6 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      {/* 🔧 AQUÍ LA CORRECCIÓN: protección contra bc.categories null */}
                      <div className="flex flex-wrap gap-1.5 items-center mb-1 text-[9px] font-bold text-text-secondary uppercase tracking-wider">
                        <Tag size={10} className="text-accent-mint shrink-0" />
                        {bundle.bundle_categories && bundle.bundle_categories.length > 0
                          ? bundle.bundle_categories
                              .filter((bc) => bc.categories !== null) // ✅ Filtra los que tengan categories null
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
                        {bundle.name_es}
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
                        {bundle.items?.map((item) => (
                          <li
                            key={item.product_id}
                            className="text-xs text-text-primary flex items-center gap-2"
                          >
                            <span className="w-1.5 h-1.5 bg-accent-mint rounded-full shadow-neon-mint" />
                            <span className="font-semibold text-accent-mint">
                              {item.quantity}x
                            </span>
                            <span className="truncate">
                              {item.products?.name_es || `Componente #${item.product_id}`}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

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

                      <div className="flex gap-2">
                        <Link
                          href={`/paquetes/${bundle.slug}`}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-accent-mint/35 text-accent-mint hover:bg-accent-mint/10 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer"
                        >
                          <Eye size={14} /> {tb("viewDetails")}
                        </Link>
                        <button
                          onClick={() => handleAddBundleToCart(bundle)}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-accent-mint text-bg-primary rounded-xl text-xs font-bold uppercase tracking-wider hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all duration-300 cursor-pointer"
                        >
                          <ShoppingCart size={14} /> {tb("addToCart")}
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