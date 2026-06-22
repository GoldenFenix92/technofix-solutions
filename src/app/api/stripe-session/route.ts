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
    .select("order_id, stripe_payment_intent_id, checkout_data")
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
      return NextResponse.json({ status: "processing" });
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
