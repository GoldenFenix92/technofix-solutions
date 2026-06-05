import { createServiceClient } from "@/lib/supabase/service";
import ExternalProductsCatalogClient from "./ExternalProductsCatalogClient";

export const revalidate = 60;

export default async function ExternalProductosPage() {
  const supabase = createServiceClient();
  const { data: products } = await supabase
    .from("external_products")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false });

  return (
    <ExternalProductsCatalogClient
      initialProducts={(products || []) as any}
    />
  );
}
