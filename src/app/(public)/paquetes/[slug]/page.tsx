import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Layers, Star, X } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/service";
import AddBundleToCartButton from "@/components/AddBundleToCartButton";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const supabase = createServiceClient();
    const { data } = await supabase.from("bundles").select("slug").eq("active", true);
    return (data || []).map((b) => ({ slug: b.slug }));
  } catch (err) {
    console.error("Error in generateStaticParams:", err);
    return [];
  }
}

export default async function BundleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = createServiceClient();

  const { data: bundle, error } = await supabase
    .from("bundles")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-md bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 rounded-3xl shadow-lg">
          <h2 className="text-2xl font-bold text-error">Error de Conexión</h2>
          <p className="text-text-secondary text-sm">Hubo un problema al cargar el paquete.</p>
          <Link href="/paquetes" className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-neon-mint transition-all">
            <ArrowLeft size={16} /> Volver a Paquetes
          </Link>
        </div>
      </div>
    );
  }

  if (!bundle) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-md bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 rounded-3xl shadow-lg">
          <h2 className="text-2xl font-bold text-text-primary">Paquete No Encontrado</h2>
          <p className="text-text-secondary text-sm">El paquete solicitado no existe o fue desactivado.</p>
          <Link href="/paquetes" className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-neon-mint transition-all">
            <ArrowLeft size={16} /> Volver a Paquetes
          </Link>
        </div>
      </div>
    );
  }

  // Obtener los items del paquete con los productos asociados
  const { data: items } = await supabase
    .from("bundle_items")
    .select("*, products(name_es, price, image_url)")
    .eq("bundle_id", bundle.id);

  const hasDiscount = bundle.original_price && bundle.original_price > bundle.price;
  const discountPercent = hasDiscount
    ? Math.round(((bundle.original_price - bundle.price) / bundle.original_price) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/paquetes"
            className="flex items-center gap-2 text-text-secondary hover:text-accent-mint transition-colors text-sm font-semibold uppercase tracking-wider group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Volver
          </Link>
          <div className="hidden sm:flex items-center gap-2 text-xs text-text-secondary font-medium">
            <Link href="/" className="hover:text-accent-mint transition-colors">Inicio</Link>
            <span>/</span>
            <Link href="/paquetes" className="hover:text-accent-mint transition-colors">Paquetes</Link>
            <span>/</span>
            <span className="text-text-primary font-bold">{bundle.name_es}</span>
          </div>
        </div>

        {/* Detalle del paquete */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 bg-bg-secondary/20 backdrop-blur-md border border-border-subtle rounded-3xl p-6 md:p-8 lg:p-10 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-accent-mint/5 rounded-full blur-3xl pointer-events-none" />

          {/* Botón de cierre (X) */}
          <Link
            href="/paquetes"
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-bg-primary/80 backdrop-blur-sm border border-border-subtle text-text-secondary hover:text-accent-mint hover:border-accent-mint transition-colors"
            aria-label="Cerrar detalle"
          >
            <X size={20} />
          </Link>

          {/* Imagen */}
          <div className="flex flex-col gap-4">
            <div className="relative aspect-square overflow-hidden bg-bg-primary border border-border-subtle rounded-2xl flex items-center justify-center shadow-md">
              <Image
                src={bundle.image_url || "/images/placeholder-product.png"}
                alt={bundle.name_es}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                priority
              />
              {hasDiscount && (
                <span className="absolute top-4 left-4 z-10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-accent-magenta text-white rounded-full shadow-neon-magenta">
                  -{discountPercent}% AHORRO
                </span>
              )}
            </div>
          </div>

          {/* Información */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Badge */}
              <div className="flex items-center gap-1.5 text-xs font-bold text-accent-cyan uppercase tracking-widest">
                <Layers size={12} />
                <span>Paquete</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
                {bundle.name_es}
              </h1>

              {/* Precio */}
              <div className="flex items-baseline gap-3 py-2">
                <span className="text-3xl font-extrabold text-text-primary font-mono">
                  ${bundle.price.toFixed(2)}
                </span>
                {hasDiscount && (
                  <span className="text-lg text-text-secondary line-through font-mono">
                    ${bundle.original_price.toFixed(2)}
                  </span>
                )}
              </div>

              {/* Descripción */}
              <div>
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">Descripción</h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {bundle.description_es || "Este paquete no tiene descripción en español."}
                </p>
              </div>

              {/* Lista de productos incluidos */}
              <div>
                <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">Productos incluidos</h3>
                <div className="grid grid-cols-1 gap-3">
                  {(items || []).map((item) => (
                    <div key={item.product_id} className="flex items-center gap-4 p-3 bg-bg-primary rounded-xl border border-border-subtle/50">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-bg-secondary flex-shrink-0">
                        <Image
                          src={item.products?.image_url || "/images/placeholder-product.png"}
                          alt={item.products?.name_es || "Producto"}
                          width={48}
                          height={48}
                          className="object-cover w-full h-full"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary truncate">
                          {item.products?.name_es || `Producto #${item.product_id}`}
                        </p>
                        <p className="text-xs text-text-secondary">
                          Cantidad: {item.quantity} × ${item.products?.price || item.price_at_time || "—"}
                        </p>
                      </div>
                      <div className="text-sm font-mono font-bold text-accent-mint">
                        ${((item.products?.price || 0) * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Botón de agregar al carrito */}
            <div className="pt-6 border-t border-border-subtle/50">
              <AddBundleToCartButton bundle={bundle} />
            </div>

            {/* Valor agregado (igual que en productos) */}
            <div className="grid grid-cols-3 gap-2 text-center pt-6">
              <div className="flex flex-col items-center p-2 rounded-xl bg-bg-primary/50 border border-border-subtle/50 text-[10px] font-medium text-text-secondary">
                <ArrowLeft size={16} className="text-accent-cyan mb-1" />
                <span>Mejor Precio</span>
              </div>
              <div className="flex flex-col items-center p-2 rounded-xl bg-bg-primary/50 border border-border-subtle/50 text-[10px] font-medium text-text-secondary">
                <Star size={16} className="text-accent-cyan mb-1" />
                <span>Calidad Premium</span>
              </div>
              <div className="flex flex-col items-center p-2 rounded-xl bg-bg-primary/50 border border-border-subtle/50 text-[10px] font-medium text-text-secondary">
                <Layers size={16} className="text-accent-cyan mb-1" />
                <span>Combo Exclusivo</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}