import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const supabase = createServiceClient();
    const { data: bundles, error } = await supabase
      .from("bundles")
      .select("*, bundle_categories(category_id, categories(name_es, name_en))")
      .order("created_at", { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Obtener items de cada paquete
    const bundlesWithItems = await Promise.all(
      (bundles || []).map(async (bundle) => {
        const { data: items } = await supabase
          .from("bundle_items")
          .select("*, products(name_es, price, image_url)")
          .eq("bundle_id", bundle.id);
        return { ...bundle, items: items || [] };
      })
    );

    return NextResponse.json(bundlesWithItems);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const supabase = createServiceClient();
    const body = await request.json();
    const { items, category_ids, ...bundleData } = body;

    const { data: bundle, error } = await supabase
      .from("bundles")
      .insert(bundleData)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Guardar items del paquete
    if (items && items.length > 0) {
      const bundleItems = items.map((item: any) => ({
        bundle_id: bundle.id,
        product_id: item.product_id,
        quantity: item.quantity,
      }));

      const { error: itemsError } = await supabase.from("bundle_items").insert(bundleItems);
      if (itemsError) {
        return NextResponse.json({ error: itemsError.message }, { status: 500 });
      }
    }

    // Sincronizar categorías en la tabla puente bundle_categories
    if (category_ids && Array.isArray(category_ids) && category_ids.length > 0) {
      const bundleCategories = category_ids.map((catId: number) => ({
        bundle_id: bundle.id,
        category_id: catId
      }));
      const { error: syncError } = await supabase.from("bundle_categories").insert(bundleCategories);
      if (syncError) console.error("Error sincronizando categorías del paquete:", syncError);
    }

    return NextResponse.json(bundle, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const supabase = createServiceClient();
    const body = await request.json();
    const { id, items, category_ids, ...bundleData } = body;
    delete bundleData.bundle_categories;

    const { error } = await supabase
      .from("bundles")
      .update(bundleData)
      .eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Sincronizar items del paquete
    if (items) {
      const { error: deleteError } = await supabase.from("bundle_items").delete().eq("bundle_id", id);
      if (deleteError) return NextResponse.json({ error: deleteError.message }, { status: 500 });

      if (items.length > 0) {
        const bundleItems = items.map((item: any) => ({
          bundle_id: id,
          product_id: item.product_id,
          quantity: item.quantity,
        }));
        const { error: insertError } = await supabase.from("bundle_items").insert(bundleItems);
        if (insertError) return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
    }

    // Sincronizar categorías en la tabla puente bundle_categories
    if (category_ids && Array.isArray(category_ids)) {
      await supabase.from("bundle_categories").delete().eq("bundle_id", id);
      if (category_ids.length > 0) {
        const bundleCategories = category_ids.map((catId: number) => ({
          bundle_id: id,
          category_id: catId
        }));
        const { error: syncError } = await supabase.from("bundle_categories").insert(bundleCategories);
        if (syncError) console.error("Error sincronizando categorías del paquete:", syncError);
      }
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const { id } = await request.json();
    const supabase = createServiceClient();
    const { error } = await supabase.from("bundles").update({ active: false }).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
