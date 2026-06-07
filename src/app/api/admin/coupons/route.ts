import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { apiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return apiError(error, "AdminCoupons GET", 500, "admin.errors.internalServerError");
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const body = await request.json();
  const { data, error } = await supabase.from("coupons").insert(body).select().single();
  if (error) return apiError(error, "AdminCoupons POST", 500, "admin.errors.internalServerError");
  return NextResponse.json(data, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const body = await request.json();
  const { id, ...fields } = body;
  const { data, error } = await supabase
    .from("coupons")
    .update(fields)
    .eq("id", id)
    .select()
    .single();
  if (error) return apiError(error, "AdminCoupons PUT", 500, "admin.errors.internalServerError");
  return NextResponse.json(data);
}

export async function DELETE(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const { id } = await request.json();
  const supabase = createServiceClient();
  const { error } = await supabase.from("coupons").update({ active: false }).eq("id", id);
  if (error) return apiError(error, "AdminCoupons DELETE", 500, "admin.errors.internalServerError");
  return NextResponse.json({ success: true });
}