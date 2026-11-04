"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import ExternalProductCard from "@/components/ExternalProductCard";
import ServiceCard from "@/components/ServiceCard";
import { Search, SlidersHorizontal, ArrowUpDown, Store, ExternalLink, ShieldCheck } from "lucide-react";

interface LocalProduct {
  id: number;
  name_es: string;
  name_en: string;
  slug: string;
  price: number;
  original_price?: number | null;
  stock: number;
  image_url?: string | null;
  categories?: { name_es: string; name_en: string } | null;
  product_categories?: Array<{ category_id: number; categories: { name_es: string; name_en: string } }> | null;
  active: boolean;
  has_variations?: boolean;
  item_type?: string;
}

interface ExternalProduct {
  id: number;
  name_es: string;
  name_en: string;
  slug: string;
  price: number;
  original_price?: number | null;
  image_url?: string | null;
  external_url: string;
  active: boolean;
}

interface ExternalProductsCatalogClientProps {
  initialLocalProducts?: LocalProduct[];
  initialProducts: ExternalProduct[];
}

export default function ExternalProductsCatalogClient({
  initialLocalProducts = [],
  initialProducts,
}: ExternalProductsCatalogClientProps) {
  const t = useTranslations("common");
  const tc = useTranslations("externalProductsCatalog");

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc">("newest");

  const filterAndSort = <T extends { id: number; name_es: string; name_en: string; slug: string; price: number }>(
    list: T[]
  ) =>
    list
      .filter((product) => {
        const q = searchQuery.toLowerCase();
        return (
          product.name_es.toLowerCase().includes(q) ||
          product.name_en.toLowerCase().includes(q) ||
          product.slug.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        return b.id - a.id;
      });

  const filteredLocalProducts = filterAndSort(initialLocalProducts);
  const filteredExternalProducts = filterAndSort(initialProducts);
  const totalResults = filteredLocalProducts.length + filteredExternalProducts.length;

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Banner */}
        <div className="relative rounded-3xl overflow-hidden bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 md:p-12 shadow-lg flex flex-col justify-center min-h-[220px]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-mint/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-magenta/10 rounded-full blur-3xl pointer-events-none" />
          <h1 className="text-3xl md:text-5xl font-extrabold font-sans text-text-primary tracking-tight mb-2">
            {tc("bannerTitle")}
          </h1>
          <p className="text-text-secondary text-sm md:text-lg max-w-xl">{tc("bannerDesc")}</p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-bg-secondary/20 p-4 rounded-2xl border border-border-subtle/55">
          <div className="relative grow max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-secondary">
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder={t("search")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-bg-secondary border border-border-subtle rounded-xl text-text-primary text-sm focus:border-accent-mint focus:outline-none transition-all placeholder:text-text-secondary/50"
            />
          </div>
          <div className="flex items-center gap-2">
            <ArrowUpDown size={16} className="text-text-secondary" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-bg-secondary border border-border-subtle rounded-xl py-2 px-3 text-sm text-text-primary focus:border-accent-mint focus:outline-none outline-none cursor-pointer font-medium"
            >
              <option value="newest">{t("sortNewest")}</option>
              <option value="price-asc">{t("sortPriceAsc")}</option>
              <option value="price-desc">{t("sortPriceDesc")}</option>
            </select>
          </div>
        </div>

        {totalResults === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border-subtle rounded-3xl bg-bg-secondary/10">
            <SlidersHorizontal size={48} className="text-text-secondary/40 mb-4 animate-bounce" />
            <h3 className="text-lg font-bold text-text-primary mb-1">{t("noMatches")}</h3>
            <p className="text-text-secondary text-sm">{t("noMatchesDesc")}</p>
          </div>
        ) : (
          <div className="space-y-14">
            {/* Sección 1: Productos Vendidos desde TechnoFix Solutions */}
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-accent-mint/30 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-accent-mint/15 border border-accent-mint/30 text-accent-mint shadow-neon-mint">
                    <Store size={22} />
                  </div>
                  <div>
                    <h2 className="text-xl md:text-2xl font-extrabold font-mono text-text-primary tracking-tight">
                      {tc("localSectionTitle")}
                    </h2>
                    <p className="text-xs sm:text-sm text-text-secondary">
                      {tc("localSectionSubtitle")}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-accent-mint/10 text-accent-mint border border-accent-mint/30 w-fit">
                  <ShieldCheck size={14} />
                  {tc("localPaymentBadge")}
                </span>
              </div>

              {filteredLocalProducts.length === 0 ? (
                <div className="py-10 text-center border border-dashed border-border-subtle rounded-2xl bg-bg-secondary/10 text-text-secondary text-sm">
                  {tc("noLocalProducts")}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredLocalProducts.map((product) => (
                    <ServiceCard
                      key={`local-${product.id}`}
                      product={product}
                      basePath="/productos"
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Separador Alusivo entre Productos TechnoFix y Productos de Tiendas Externas */}
            <div className="relative py-4 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-dashed border-border-subtle" />
              </div>
              <div className="relative z-10 px-6 py-2.5 rounded-full bg-bg-secondary border border-accent-cyan/40 shadow-lg flex items-center gap-2.5 text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-accent-cyan">
                <ExternalLink size={15} />
                <span>{tc("separatorLabel")}</span>
              </div>
            </div>

            {/* Sección 2: Productos de Tiendas Externas */}
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-accent-cyan/30 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-accent-cyan/15 border border-accent-cyan/30 text-accent-cyan">
                    <ExternalLink size={22} />
                  </div>
                  <div>
                    <h2 className="text-xl md:text-2xl font-extrabold font-mono text-text-primary tracking-tight">
                      {tc("externalSectionTitle")}
                    </h2>
                    <p className="text-xs sm:text-sm text-text-secondary">
                      {tc("externalSectionSubtitle")}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/30 w-fit">
                  {tc("externalPartnerBadge")}
                </span>
              </div>

              {filteredExternalProducts.length === 0 ? (
                <div className="py-10 text-center border border-dashed border-border-subtle rounded-2xl bg-bg-secondary/10 text-text-secondary text-sm">
                  {tc("noExternalProducts")}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredExternalProducts.map((product) => (
                    <ExternalProductCard key={`ext-${product.id}`} product={product} />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
