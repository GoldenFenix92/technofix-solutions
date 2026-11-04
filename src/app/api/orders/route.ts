import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";
import { verifyAdminAccess } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { apiError } from "@/lib/api-error";

// GET: listado de órdenes (solo admin)
export async function GET(request: NextRequest) {
  const rateLimit = await checkRateLimit(
    request.headers.get("x-forwarded-for") || "unknown",
    30,
    60000
  );
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Demasiadas peticiones" }, { status: 429 });
  }

  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  let query = supabase.from("orders").select("*").order("created_at", { ascending: false });

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  const { data: orders, error } = await query;

  if (error) return apiError(error, "Orders GET");

  const enrichedOrders = await Promise.all(
    orders.map(async (order: any) => {
      const [profileRes, couponRes, itemsRes] = await Promise.all([
        supabase.from("profiles").select("full_name, phone").eq("id", order.user_id).single(),
        order.coupon_id
          ? supabase.from("coupons").select("code, discount_type, discount_value").eq("id", order.coupon_id).single()
          : Promise.resolve({ data: null }),
        supabase.from("order_items").select("id, quantity, price_at_time, selected_variation, products(name_es, image_url)").eq("order_id", order.id),
      ]);
      return {
        ...order,
        profiles: profileRes.data,
        coupons: couponRes.data,
        order_items: itemsRes.data || [],
      };
    })
  );

  return NextResponse.json(enrichedOrders);
}

// PUT: actualizar estado de una orden (solo admin)
export async function PUT(request: NextRequest) {
  const rateLimit = await checkRateLimit(
    request.headers.get("x-forwarded-for") || "unknown",
    20,
    60000
  );
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Demasiadas peticiones" }, { status: 429 });
  }

  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { id, status } = await request.json();

  if (!id || !status) {
    return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 });
  }

  const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Estado no válido" }, { status: 400 });
  }

  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", id);

  if (error) return apiError(error, "Orders PUT");
  return NextResponse.json({ success: true });
}

// POST: crear una nueva orden desde el checkout (usuario autenticado)
export async function POST(request: NextRequest) {
  const rateLimit = await checkRateLimit(
    request.headers.get("x-forwarded-for") || "unknown",
    5, 60000
  );
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Demasiados pedidos en poco tiempo. Intenta más tarde." }, { status: 429 });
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

  const serviceClient = createServiceClient();

  const normalizedPaymentMethod = body.payment_method === "stripe" ? "card" : (body.payment_method || "transfer");

  const { data: result, error: rpcError } = await serviceClient.rpc("create_order", {
    p_user_id: user.id,
    p_total: body.total,
    p_shipping_address: body.shipping_address || {},
    p_appointment_slot_id: body.appointment_slot_id || null,
    p_appointment_date: body.appointment_date || null,
    p_appointment_time: body.appointment_time || null,
    p_payment_method: normalizedPaymentMethod,
    p_items: body.items,
    p_coupon_id: body.coupon_id || null,
  });

  if (rpcError) {
    const message = rpcError.message?.includes("Cupon invalido")
      ? rpcError.message.replace("Cupon invalido: ", "")
      : "Error interno del servidor";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const newOrder = typeof result === "string" ? JSON.parse(result) : result;

  if (Number(body.total) === 0 && newOrder?.id) {
    await serviceClient
      .from("orders")
      .update({ charged_amount: 0 })
      .eq("id", newOrder.id);
  }

  return NextResponse.json(newOrder, { status: 201 });
}