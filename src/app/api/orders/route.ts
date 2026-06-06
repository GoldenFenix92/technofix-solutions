import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";
import { verifyAdminAccess } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/rate-limit";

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

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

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

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

// POST: crear una nueva orden desde el checkout (usuario autenticado)
export async function POST(request: NextRequest) {
  const rateLimit = await checkRateLimit(
    request.headers.get("x-forwarded-for") || "unknown",
    5, // máximo 5 pedidos por minuto por IP para evitar spam
    60000
  );
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Demasiados pedidos en poco tiempo. Intenta más tarde." }, { status: 429 });
  }

  // Obtener sesión del usuario usando el cliente normal (cookies)
  const normalClient = await createClient();
  const { data: { user }, error: authError } = await normalClient.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "No autorizado. Inicia sesión para continuar." }, { status: 401 });
  }

  const body = await request.json();

  // Validaciones básicas
  if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json({ error: "El carrito no puede estar vacío" }, { status: 400 });
  }
  if (!body.total || isNaN(body.total)) {
    return NextResponse.json({ error: "Total inválido" }, { status: 400 });
  }

  const serviceClient = createServiceClient();

  // Insertar la orden
  const { data: newOrder, error: orderError } = await serviceClient
    .from("orders")
    .insert({
      user_id: user.id,
      status: "pending",
      total: body.total,
      coupon_id: body.coupon_id || null,
      shipping_address: body.shipping_address || {},
      appointment_slot_id: body.appointment_slot_id || null,
      appointment_date: body.appointment_date || null,
      appointment_time: body.appointment_time || null,
      payment_method: body.payment_method || "transfer",
    })
    .select()
    .single();

  if (orderError || !newOrder) {
    return NextResponse.json({ error: orderError?.message || "Error al crear la orden" }, { status: 500 });
  }

  // Insertar los items de la orden
  const orderItems = body.items.map((item: any) => ({
    order_id: newOrder.id,
    product_id: item.product_id,
    quantity: item.quantity,
    price_at_time: item.price,
    selected_variation: item.selectedVariation || null,
  }));

  const { error: itemsError } = await serviceClient.from("order_items").insert(orderItems);

  if (itemsError) {
    // Si falla la inserción de items, eliminamos la orden para mantener consistencia
    await serviceClient.from("orders").delete().eq("id", newOrder.id);
    return NextResponse.json({ error: itemsError.message }, { status: 500 });
  }

  // Incrementar used_count del cupón si se aplicó uno
  if (body.coupon_id) {
    const { data: coupon } = await serviceClient
      .from("coupons")
      .select("used_count")
      .eq("id", body.coupon_id)
      .single();

    if (coupon) {
      await serviceClient
        .from("coupons")
        .update({ used_count: (coupon.used_count || 0) + 1 })
        .eq("id", body.coupon_id);

      // Registrar el uso en la tabla coupon_usages para límites por usuario
      await serviceClient
        .from("coupon_usages")
        .insert({
          coupon_id: body.coupon_id,
          user_id: user.id,
          order_id: newOrder.id
        });
    }
  }

  return NextResponse.json(newOrder, { status: 201 });
}