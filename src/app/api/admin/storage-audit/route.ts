import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { apiError } from "@/lib/api-error";

interface FileInfo {
  name: string;
  url: string;
  size_mb: string;
  used: boolean;
  created_at: string;
  bucket: string;
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

async function auditBucket(
  supabase: ReturnType<typeof createServiceClient>,
  bucketName: string,
  usedUrls: Set<string>,
  recursive = false,
): Promise<FileInfo[]> {
  let rawFiles: { name: string; metadata: any; created_at: string }[] = [];

  if (recursive) {
    // List root level to find subdirectories
    const { data: rootItems, error: rootError } = await supabase.storage
      .from(bucketName)
      .list();

    if (rootError) {
      console.error(`[storage-audit] Error listing ${bucketName} root:`, rootError);
      return [];
    }

    // Each root item with no metadata is a subdirectory
    const dirs = (rootItems || []).filter((item: any) => !item.metadata || !item.metadata.size);
    const files = (rootItems || []).filter((item: any) => item.metadata?.size);

    // Add direct files at root level
    rawFiles.push(
      ...files.map((f: any) => ({
        name: f.name,
        metadata: f.metadata,
        created_at: f.created_at,
      })),
    );

    // List each subdirectory
    const dirLists = await Promise.all(
      dirs.map(async (dir: any) => {
        const { data: dirFiles } = await supabase.storage
          .from(bucketName)
          .list(dir.name);
        return (dirFiles || []).map((f: any) => ({
          name: `${dir.name}/${f.name}`,
          metadata: f.metadata,
          created_at: f.created_at,
        }));
      }),
    );

    rawFiles.push(...dirLists.flat());
  } else {
    const { data: files, error } = await supabase.storage
      .from(bucketName)
      .list();

    if (error) {
      console.error(`[storage-audit] Error listing ${bucketName}:`, error);
      return [];
    }

    rawFiles = (files || []).map((f: any) => ({
      name: f.name,
      metadata: f.metadata,
      created_at: f.created_at,
    }));
  }

  const bucketUrl = `${SUPABASE_URL}/storage/v1/object/public/${bucketName}/`;

  return rawFiles.map((file) => {
    const publicUrl = bucketUrl + file.name;
    return {
      name: file.name,
      url: publicUrl,
      size_mb: ((file.metadata?.size ?? 0) / (1024 * 1024)).toFixed(2),
      used: usedUrls.has(publicUrl),
      created_at: file.created_at,
      bucket: bucketName,
    };
  });
}

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();

  // 1. Obtener URLs en uso desde productos, bundles, external_products y profiles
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

  // 2. Auditar ambos buckets
  const [productImages, avatars] = await Promise.all([
    auditBucket(supabase, "product-images", usedUrls),
    auditBucket(supabase, "avatars", usedUrls, true), // recursive — avatars tienen subdirectorios
  ]);

  const allFiles = [...productImages, ...avatars];

  return NextResponse.json(allFiles);
}

export async function DELETE(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { fileNames, bucket } = await request.json();

  if (!fileNames || !Array.isArray(fileNames)) {
    return NextResponse.json({ error: "Se requiere lista de nombres de archivo" }, { status: 400 });
  }

  const targetBucket = bucket || "product-images";

  const { error } = await supabase.storage
    .from(targetBucket)
    .remove(fileNames);

  if (error) return apiError(error, "AdminStorageAudit DELETE");
  return NextResponse.json({ success: true });
}
