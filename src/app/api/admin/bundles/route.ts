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
      .select("*")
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
    const { items, ...bundleData } = body;

    const { data: bundle, error } = await supabase
      .from("bundles")
      .insert(bundleData)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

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
    const { id, items, ...bundleData } = body;

    const { error } = await supabase
      .from("bundles")
      .update(bundleData)
      .eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    if (items) {
      // Eliminar items previos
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
