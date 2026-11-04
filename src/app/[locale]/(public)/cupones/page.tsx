import { createServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";
import CuponesClient from "./CuponesClient";

export const dynamic = "force-dynamic";

interface Coupon {
  id: number;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
  valid_from: string;
  valid_until: string | null;
  usage_limit: number | null;
  used_count: number;
  max_uses_per_user: number | null;
  user_id: string | null;
  active: boolean;
  personal_uses?: number;
}

export default async function CuponesPublicPage() {
  const serviceSupabase = createServiceClient();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: paymentSettings } = await serviceSupabase
    .from("payment_settings")
    .select("coupons_enabled")
    .eq("id", 1)
    .single();

  const couponsEnabled = paymentSettings?.coupons_enabled !== false;

  if (!couponsEnabled) {
    return <CuponesClient initialCoupons={[]} user={user} couponsEnabled={false} />;
  }

  let query = serviceSupabase
    .from("coupons")
    .select("*")
    .eq("active", true);

  if (user) {
    query = query.or(`user_id.is.null,user_id.eq.${user.id}`);
  } else {
    query = query.is("user_id", null);
  }

  const { data: couponsRes } = await query.order("created_at", { ascending: false });
  let coupons: Coupon[] = (couponsRes || []) as Coupon[];

  if (user && coupons.length > 0) {
    const couponIds = coupons.map((c) => c.id);
    const { data: usages } = await serviceSupabase
      .from("coupon_usages")
      .select("coupon_id")
      .eq("user_id", user.id)
      .in("coupon_id", couponIds);

    const usageCounts: Record<number, number> = {};
    (usages || []).forEach((u: any) => {
      usageCounts[u.coupon_id] = (usageCounts[u.coupon_id] || 0) + 1;
    });

    coupons = coupons.map((c) => ({
      ...c,
      personal_uses: usageCounts[c.id] || 0,
    }));
  }

  return <CuponesClient initialCoupons={coupons} user={user} couponsEnabled={true} />;
}
