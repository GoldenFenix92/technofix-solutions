"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import ServiceCard from "@/components/ServiceCard";
import BundleCard from "@/components/BundleCard";
import ExternalProductCard from "@/components/ExternalProductCard";
import { Sparkles, Package, Layers, Globe, Cpu } from "lucide-react";

interface Product {
  id: number;
  name_es: string;
  name_en: string;
  slug: string;
  price: number;
  original_price?: number | null;
  stock: number;
  image_url?: string | null;
  category_id?: number | null;
  categories?: { name_es: string; name_en: string } | null;
  active: boolean;
  has_variations?: boolean;
}

type FilterTab = "all" | "services" | "bundles" | "external";

export default function PromocionesClient({
  initialProducts,
  initialBundles = [],
  initialExternal = [],
}: {
  initialProducts: Product[];
  initialBundles: any[];
  initialExternal: any[];
}) {
  const t = useTranslations("promo");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");

  const totalPromos = initialProducts.length + initialBundles.length + initialExternal.length;

  const filteredProducts = activeFilter === "all" || activeFilter === "services" ? initialProducts : [];
  const filteredBundles = activeFilter === "all" || activeFilter === "bundles" ? initialBundles : [];
  const filteredExternal = activeFilter === "all" || activeFilter === "external" ? initialExternal : [];

  const tabs: { key: FilterTab; label: string; icon: typeof Cpu; count: number }[] = [
    { key: "all", label: locale === "en" ? "All" : "Todos", icon: Sparkles, count: totalPromos },
    { key: "services", label: tc("services"), icon: Cpu, count: initialProducts.length },
    { key: "bundles", label: tc("bundles"), icon: Layers, count: initialBundles.length },
    { key: "external", label: tc("products"), icon: Globe, count: initialExternal.length },
  ];

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Banner */}
        <div className="relative rounded-3xl overflow-hidden bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 md:p-12 shadow-lg flex flex-col justify-center min-h-[220px]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-magenta/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-mint/10 rounded-full blur-3xl pointer-events-none" />
          <h1 className="text-3xl md:text-5xl font-extrabold font-sans text-text-primary tracking-tight mb-2">
            {t("bannerTitle")}{" "}
            <span className="text-accent-magenta font-mono text-glow">
              {t("bannerTitle")}
            </span>
          </h1>
          <p className="text-text-secondary text-sm md:text-lg max-w-xl">
            {t("bannerDesc")}
          </p>
        </div>

        {/* Filter tabs */}
        {totalPromos > 0 && (
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveFilter(tab.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  activeFilter === tab.key
                    ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                    : "bg-bg-secondary/50 border border-border-subtle text-text-secondary hover:border-accent-mint/50 hover:text-text-primary"
                }`}
              >
                <tab.icon size={14} />
                {tab.label}
                <span className={`ml-1 px-1.5 py-0.5 rounded text-[10px] ${
                  activeFilter === tab.key ? "bg-bg-primary/20 text-bg-primary" : "bg-bg-primary text-text-secondary"
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Promo grid */}
        {totalPromos === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border-subtle rounded-3xl bg-bg-secondary/10">
            <Sparkles size={48} className="text-text-secondary/40 mb-4" />
            <h3 className="text-lg font-bold text-text-primary mb-1">
              {t("noPromosTitle")}
            </h3>
            <p className="text-text-secondary text-sm">{t("noPromosDesc")}</p>
          </div>
        ) : (
          <div className="space-y-12">
            {filteredProducts.length > 0 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold font-mono text-text-primary border-b border-border-subtle pb-2 flex items-center gap-2">
                  <Package size={20} className="text-accent-mint" /> {tc("services")}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredProducts.map((product: Product) => (
                    <ServiceCard key={`prod-${product.id}`} product={product} />
                  ))}
                </div>
              </div>
            )}

            {filteredBundles.length > 0 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold font-mono text-text-primary border-b border-border-subtle pb-2 flex items-center gap-2">
                  <Layers size={20} className="text-accent-magenta" /> {tc("bundles")}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredBundles.map((bundle: any) => (
                    <BundleCard key={`bundle-${bundle.id}`} bundle={bundle} />
                  ))}
                </div>
              </div>
            )}

            {filteredExternal.length > 0 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold font-mono text-text-primary border-b border-border-subtle pb-2 flex items-center gap-2">
                  <Globe size={20} className="text-accent-cyan" /> {tc("products")}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredExternal.map((ext: any) => (
                    <ExternalProductCard key={`ext-${ext.id}`} product={ext} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}