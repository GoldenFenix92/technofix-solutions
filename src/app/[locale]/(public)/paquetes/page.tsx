import { createServiceClient } from "@/lib/supabase/service";
import PaquetesClient from "./PaquetesClient";

export const revalidate = 60;

export default async function PaquetesPage() {
  const supabase = createServiceClient();

  const [bundlesRes, categoriesRes] = await Promise.all([
    supabase
      .from("bundles")
      .select("*, bundle_categories(category_id, categories(name_es, name_en)), bundle_items(quantity, products(name_es, name_en, price, image_url))")
      .eq("active", true)
      .order("id", { ascending: true }),
    supabase
      .from("categories")
      .select("*")
      .order("id", { ascending: true }),
  ]);

  const bundles = bundlesRes.data || [];
  const categories = categoriesRes.data || [];

  return (
    <PaquetesClient initialBundles={bundles as any} initialCategories={categories as any} />
  );
}