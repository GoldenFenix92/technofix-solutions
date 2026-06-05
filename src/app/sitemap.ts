import { MetadataRoute } from "next";
import { createServiceClient } from "@/lib/supabase/service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.warn("Faltan variables de entorno para generar el sitemap.");
      return [];
    }

    const supabase = createServiceClient();
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    const { data: services } = await supabase.from("products").select("slug").eq("active", true);
    const { data: bundles } = await supabase.from("bundles").select("slug").eq("active", true);

    const staticPages = [
      { url: `${baseUrl}/es`, lastModified: new Date() },
      { url: `${baseUrl}/en`, lastModified: new Date() },
      { url: `${baseUrl}/es/servicios`, lastModified: new Date() },
      { url: `${baseUrl}/en/servicios`, lastModified: new Date() },
      { url: `${baseUrl}/es/paquetes`, lastModified: new Date() },
      { url: `${baseUrl}/en/paquetes`, lastModified: new Date() },
      { url: `${baseUrl}/es/cupones`, lastModified: new Date() },
      { url: `${baseUrl}/en/cupones`, lastModified: new Date() },
      { url: `${baseUrl}/es/promociones`, lastModified: new Date() },
      { url: `${baseUrl}/en/promociones`, lastModified: new Date() },
    ];

    const servicePages = (services || []).flatMap((p: any) => [
      { url: `${baseUrl}/es/servicios/${p.slug}`, lastModified: new Date() },
      { url: `${baseUrl}/en/servicios/${p.slug}`, lastModified: new Date() },
    ]);

    const bundlePages = (bundles || []).flatMap((b: any) => [
      { url: `${baseUrl}/es/paquetes/${b.slug}`, lastModified: new Date() },
      { url: `${baseUrl}/en/paquetes/${b.slug}`, lastModified: new Date() },
    ]);

    return [...staticPages, ...servicePages, ...bundlePages];
  } catch (err) {
    console.error("Error generating sitemap:", err);
    return [];
  }
}