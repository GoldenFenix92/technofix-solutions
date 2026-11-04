import { createServiceClient } from "@/lib/supabase/service";
import ExternalProductDetailClient from "@/components/ExternalProductDetailClient";
import ServiceDetailClient from "@/components/ServiceDetailClient";
import ExternalProductError from "@/components/ExternalProductError";
import ExternalProductNotFound from "@/components/ExternalProductNotFound";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = createServiceClient();

  // 1. Verificar primero si es un producto local vendido directamente por TechnoFix
  const { data: localProduct, error: localError } = await supabase
    .from("products")
    .select("*, categories!category_id(name_es, name_en), product_categories(category_id, categories(name_es, name_en))")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (localProduct) {
    return <ServiceDetailClient product={localProduct} backHref="/productos" />;
  }

  // 2. Si no es local, buscar en productos de tiendas externas
  const { data: externalProduct, error: extError } = await supabase
    .from("external_products")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (extError && localError) return <ExternalProductError message={extError.message} />;
  if (!externalProduct) return <ExternalProductNotFound />;
  return <ExternalProductDetailClient product={externalProduct} />;
}
