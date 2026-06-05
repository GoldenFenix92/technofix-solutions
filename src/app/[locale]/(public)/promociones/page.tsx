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

  const [productsRes, bundlesRes, externalRes] = await Promise.all([
    supabase
      .from("products")
      .select("*, categories!category_id(name_es, name_en)")
      .eq("active", true)
      .not("original_price", "is", null),
    supabase
      .from("bundles")
      .select("*, bundle_categories(category_id, categories(name_es, name_en)), bundle_items(quantity, products(name_es, name_en, price, image_url))")
      .eq("active", true)
      .not("original_price", "is", null),
    supabase
      .from("external_products")
      .select("*")
      .eq("active", true)
      .not("original_price", "is", null)
  ]);

  let discountedProducts: Product[] = [];
  if (!productsRes.error && productsRes.data) {
    discountedProducts = (productsRes.data as unknown as Product[]).filter(
      (p) => p.original_price && p.original_price > p.price
    );
  }

  let discountedBundles: any[] = [];
  if (!bundlesRes.error && bundlesRes.data) {
    discountedBundles = bundlesRes.data.filter(
      (b) => b.original_price && b.original_price > b.price
    );
  }

  let discountedExternal: any[] = [];
  if (!externalRes.error && externalRes.data) {
    discountedExternal = externalRes.data.filter(
      (e: any) => e.original_price && e.original_price > e.price
    );
  }

  return (
    <PromocionesClient
      initialProducts={discountedProducts}
      initialBundles={discountedBundles}
      initialExternal={discountedExternal}
    />
  );
}
