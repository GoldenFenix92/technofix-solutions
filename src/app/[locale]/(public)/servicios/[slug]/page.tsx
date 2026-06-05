import { createServiceClient } from "@/lib/supabase/service";
import ServiceDetailClient from "@/components/ServiceDetailClient";
import ServiceError from "@/components/ServiceError";
import ServiceNotFound from "@/components/ServiceNotFound";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = createServiceClient();
  const { data: product, error } = await supabase
    .from("products")
    .select("*, categories!category_id(name_es, name_en), product_categories(category_id, categories(name_es, name_en))")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) return <ServiceError message={error.message} />;
  if (!product) return <ServiceNotFound />;

  return <ServiceDetailClient product={product} />;
}
