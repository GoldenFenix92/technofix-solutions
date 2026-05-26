import { createServiceClient } from "@/lib/supabase/service";
import ProductDetailClient from "@/components/ProductDetailClient";
import ProductError from "@/components/ProductError";
import ProductNotFound from "@/components/ProductNotFound";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = createServiceClient();
  const { data: product, error } = await supabase
    .from("products")
    .select("*, categories!category_id(name_es, name_en), product_categories(category_id, categories(name_es, name_en))")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) return <ProductError message={error.message} />;
  if (!product) return <ProductNotFound />;

  return <ProductDetailClient product={product} />;
}