import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getStripe } from "@/lib/stripe/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { apiError } from "@/lib/api-error";

export async function POST(request: NextRequest) {
  const rateLimit = await checkRateLimit(
    request.headers.get("x-forwarded-for") || "unknown",
    5, 60000
  );
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Demasiados intentos. Intenta más tarde." }, { status: 429 });
  }

  const normalClient = await createClient();
  const { data: { user }, error: authError } = await normalClient.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "No autorizado. Inicia sesión para continuar." }, { status: 401 });
  }

  const body = await request.json();

  if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json({ error: "El carrito no puede estar vacío" }, { status: 400 });
  }
  if (body.total === undefined || body.total === null || isNaN(body.total)) {
    return NextResponse.json({ error: "Total inválido" }, { status: 400 });
  }

  if (Number(body.total) <= 0) {
    return NextResponse.json(
      { error: "Los pedidos con 100% de descuento ($0.00 MXN) deben procesarse directamente sin pasarela de pago." },
      { status: 400 }
    );
  }

  const requestedCharge = Number(body.stripe_amount ?? body.total);
  // Stripe México exige un cobro mínimo de $10.00 MXN (1000 centavos) por transacción.
  // Si el anticipo queda por debajo de $10.00 MXN pero el total es >= $10.00 MXN, se cobra el total completo.
  const chargeAmount = requestedCharge < 10 && Number(body.total) >= 10
    ? Number(body.total)
    : requestedCharge;
  const amountInCents = Math.round(chargeAmount * 100);

  if (amountInCents < 1000) {
    return NextResponse.json(
      { error: "El monto mínimo para pagos con tarjeta en Stripe es de $10.00 MXN." },
      { status: 400 }
    );
  }

  const stripe = getStripe();

  const origin = request.headers.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const pendingData = {
    user_id: user.id,
    checkout_data: {
      ...body,
      stripe_amount: chargeAmount,
    },
  };

  const supabase = createServiceClient();
  const { data: pending, error: insertError } = await supabase
    .from("pending_checkout")
    .insert(pendingData)
    .select("id")
    .single();

  if (insertError || !pending) {
    return apiError(insertError || new Error("No se pudo crear el registro"), "Checkout Session");
  }

  const itemsSummary = body.items
    .map((item: { quantity?: number; name?: string }) => `${item.quantity || 1}x ${item.name || "Artículo"}`)
    .join(", ")
    .slice(0, 250);

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "mxn",
          product_data: {
            name: "TechnoFix Solutions — Compra en línea",
            description: itemsSummary || `${body.items.length} artículo(s) en tu orden`,
          },
          unit_amount: amountInCents,
        },
        quantity: 1,
      },
    ],
    metadata: {
      pending_id: pending.id,
    },
    success_url: `${origin}/${body.locale || "es"}/stripe/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/${body.locale || "es"}/stripe/cancel`,
    customer_email: user.email || undefined,
  });

  await supabase
    .from("pending_checkout")
    .update({ stripe_session_id: session.id })
    .eq("id", pending.id);

  return NextResponse.json({ url: session.url });
}
