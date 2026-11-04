import { createServiceClient } from "@/lib/supabase/service";
import ExternalProductsCatalogClient from "./ExternalProductsCatalogClient";

export const revalidate = 60;

export default async function ProductosPage() {
  const supabase = createServiceClient();

  const [localProductsRes, externalProductsRes] = await Promise.all([
    supabase
      .from("products")
      .select("*, categories!category_id(name_es, name_en), product_categories(category_id, categories(name_es, name_en))")
      .eq("active", true)
      .eq("item_type", "product")
      .order("created_at", { ascending: false }),
    supabase
      .from("external_products")
      .select("*")
      .eq("active", true)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <ExternalProductsCatalogClient
      initialLocalProducts={(localProductsRes.data || []) as any}
      initialProducts={(externalProductsRes.data || []) as any}
    />
  );
}
