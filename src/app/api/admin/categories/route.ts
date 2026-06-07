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
      .from("categories")
      .select("*")
      .order("id", { ascending: true });

    if (error) return apiError(error, "AdminCategories GET", 500, "admin.errors.internalServerError");
    return NextResponse.json(data);
  } catch (err: any) {
    return apiError(err, "AdminCategories GET", 500, "admin.errors.internalServerError");
  }
}

export async function POST(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const supabase = createServiceClient();
    const body = await request.json();
    const { name_es, name_en, slug } = body;

    if (!name_es || !name_en || !slug) {
      return NextResponse.json({ error: "Faltan campos", errorKey: "admin.errors.missingFields" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("categories")
      .insert({ name_es, name_en, slug })
      .select()
      .single();

    if (error) return apiError(error, "AdminCategories POST", 500, "admin.errors.internalServerError");
    return NextResponse.json(data, { status: 201 });
  } catch (err: any) {
    return apiError(err, "AdminCategories POST", 500, "admin.errors.internalServerError");
  }
}
