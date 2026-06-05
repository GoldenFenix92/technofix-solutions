import { createServiceClient } from "@/lib/supabase/service";
import ServicesCatalogClient from "./ServicesCatalogClient";

// Incremental Static Regeneration (ISR) - revalidate catalog every 60 seconds
export const revalidate = 60;

export default async function ServiciosPage() {
  const supabase = createServiceClient();

  // Execute database queries in parallel on the server (low single-digit latency)
  const [productsRes, categoriesRes] = await Promise.all([
    supabase
      .from("products")
      .select("*, product_categories(category_id, categories(name_es, name_en))")
      .eq("active", true)
      .order("created_at", { ascending: false }),
    supabase
      .from("categories")
      .select("*")
      .order("id", { ascending: true }),
  ]);

  const products = productsRes.data || [];
  const categories = categoriesRes.data || [];

  return (
    <ServicesCatalogClient
      initialProducts={products as any}
      initialCategories={categories as any}
    />
  );
}
