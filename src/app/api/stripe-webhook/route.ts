import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook secret no configurado" }, { status: 500 });
  }

  const body = await request.text();
  const signature = request.headers.get("stripe-signature") || "";

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Firma inválida" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const pendingId = session.metadata?.pending_id;

    if (!pendingId) {
      return NextResponse.json({ error: "Sin pending_id en metadata" }, { status: 400 });
    }

    const supabase = createServiceClient();

    const { data: pending, error: findError } = await supabase
      .from("pending_checkout")
      .select("*")
      .eq("id", pendingId)
      .single();

    if (findError || !pending) {
      return NextResponse.json({ error: "Pending checkout no encontrado" }, { status: 404 });
    }

    if (pending.order_id) {
      return NextResponse.json({ message: "Orden ya procesada" });
    }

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
      .eq("id", pendingId);
  }

  return NextResponse.json({ received: true });
}
