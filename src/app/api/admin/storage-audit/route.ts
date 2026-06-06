import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { apiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();

  // 1. Listar archivos del bucket
  const { data: files, error: listError } = await supabase.storage
    .from("product-images")
    .list();

  if (listError) {
    return apiError(listError, "AdminStorageAudit GET");
  }

  // 2. Obtener URLs en uso desde productos, bundles, external_products y profiles
  const [productsRes, bundlesRes, externalProductsRes, profilesRes] = await Promise.all([
    supabase.from("products").select("image_url"),
    supabase.from("bundles").select("image_url"),
    supabase.from("external_products").select("image_url"),
    supabase.from("profiles").select("avatar_url"),
  ]);

  const usedUrls = new Set<string>();
  [
    ...(productsRes.data || []),
    ...(bundlesRes.data || []),
    ...(externalProductsRes.data || []),
    ...(profilesRes.data || []),
  ].forEach((row: any) => {
    const url = row.image_url || row.avatar_url;
    if (url) usedUrls.add(url);
  });

  // 3. Mapear archivos con estado
  const bucketUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/`;
  const audit = (files || []).map((file) => {
    const publicUrl = bucketUrl + file.name;
    return {
      name: file.name,
      url: publicUrl,
      size_mb: ((file.metadata?.size ?? 0) / (1024 * 1024)).toFixed(2),
      used: usedUrls.has(publicUrl),
      created_at: file.created_at,
    };
  });

  return NextResponse.json(audit);
}

export async function DELETE(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { fileNames } = await request.json();

  if (!fileNames || !Array.isArray(fileNames)) {
    return NextResponse.json({ error: "Se requiere lista de nombres de archivo" }, { status: 400 });
  }

  const { error } = await supabase.storage
    .from("product-images")
    .remove(fileNames);

  if (error) return apiError(error, "AdminStorageAudit DELETE");
  return NextResponse.json({ success: true });
}