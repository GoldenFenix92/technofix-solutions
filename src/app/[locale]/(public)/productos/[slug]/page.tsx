import { createServiceClient } from "@/lib/supabase/service";
import ExternalProductDetailClient from "@/components/ExternalProductDetailClient";
import ExternalProductError from "@/components/ExternalProductError";
import ExternalProductNotFound from "@/components/ExternalProductNotFound";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ExternalProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = createServiceClient();
  const { data: product, error } = await supabase
    .from("external_products")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) return <ExternalProductError message={error.message} />;
  if (!product) return <ExternalProductNotFound />;
  return <ExternalProductDetailClient product={product} />;
}
