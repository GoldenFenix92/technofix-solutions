import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("external_products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const supabase = createServiceClient();
    const body = await request.json();

    const { data, error } = await supabase.from("external_products").insert(body).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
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

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const { id } = await request.json();
    const supabase = createServiceClient();
    const { error } = await supabase.from("external_products").update({ active: false }).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
