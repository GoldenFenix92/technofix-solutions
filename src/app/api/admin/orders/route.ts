import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const rateLimit = checkRateLimit(request.headers.get("x-forwarded-for") || "unknown", 30, 60000);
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
        order.coupon_id ? supabase.from("coupons").select("code, discount_type, discount_value").eq("id", order.coupon_id).single() : Promise.resolve({ data: null }),
        supabase.from("order_items").select("id, quantity, price_at_time, products(name_es, image_url)").eq("order_id", order.id)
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
  const rateLimit = checkRateLimit(request.headers.get("x-forwarded-for") || "unknown", 20, 60000);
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
