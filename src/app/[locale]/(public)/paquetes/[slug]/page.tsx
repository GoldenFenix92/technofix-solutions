import { createServiceClient } from "@/lib/supabase/service";
import BundleDetailClient from "@/components/BundleDetailClient";
import BundleError from "@/components/BundleError";
import BundleNotFound from "@/components/BundleNotFound";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.warn("Faltan variables de entorno para generateStaticParams (paquetes).");
      return [];
    }

    const supabase = createServiceClient();
    const { data } = await supabase.from("bundles").select("slug").eq("active", true);
    return (data || []).map((b: any) => ({ slug: b.slug }));
  } catch (err) {
    console.error("Error en generateStaticParams (paquetes):", err);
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

  if (error) return <BundleError message={error.message} />;
  if (!bundle) return <BundleNotFound />;

  const { data: items } = await supabase
    .from("bundle_items")
    .select("*, products(name_es, price, image_url)")
    .eq("bundle_id", bundle.id);

  return <BundleDetailClient bundle={bundle} items={items || []} />;
}