import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { apiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const { searchParams } = new URL(request.url);
  const couponId = searchParams.get("coupon_id");
  if (!couponId) return NextResponse.json({ error: "coupon_id requerido" }, { status: 400 });

  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("coupon_usages")
    .select("id, created_at, user_id, order_id")
    .eq("coupon_id", couponId)
    .order("created_at", { ascending: false });

  if (error) return apiError(error, "AdminCouponUsages GET", 500, "admin.errors.internalServerError");

  if (!data || data.length === 0) return NextResponse.json([]);

  const userIds = [...new Set(data.map((u: any) => u.user_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name")
    .in("id", userIds);

  const profileMap: Record<string, any> = {};
  (profiles || []).forEach((p: any) => { profileMap[p.id] = p; });

  const enriched = data.map((u: any) => ({
    id: u.id,
    created_at: u.created_at,
    user_id: u.user_id,
    order_id: u.order_id,
    full_name: profileMap[u.user_id]?.full_name || null,
  }));

  return NextResponse.json(enriched);
}

export async function DELETE(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const { usage_id, user_id, coupon_id } = await request.json();
  const supabase = createServiceClient();

  let targetCouponId: number | null = coupon_id || null;

  if (usage_id) {
    const { data: usage } = await supabase
      .from("coupon_usages")
      .select("coupon_id")
      .eq("id", usage_id)
      .single();
    if (usage) targetCouponId = (usage as any).coupon_id;
  }

  if (!usage_id && (!user_id || !coupon_id)) {
    return NextResponse.json({ error: "usage_id o (user_id + coupon_id) requerido", errorKey: "admin.errors.missingUsageParams" }, { status: 400 });
  }

  let query = supabase.from("coupon_usages").delete();
  if (usage_id) {
    query = query.eq("id", usage_id);
  } else {
    query = query.eq("user_id", user_id).eq("coupon_id", coupon_id);
  }

  const { error } = await query;
  if (error) return apiError(error, "AdminCouponUsages DELETE", 500, "admin.errors.internalServerError");

  if (targetCouponId) {
    const { count } = await supabase
      .from("coupon_usages")
      .select("*", { count: "exact", head: true })
      .eq("coupon_id", targetCouponId);

    await supabase
      .from("coupons")
      .update({ used_count: count ?? 0 })
      .eq("id", targetCouponId);
  }

  return NextResponse.json({ success: true });
}
