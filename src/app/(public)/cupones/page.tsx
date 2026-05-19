import { createServiceClient } from "@/lib/supabase/service";
import CuponesClient from "./CuponesClient";

// Incremental Static Regeneration (ISR) - revalidate coupons every 60 seconds
export const revalidate = 60;

interface Coupon {
  id: number;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
  valid_from: string;
  valid_until: string | null;
  active: boolean;
}

export default async function CuponesPublicPage() {
  const supabase = createServiceClient();
  
  const { data: couponsRes } = await supabase
    .from("coupons")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false });

  const coupons: Coupon[] = (couponsRes || []) as Coupon[];

  return <CuponesClient initialCoupons={coupons} />;
}
