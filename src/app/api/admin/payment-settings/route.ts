// src/app/api/admin/payment-settings/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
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

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("payment_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    return apiError(error, "AdminPaymentSettings GET", 500, "admin.errors.internalServerError");
  }

  return NextResponse.json({
    ...DEFAULT_SETTINGS,
    ...(data || {}),
  });
}

export async function PUT(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const body = await request.json();

  // Quitamos el id (si viene) y forzamos id=1 con upsert
  const fields = { ...body };
  delete fields.id;
  const { error } = await supabase
    .from("payment_settings")
    .upsert({ id: 1, ...fields }, { onConflict: "id" });

  if (error) {
    return apiError(error, "AdminPaymentSettings PUT", 500, "admin.errors.internalServerError");
  }

  return NextResponse.json({ success: true });
}
