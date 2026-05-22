"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import ProductCard from "@/components/ProductCard";
import { Sparkles } from "lucide-react";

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
}

export default function PromocionesClient({ initialProducts }: { initialProducts: Product[] }) {
  const t = useTranslations("promo");
  const tc = useTranslations("common");
  const [products] = useState<Product[]>(initialProducts);
  const [simulatedLoading, setSimulatedLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setSimulatedLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (simulatedLoading) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center py-20 gap-4 transition-all duration-1000">
        <div className="w-10 h-10 border-3 border-accent-magenta border-t-transparent rounded-full animate-spin shadow-neon-magenta" />
        <span className="text-text-secondary font-mono text-sm uppercase tracking-widest animate-pulse">
          {tc("loadingPromos")}
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8 transition-all duration-1000">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Banner */}
        <div className="relative rounded-3xl overflow-hidden bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 md:p-12 shadow-lg flex flex-col justify-center min-h-[220px] transition-all duration-1000">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-magenta/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-mint/10 rounded-full blur-3xl pointer-events-none" />
          <h1 className="text-3xl md:text-5xl font-extrabold font-sans text-text-primary tracking-tight mb-2">
            {t("bannerTitle")} <span className="text-accent-magenta font-mono text-glow">{t("bannerTitle")}</span>
          </h1>
          <p className="text-text-secondary text-sm md:text-lg max-w-xl">
            {t("bannerDesc")}
          </p>
        </div>

        {/* Promo grid */}
        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border-subtle rounded-3xl bg-bg-secondary/10">
            <Sparkles size={48} className="text-text-secondary/40 mb-4" />
            <h3 className="text-lg font-bold text-text-primary mb-1">{t("noPromosTitle")}</h3>
            <p className="text-text-secondary text-sm">{t("noPromosDesc")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}