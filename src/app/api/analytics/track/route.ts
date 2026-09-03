import { NextRequest, NextResponse } from "next/server";
import { createClient as createServerClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

const MAX_EVENT_TYPES = [
  "page_view",
  "add_to_cart",
  "remove_from_cart",
  "update_cart_quantity",
  "clear_cart",
  "apply_coupon",
  "remove_coupon",
  "checkout_initiated",
  "purchase",
  "product_view",
  "bundle_view",
  "service_view",
  "error_report",
  "whatsapp_share",
];

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();

    const eventType = String(payload?.event_type ?? "");
    const sessionId = String(payload?.session_id ?? "");
    const pageUrl = payload?.page_url ? String(payload.page_url).slice(0, 2048) : null;
    const eventProperties = payload?.event_properties || {};

    // Validación básica
    if (!eventType || !MAX_EVENT_TYPES.includes(eventType)) {
      return NextResponse.json({ error: "Tipo de evento no permitido" }, { status: 400 });
    }

    // Obtener el usuario actual desde las cookies (si está autenticado)
    let userId: string | null = null;
    try {
      const serverClient = await createServerClient();
      const { data } = await serverClient.auth.getUser();
      userId = data?.user?.id ?? null;
    } catch {
      userId = null;
    }

    const serviceClient = createServiceClient();
    const { error } = await serviceClient.from("analytics_events").insert({
      user_id: userId,
      session_id: sessionId,
      event_type: eventType,
      event_properties: eventProperties,
      page_url: pageUrl,
      referrer: payload?.referrer ? String(payload.referrer).slice(0, 2048) : null,
      user_agent: request.headers.get("user-agent")?.slice(0, 1024) ?? null,
      ip_address: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    });

    if (error) {
      console.error("Error insertando evento de analítica:", error);
      return NextResponse.json({ error: "Error al registrar evento" }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    // Nunca romper la app por analítica, responder 2xx
    return NextResponse.json({ ok: true });
  }
}