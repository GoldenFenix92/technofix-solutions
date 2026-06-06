// src/app/api/payment-settings/route.ts
import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { apiError } from "@/lib/api-error";

const DEFAULT_SETTINGS = {
  bank_name: "",
  account_holder: "",
  interbank_key: "",
  min_percentage: 50,
  accept_cash: false,
  accept_paypal: false,
  accept_mercadopago: false,
};

export async function GET() {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("payment_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    return apiError(error, "Payment Settings GET");
  }

  return NextResponse.json(data || DEFAULT_SETTINGS);
}
