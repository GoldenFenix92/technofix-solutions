import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { apiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("external_products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return apiError(error, "AdminExternalProducts GET", 500, "admin.errors.internalServerError");
    return NextResponse.json(data);
  } catch (err: any) {
    return apiError(err, "AdminExternalProducts GET", 500, "admin.errors.internalServerError");
  }
}

export async function POST(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const supabase = createServiceClient();
    const body = await request.json();

    const { data, error } = await supabase.from("external_products").insert(body).select().single();
    if (error) return apiError(error, "AdminExternalProducts POST", 500, "admin.errors.internalServerError");
    return NextResponse.json(data, { status: 201 });
  } catch (err: any) {
    return apiError(err, "AdminExternalProducts POST", 500, "admin.errors.internalServerError");
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const supabase = createServiceClient();
    const body = await request.json();
    const id = body.id;
    delete body.id;

    const { data, error } = await supabase
      .from("external_products")
      .update(body)
      .eq("id", id)
      .select()
      .single();

    if (error) return apiError(error, "AdminExternalProducts PUT", 500, "admin.errors.internalServerError");
    return NextResponse.json(data);
  } catch (err: any) {
    return apiError(err, "AdminExternalProducts PUT", 500, "admin.errors.internalServerError");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const { id } = await request.json();
    const supabase = createServiceClient();
    const { error } = await supabase.from("external_products").update({ active: false }).eq("id", id);
    if (error) return apiError(error, "AdminExternalProducts DELETE", 500, "admin.errors.internalServerError");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return apiError(err, "AdminExternalProducts DELETE", 500, "admin.errors.internalServerError");
  }
}
