import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getStripe } from "@/lib/stripe/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.json({ error: "Falta session_id" }, { status: 400 });
  }

  const supabase = createServiceClient();

  const { data: pending, error } = await supabase
    .from("pending_checkout")
    .select("id, user_id, order_id, stripe_payment_intent_id, checkout_data")
    .eq("stripe_session_id", sessionId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Error al consultar" }, { status: 500 });
  }

  if (!pending) {
    return NextResponse.json({ status: "pending" });
  }

  if (!pending.order_id) {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status === "paid") {
      const checkoutData = pending.checkout_data as any;
      const chargedAmount = checkoutData.stripe_amount ?? checkoutData.total;

      const { data: result, error: rpcError } = await supabase.rpc("create_order", {
        p_user_id: pending.user_id,
        p_total: checkoutData.total,
        p_shipping_address: checkoutData.shipping_address || {},
        p_appointment_slot_id: checkoutData.appointment_slot_id || null,
        p_appointment_date: checkoutData.appointment_date || null,
        p_appointment_time: checkoutData.appointment_time || null,
        p_payment_method: "card",
        p_items: checkoutData.items,
        p_coupon_id: checkoutData.coupon_id || null,
      });

      if (rpcError) {
        return NextResponse.json({ error: rpcError.message }, { status: 500 });
      }

      const newOrder = typeof result === "string" ? JSON.parse(result) : result;

      await supabase
        .from("orders")
        .update({ charged_amount: chargedAmount })
        .eq("id", newOrder.id);

      await supabase
        .from("pending_checkout")
        .update({
          order_id: newOrder.id,
          stripe_payment_intent_id: session.payment_intent as string,
        })
        .eq("id", pending.id);

      return NextResponse.json({
        status: "completed",
        order: { id: newOrder.id, created_at: newOrder.created_at, total: newOrder.total },
      });
    }
    return NextResponse.json({ status: "pending" });
  }

  const { data: order } = await supabase
    .from("orders")
    .select("id, created_at, total")
    .eq("id", pending.order_id)
    .single();

  return NextResponse.json({
    status: "completed",
    order,
  });
}
