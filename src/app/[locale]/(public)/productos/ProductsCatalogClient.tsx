"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { Search, SlidersHorizontal, ArrowUpDown } from "lucide-react";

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
  categories?: {
    name_es: string;
    name_en: string;
  } | null;
  active: boolean;
}

interface Category {
  id: number;
  name_es: string;
  name_en: string;
}

interface ProductsCatalogClientProps {
  initialProducts: Product[];
  initialCategories: Category[];
}

export default function ProductsCatalogClient({
  initialProducts,
  initialCategories,
}: ProductsCatalogClientProps) {
  const [products] = useState<Product[]>(initialProducts);
  const [categories] = useState<Category[]>(initialCategories);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc">("newest");
  const [simulatedLoading, setSimulatedLoading] = useState(true);

  // 1.5 Seconds simulated load sequence for visual immersion
  useEffect(() => {
    const timer = setTimeout(() => setSimulatedLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  // Filtering & Sorting logic
  const filteredProducts = products
    .filter((product) => {
      const matchesSearch =
        product.name_es.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.name_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.slug.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === null || product.category_id === selectedCategory;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      return b.id - a.id;
    });

  if (simulatedLoading) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center py-20 gap-4 transition-all duration-1000">
        <div className="w-10 h-10 border-3 border-accent-mint border-t-transparent rounded-full animate-spin shadow-neon-mint" />
        <span className="text-text-secondary font-mono text-sm uppercase tracking-widest animate-pulse">
          Cargando catálogo...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8 transition-all duration-1000">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Banner Section */}
        <div className="relative rounded-3xl overflow-hidden bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 md:p-12 shadow-lg flex flex-col justify-center min-h-[220px] transition-all duration-1000">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-mint/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-magenta/10 rounded-full blur-3xl pointer-events-none" />
          <h1 className="text-3xl md:text-5xl font-extrabold font-sans text-text-primary tracking-tight mb-2">
            CATÁLOGO <span className="text-accent-mint font-mono text-glow">TECNOLÓGICO</span>
          </h1>
          <p className="text-text-secondary text-sm md:text-lg max-w-xl">
            Explora las mejores soluciones y componentes del mercado con un estilo Cyberpunk inigualable.
          </p>
        </div>

        {/* Filters and Controls */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-bg-secondary/20 p-4 rounded-2xl border border-border-subtle/55 transition-all duration-1000">
          {/* Search bar */}
          <div className="relative grow max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-secondary">
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Buscar componentes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-bg-secondary border border-border-subtle rounded-xl text-text-primary text-sm focus:border-accent-mint focus:outline-none transition-all placeholder:text-text-secondary/50"
            />
          </div>

          {/* Sorting control */}
          <div className="flex items-center gap-2">
            <ArrowUpDown size={16} className="text-text-secondary" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-bg-secondary border border-border-subtle rounded-xl py-2 px-3 text-sm text-text-primary focus:border-accent-mint focus:outline-none outline-none cursor-pointer font-medium"
            >
              <option value="newest">Más Recientes</option>
              <option value="price-asc">Precio: Menor a Mayor</option>
              <option value="price-desc">Precio: Mayor a Menor</option>
            </select>
          </div>
        </div>

        {/* Category Filters Bar - py-4 and px-3 prevent shadow clipping on zoom and scaling */}
        <div className="flex items-center gap-3 overflow-x-auto py-4 px-3 -mx-3 scrollbar-none">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer whitespace-nowrap ${
              selectedCategory === null
                ? "bg-accent-mint text-bg-primary border-accent-mint hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-105"
                : "bg-bg-secondary border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-neon"
            }`}
          >
            Todos
          </button>
          {categories.map((cat) => {
            const isPaquetes =
              cat.name_es.toLowerCase() === "paquetes" ||
              cat.name_en.toLowerCase() === "packages";

            if (isPaquetes) {
              return (
                <Link
                  key={cat.id}
                  href="/paquetes"
                  className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer whitespace-nowrap bg-bg-secondary border-border-subtle text-text-secondary hover:text-accent-mint hover:border-accent-mint hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-105"
                >
                  {cat.name_es}
                </Link>
              );
            }

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat.id
                    ? "bg-accent-mint text-bg-primary border-accent-mint hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-105"
                    : "bg-bg-secondary border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-neon"
                }`}
              >
                {cat.name_es}
              </button>
            );
          })}
        </div>

        {/* Catalog grid */}
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border-subtle rounded-3xl bg-bg-secondary/10">
            <SlidersHorizontal size={48} className="text-text-secondary/40 mb-4 animate-bounce" />
            <h3 className="text-lg font-bold text-text-primary mb-1">Sin coincidencias</h3>
            <p className="text-text-secondary text-sm">No encontramos componentes que coincidan con tu búsqueda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
