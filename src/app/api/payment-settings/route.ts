// src/app/api/payment-settings/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { apiError } from "@/lib/api-error";

const DEFAULT_SETTINGS = {
  bank_name: "",
  account_holder: "",
  interbank_key: "",
  min_percentage: 50,
  accept_cash: false,
  accept_paypal: false,
  accept_mercadopago: false,
  accept_stripe: false,
  coupons_enabled: true,
};

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payment_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    return apiError(error, "Payment Settings GET");
  }

  return NextResponse.json({
    ...DEFAULT_SETTINGS,
    ...(data || {}),
  });
}
