"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Package as PackageIcon } from "lucide-react";
import BundleCard from "@/components/BundleCard";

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

interface PaquetesClientProps {
  initialBundles: Bundle[];
  initialCategories: any[];
}

export default function PaquetesClient({
  initialBundles,
  initialCategories,
}: PaquetesClientProps) {
  const t = useTranslations("common");
  const tb = useTranslations("bundle");
  const locale = useLocale();

  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const filteredBundles =
    selectedCategory === null
      ? initialBundles
      : initialBundles.filter((bundle) =>
          bundle.bundle_categories?.some((bc) => bc.category_id === selectedCategory)
        );

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8 transition-all duration-1000">
      <div className="max-w-7xl mx-auto space-y-10">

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
          {initialCategories.map((cat: any) => (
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBundles.map((bundle) => (
              <BundleCard key={bundle.id} bundle={bundle} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}