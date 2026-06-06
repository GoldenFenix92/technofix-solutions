import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { apiError } from "@/lib/api-error";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { data, error } = await supabase
    .from("coupon_usages")
    .select("id, created_at, coupon_id, order_id, coupons(code, discount_type, discount_value), orders(id, status, total)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return apiError(error, "Coupon Usages GET");
  return NextResponse.json(data);
}
