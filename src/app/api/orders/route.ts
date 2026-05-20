import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Obtener sesión del usuario desde la cookie
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { items, shipping_address, coupon_id, total } = await request.json();

    if (!items?.length) {
      return NextResponse.json({ error: "No hay productos" }, { status: 400 });
    }

    const serviceSupabase = createServiceClient();

    // Crear orden
    const { data: order, error: orderError } = await serviceSupabase
      .from("orders")
      .insert({
        user_id: user.id,
        total,
        coupon_id: coupon_id || null,
        shipping_address,
        status: "pending",
      })
      .select()
      .single();

    if (orderError) {
      return NextResponse.json({ error: orderError.message }, { status: 500 });
    }

    // Insertar items
    const orderItems = items.map((item: any) => ({
      order_id: order.id,
      product_id: item.product_id,
      quantity: item.quantity,
      price_at_time: item.price,
    }));

    const { error: itemsError } = await serviceSupabase.from("order_items").insert(orderItems);
    if (itemsError) {
      return NextResponse.json({ error: itemsError.message }, { status: 500 });
    }

    // Incrementar used_count del cupón si se aplicó
    if (coupon_id) {
      const { error: rpcError } = await serviceSupabase.rpc("increment_coupon_used_count", { coupon_id });
      if (rpcError) {
        console.warn("RPC increment_coupon_used_count falló, intentando actualización directa:", rpcError);
        // Fallback: obtener valor actual e incrementar
        const { data: coupon } = await serviceSupabase
          .from("coupons")
          .select("used_count")
          .eq("id", coupon_id)
          .single();
        
        if (coupon) {
          await serviceSupabase
            .from("coupons")
            .update({ used_count: (coupon.used_count || 0) + 1 })
            .eq("id", coupon_id);
        }
      }
    }

    return NextResponse.json({ orderId: order.id }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
