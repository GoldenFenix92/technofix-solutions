"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import ExternalProductCard from "@/components/ExternalProductCard";
import { Search, SlidersHorizontal, ArrowUpDown } from "lucide-react";

interface Product {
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
  initialProducts: Product[];
}

export default function ExternalProductsCatalogClient({
  initialProducts,
}: ExternalProductsCatalogClientProps) {
  const t = useTranslations("common");
  const tc = useTranslations("externalProductsCatalog");

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc">("newest");

  const filteredProducts = initialProducts
    .filter((product) => {
      const matchesSearch =
        product.name_es.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.name_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.slug.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      return b.id - a.id;
    });

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="relative rounded-3xl overflow-hidden bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 md:p-12 shadow-lg flex flex-col justify-center min-h-[220px]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-mint/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-magenta/10 rounded-full blur-3xl pointer-events-none" />
          <h1 className="text-3xl md:text-5xl font-extrabold font-sans text-text-primary tracking-tight mb-2">
            {tc("bannerTitle")}
          </h1>
          <p className="text-text-secondary text-sm md:text-lg max-w-xl">{tc("bannerDesc")}</p>
        </div>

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

        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border-subtle rounded-3xl bg-bg-secondary/10">
            <SlidersHorizontal size={48} className="text-text-secondary/40 mb-4 animate-bounce" />
            <h3 className="text-lg font-bold text-text-primary mb-1">{t("noMatches")}</h3>
            <p className="text-text-secondary text-sm">{t("noMatchesDesc")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ExternalProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
