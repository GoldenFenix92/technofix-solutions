import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { getItemData, extractItemId } from "@/lib/ml-api";
import { apiError } from "@/lib/api-error";

async function resolveProductId(url: string): Promise<string | null> {
  const fromUrl = extractItemId(url);
  if (fromUrl) return fromUrl;

  if (/meli\.la/i.test(url)) {
    try {
      const res = await fetch(url, { redirect: "manual" });
      const location = res.headers.get("location");
      if (location) {
        const resolved = extractItemId(location);
        if (resolved) return resolved;
      }
    } catch {}
  }

  return null;
}

function syncUrlForProduct(product: any): string {
  return product.sync_url || product.external_url;
}

export async function PUT(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: "Se requiere el ID del producto" }, { status: 400 });
    }

    const supabase = createServiceClient();

    const { data: product, error: fetchError } = await supabase
      .from("external_products")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !product) {
      return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });
    }

    if (product.store_name !== "mercadolibre") {
      return NextResponse.json({ error: "Este producto no es de Mercado Libre" }, { status: 400 });
    }

    const syncUrl = syncUrlForProduct(product);
    const itemId = product.store_product_id || (await resolveProductId(syncUrl));
    if (!itemId) {
      return NextResponse.json(
        { error: "No se pudo extraer el ID de Mercado Libre desde la URL" },
        { status: 400 }
      );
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

    const { data: updated, error: updateError } = await supabase
      .from("external_products")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      return apiError(updateError, "AdminExternalSync PUT");
    }

    return NextResponse.json({
      success: true,
      product: updated,
      oldPrice: product.price,
      newPrice: itemData.price,
    });
  } catch (err: any) {
    return apiError(err, "AdminExternalSync PUT");
  }
}
