import { createServiceClient } from "@/lib/supabase/service";
import ProductDetailClient from "@/components/ProductDetailClient";
import ProductError from "@/components/ProductError";
import ProductNotFound from "@/components/ProductNotFound";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // Si no hay variables de entorno, no intentar generar nada
    if (!supabaseUrl || !supabaseKey) {
      console.warn("Faltan variables de entorno para generateStaticParams (productos).");
      return [];
    }

    const supabase = createServiceClient();
    const { data } = await supabase.from("products").select("slug").eq("active", true);
    return (data || []).map((p: any) => ({ slug: p.slug }));
  } catch (err) {
    console.error("Error en generateStaticParams (productos):", err);
    return [];
  }
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = createServiceClient();
  const { data: product, error } = await supabase
    .from("products")
    .select("*, categories(name_es, name_en)")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) return <ProductError message={error.message} />;
  if (!product) return <ProductNotFound />;

  return <ProductDetailClient product={product} />;
}