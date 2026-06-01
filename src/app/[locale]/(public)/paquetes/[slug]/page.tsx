import { createServiceClient } from "@/lib/supabase/service";
import BundleDetailClient from "@/components/BundleDetailClient";
import BundleError from "@/components/BundleError";
import BundleNotFound from "@/components/BundleNotFound";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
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

  if (error) return <BundleError message={error.message} />;
  if (!bundle) return <BundleNotFound />;

  const { data: items } = await supabase
    .from("bundle_items")
    .select("*, products(name_es, name_en, price, image_url)")
    .eq("bundle_id", bundle.id);

  return <BundleDetailClient bundle={bundle} items={items || []} />;
}