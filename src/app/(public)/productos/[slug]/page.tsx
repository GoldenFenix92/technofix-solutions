import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ShieldCheck, Truck, RefreshCw, Star, Tag, X } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/service";
import AddToCartSection from "@/components/AddToCartSection";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const supabase = createServiceClient();
    const { data } = await supabase.from("products").select("slug").eq("active", true);
    return (data || []).map((p) => ({ slug: p.slug }));
  } catch (err) {
    console.error("Error in generateStaticParams:", err);
    return [];
  }
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  
  const supabase = createServiceClient();
  console.log("Consultando slug:", slug);
  const { data: product, error } = await supabase
    .from("products")
    .select("*, categories(name_es, name_en)")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  console.log("Resultado Supabase:", JSON.stringify({ data: product, error }));

  if (error) {
    console.error("Supabase error (ProductDetail):", error);
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-md bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 rounded-3xl shadow-lg">
          <h2 className="text-2xl font-bold text-error">Error de Conexión</h2>
          <div className="bg-error/10 border border-error rounded-xl p-4 text-error text-left">
            <p className="font-semibold mb-1">Error de base de datos:</p>
            <p className="text-sm break-words">{error.message}</p>
          </div>
          <p className="text-text-secondary text-sm">
            Hubo un problema al cargar el producto. Revisa la consola para más detalles.
          </p>
          <Link
            href="/productos"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-105 active:scale-95 transition-all text-sm uppercase tracking-wider cursor-pointer"
          >
            <ArrowLeft size={16} />
            Volver al Catálogo
          </Link>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-md bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 rounded-3xl shadow-lg">
          <h2 className="text-2xl font-bold text-text-primary">Componente No Encontrado</h2>
          <p className="text-text-secondary text-sm">
            Lo sentimos, el producto solicitado no existe o fue dado de baja temporalmente del catálogo.
          </p>
          <Link
            href="/productos"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-105 active:scale-95 transition-all text-sm uppercase tracking-wider cursor-pointer"
          >
            <ArrowLeft size={16} />
            Volver al Catálogo
          </Link>
        </div>
      </div>
    );
  }

  const hasDiscount = product.original_price && product.original_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Navigation Breadcrumb & Back button */}
        <div className="flex items-center justify-between">
          <Link
            href="/productos"
            className="flex items-center gap-2 text-text-secondary hover:text-accent-mint transition-colors text-sm font-semibold uppercase tracking-wider group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Volver
          </Link>
          <div className="hidden sm:flex items-center gap-2 text-xs text-text-secondary font-medium">
            <Link href="/" className="hover:text-accent-mint transition-colors">Inicio</Link>
            <span>/</span>
            <Link href="/productos" className="hover:text-accent-mint transition-colors">Productos</Link>
            <span>/</span>
            <span className="text-text-primary font-bold">{product.categories?.name_es || "General"}</span>
          </div>
        </div>

        {/* Product Details Split Screen */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 bg-bg-secondary/20 backdrop-blur-md border border-border-subtle rounded-3xl p-6 md:p-8 lg:p-10 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-accent-mint/5 rounded-full blur-3xl pointer-events-none" />

          {/* Botón de cierre (X) */}
          <Link
            href="/productos"
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-bg-primary/80 backdrop-blur-sm border border-border-subtle text-text-secondary hover:text-accent-mint hover:border-accent-mint transition-colors"
            aria-label="Cerrar detalle"
          >
            <X size={20} />
          </Link>

          {/* Product Image Container */}
          <div className="flex flex-col gap-4">
            <div className="relative aspect-square overflow-hidden bg-bg-primary border border-border-subtle rounded-2xl flex items-center justify-center shadow-md">
              <Image
                src={product.image_url || "/images/placeholder-product.png"}
                alt={product.name_es}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                priority
              />
              {hasDiscount && (
                <span className="absolute top-4 left-4 z-10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-accent-magenta text-white rounded-full shadow-neon-magenta">
                  -{discountPercent}% DESCUENTO
                </span>
              )}
            </div>
          </div>

          {/* Product Specs & Purchase info */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Category */}
              <div className="flex items-center gap-1.5 text-xs font-bold text-accent-mint uppercase tracking-widest">
                <Tag size={12} />
                <span>{product.categories?.name_es || "General"}</span>
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
                {product.name_es}
              </h1>

              {/* Star rating placeholder */}
              <div className="flex items-center gap-1 text-amber-500">
                <Star size={16} className="fill-amber-500" />
                <Star size={16} className="fill-amber-500" />
                <Star size={16} className="fill-amber-500" />
                <Star size={16} className="fill-amber-500" />
                <Star size={16} className="fill-amber-500" />
                <span className="text-xs text-text-secondary font-semibold ml-2">(4.9 - 18 Valoraciones)</span>
              </div>

              {/* Pricing section */}
              <div className="flex items-baseline gap-3 py-2">
                <span className="text-3xl font-extrabold text-text-primary font-mono tracking-tight">
                  ${product.price}
                </span>
                {hasDiscount && (
                  <span className="text-lg text-text-secondary line-through font-mono">
                    ${product.original_price}
                  </span>
                )}
              </div>

              {/* Stock Bar Indicator */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-text-secondary uppercase tracking-wider">Estado de inventario</span>
                  <span className={product.stock > 0 ? "text-accent-mint" : "text-error"}>
                    {product.stock > 0 ? `${product.stock} Unidades disponibles` : "Sin Unidades"}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-bg-primary rounded-full overflow-hidden border border-border-subtle/50">
                  <div
                    className={`h-full transition-all duration-500 ${
                      product.stock > 10
                        ? "bg-accent-mint shadow-neon-mint"
                        : product.stock > 0
                        ? "bg-amber-500"
                        : "bg-error"
                    }`}
                    style={{ width: `${Math.min((product.stock / 50) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {/* Description */}
              <div className="pt-2">
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">Descripción</h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {product.description_es || "Este producto de alto rendimiento no cuenta con una descripción en español por el momento."}
                </p>
              </div>
            </div>
            {/* Shopping Action Section */}
            <div className="pt-6 border-t border-border-subtle/50">
              <AddToCartSection product={product} />
            </div>

            {/* Premium Value Props */}
            <div className="grid grid-cols-3 gap-2 text-center pt-6">
              <div className="flex flex-col items-center p-2 rounded-xl bg-bg-primary/50 border border-border-subtle/50 text-[10px] font-medium text-text-secondary">
                <Truck size={16} className="text-accent-cyan mb-1" />
                <span>Envío Gratis</span>
              </div>
              <div className="flex flex-col items-center p-2 rounded-xl bg-bg-primary/50 border border-border-subtle/50 text-[10px] font-medium text-text-secondary">
                <ShieldCheck size={16} className="text-accent-cyan mb-1" />
                <span>Garantía de 1 Año</span>
              </div>
              <div className="flex flex-col items-center p-2 rounded-xl bg-bg-primary/50 border border-border-subtle/50 text-[10px] font-medium text-text-secondary">
                <RefreshCw size={16} className="text-accent-cyan mb-1" />
                <span>Devolución Gratis</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}