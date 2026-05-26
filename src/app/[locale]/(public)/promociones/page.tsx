import { createServiceClient } from "@/lib/supabase/service";
import PromocionesClient from "./PromocionesClient";

// Incremental Static Regeneration (ISR) - revalidate promos every 60 seconds
export const revalidate = 60;

interface Product {
  id: number;
  name_es: string;
  name_en: string;
  slug: string;
  price: number;
  original_price?: number | null;
  stock: number;
  image_url?: string | null;
  category_id?: number | null;
  categories?: {
    name_es: string;
    name_en: string;
  } | null;
  active: boolean;
}

export default async function PromocionesPage() {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("products")
    .select("*, categories!category_id(name_es, name_en)")
    .eq("active", true)
    .not("original_price", "is", null);

  let discountedProducts: Product[] = [];
  if (!error && data) {
    // Filter products where price is actually lower than original_price
    discountedProducts = (data as unknown as Product[]).filter(
      (p) => p.original_price && p.original_price > p.price
    );
  }

  return <PromocionesClient initialProducts={discountedProducts} />;
}
