import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getItemData, extractItemId } from "@/lib/ml-api";
import { checkRateLimit } from "@/lib/rate-limit";
import { apiError } from "@/lib/api-error";
import { timingSafeEqual } from "crypto";

function validateCronToken(request: NextRequest): boolean {
  const authHeader = request.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  const expected = process.env.CRON_SECRET;

  if (!expected || token.length !== expected.length) return false;

  try {
    return timingSafeEqual(Buffer.from(token), Buffer.from(expected));
  } catch {
    return false;
  }
}

interface SyncResult {
  productId: number;
  name_es: string;
  success: boolean;
  error?: string;
  oldPrice?: number;
  newPrice?: number;
  oldOriginalPrice?: number | null;
  newOriginalPrice?: number | null;
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("product_id");

  const rateCheck = await checkRateLimit("cron-sync-prices", 10, 60000);
  if (!rateCheck.allowed) {
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  }

  if (!validateCronToken(request)) {
    return NextResponse.json({ error: "Token inválido" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const results: SyncResult[] = [];

  try {
    let query = supabase
      .from("external_products")
      .select("*")
      .eq("sync_enabled", true)
      .eq("store_name", "mercadolibre");

    if (productId) {
      query = query.eq("id", Number(productId));
    }

    const { data: products, error: fetchError } = await query;

    if (fetchError) {
      return apiError(fetchError, "Sync Prices POST fetch");
    }

    if (!products || products.length === 0) {
      return NextResponse.json({ synced: 0, results: [] });
    }

    for (const product of products) {
      try {
        const syncUrl = product.sync_url || product.external_url;
        const itemId = product.store_product_id || extractItemId(syncUrl);

        if (!itemId) {
          results.push({
            productId: product.id,
            name_es: product.name_es,
            success: false,
            error: "No se pudo extraer ID del producto ML",
          });
          continue;
        }

        const itemData = await getItemData(itemId, syncUrl);

        const updateData: Record<string, any> = {
          price: itemData.price,
          original_price: itemData.original_price || null,
          last_synced_at: new Date().toISOString(),
        };

        if (!product.store_product_id) {
          updateData.store_product_id = itemData.id;
        }

        const { error: updateError } = await supabase
          .from("external_products")
          .update(updateData)
          .eq("id", product.id);

        if (updateError) {
          results.push({
            productId: product.id,
            name_es: product.name_es,
            success: false,
            error: updateError.message,
          });
          continue;
        }

        results.push({
          productId: product.id,
          name_es: product.name_es,
          success: true,
          oldPrice: product.price,
          newPrice: itemData.price,
          oldOriginalPrice: product.original_price,
          newOriginalPrice: itemData.original_price || null,
        });
      } catch (err: any) {
        results.push({
          productId: product.id,
          name_es: product.name_es,
          success: false,
          error: err.message,
        });
      }
    }

    return NextResponse.json({
      synced: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
      total: products.length,
      results,
    });
  } catch (err: any) {
    return apiError(err, "Sync Prices POST main");
  }
}

export async function GET() {
  return new Response(
    `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><title>Sync Prices - TechnoFix</title>
<style>
  body{font-family:system-ui;background:#0a0a0f;color:#e0e0e0;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}
  .card{background:#1a1a2e;border:1px solid #333;border-radius:16px;padding:32px;max-width:480px;width:90%;text-align:center}
  h1{color:#a0a0b0;font-size:1rem;margin:0 0 12px}
  p{color:#666;font-size:0.8rem}
  code{color:#00f5a0;font-size:0.75rem}
</style>
</head>
<body>
<div class="card">
  <h1>⏰ Sync de Precios</h1>
  <p>Endpoint para sincronización automática de precios de Mercado Libre.</p>
  <p>Usa <code>POST</code> con header <code>Authorization: Bearer {TOKEN}</code></p>
</div>
</body>
</html>`,
    {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    }
  );
}
