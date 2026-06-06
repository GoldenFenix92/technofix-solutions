import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const rateLimit = await checkRateLimit(request.headers.get("x-forwarded-for") || "unknown", 30, 60000);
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
    orders.map(async (order) => {
      const [profileRes, couponRes, itemsRes] = await Promise.all([
        supabase.from("profiles").select("full_name, phone").eq("id", order.user_id).single(),
        order.coupon_id
          ? supabase.from("coupons").select("code, discount_type, discount_value").eq("id", order.coupon_id).single()
          : Promise.resolve({ data: null }),
        supabase.from("order_items").select("id, quantity, price_at_time, products(name_es, image_url)").eq("order_id", order.id),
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

export async function PUT(request: NextRequest) {
  const rateLimit = await checkRateLimit(request.headers.get("x-forwarded-for") || "unknown", 20, 60000);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Demasiadas peticiones" }, { status: 429 });
  }

  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const body = await request.json();
  const { id, status, appointment_date, appointment_time, shipping_address, hidden_by_admin } = body;

  if (!id) {
    return NextResponse.json({ error: "ID de orden requerido" }, { status: 400 });
  }

  // Solo validar estado si se envió
  if (status) {
    const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Estado no válido" }, { status: 400 });
    }
  }

  // Construir objeto de actualización solo con los campos enviados
  const updateData: Record<string, any> = {};

  if (status !== undefined) updateData.status = status;
  if (appointment_date !== undefined) updateData.appointment_date = appointment_date || null;
  if (appointment_time !== undefined) updateData.appointment_time = appointment_time || null;
  if (shipping_address !== undefined) updateData.shipping_address = shipping_address;
  if (hidden_by_admin !== undefined) updateData.hidden_by_admin = hidden_by_admin;

  if (Object.keys(updateData).length === 0) {
    return NextResponse.json({ error: "No hay campos para actualizar" }, { status: 400 });
  }

  const { error } = await supabase
    .from("orders")
    .update(updateData)
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}