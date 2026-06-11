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
  try {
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
  if (body.total === undefined || body.total === null || isNaN(body.total)) {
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
    return apiError(orderError || new Error("Error al crear la orden"), "Orders POST");
  }

  // Expandir bundles a sus productos individuales
  const expandedItems: any[] = [];
  for (const item of body.items) {
    if (item.isBundle) {
      const { data: bundleProducts, error: bundleError } = await serviceClient
        .from("bundle_items")
        .select("product_id, quantity")
        .eq("bundle_id", item.product_id);

      if (bundleError || !bundleProducts || bundleProducts.length === 0) {
        await serviceClient.from("orders").delete().eq("id", newOrder.id);
        return apiError(bundleError || new Error("Bundle sin productos"), "Orders POST bundle expand");
      }

      // Obtener precios reales de los productos del bundle
      const bundleProductIds = bundleProducts.map((bp: any) => bp.product_id);
      const { data: productsData } = await serviceClient
        .from("products")
        .select("id, price")
        .in("id", bundleProductIds);

      const priceMap = new Map((productsData || []).map((p: any) => [p.id, p.price]));

      for (const bp of bundleProducts) {
        expandedItems.push({
          order_id: newOrder.id,
          product_id: bp.product_id,
          quantity: bp.quantity,
          price_at_time: priceMap.get(bp.product_id) ?? 0,
          selected_variation: null,
        });
      }
    } else {
      expandedItems.push({
        order_id: newOrder.id,
        product_id: item.product_id,
        quantity: item.quantity,
        price_at_time: item.price,
        selected_variation: item.selectedVariation || null,
      });
    }
  }

  const { error: itemsError } = await serviceClient.from("order_items").insert(expandedItems);

  if (itemsError) {
    // Si falla la inserción de items, eliminamos la orden para mantener consistencia
    await serviceClient.from("orders").delete().eq("id", newOrder.id);
    return apiError(itemsError, "Orders POST items");
  }

  // Validar y registrar uso del cupón de forma atómica via RPC
  if (body.coupon_id) {
    const { data: couponResult, error: couponRpcError } = await serviceClient
      .rpc("use_coupon", {
        p_coupon_id: body.coupon_id,
        p_user_id: user.id,
        p_order_id: newOrder.id,
      });

    if (couponRpcError || !couponResult) {
      // Si el RPC falla, eliminar la orden para mantener consistencia
      await serviceClient.from("orders").delete().eq("id", newOrder.id);
      return apiError(
        couponRpcError || new Error("Error al procesar el cupón"),
        "Orders POST coupon RPC"
      );
    }

    // couponResult es un jsonb: { valid: boolean, error?: string }
    const result = typeof couponResult === "string" ? JSON.parse(couponResult) : couponResult;

    if (!result.valid) {
      // Cupón inválido — eliminar la orden y retornar error claro
      await serviceClient.from("orders").delete().eq("id", newOrder.id);
      return NextResponse.json(
        { error: result.error || "Cupón no válido" },
        { status: 400 }
      );
    }
  }

  return NextResponse.json(newOrder, { status: 201 });
  } catch (err) {
    console.error("[Debug] Unhandled error in POST /api/orders:", err instanceof Error ? err.stack : JSON.stringify(err));
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}