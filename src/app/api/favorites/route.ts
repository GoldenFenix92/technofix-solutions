import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { apiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  const supabase = createServiceClient();
  const authHeader = request.headers.get("Authorization");
  if (!authHeader) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const token = authHeader.replace("Bearer ", "");
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { data, error } = await supabase
    .from("favorites")
    .select("*, external_products(*)")
    .eq("user_id", user.id);

  if (error) return apiError(error, "Favorites GET");
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const supabase = createServiceClient();
  const authHeader = request.headers.get("Authorization");
  if (!authHeader) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const token = authHeader.replace("Bearer ", "");
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { product_id } = await request.json();
  const { data, error } = await supabase
    .from("favorites")
    .insert({ user_id: user.id, product_id })
    .select()
    .single();

  if (error) return apiError(error, "Favorites POST");
  return NextResponse.json(data, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const supabase = createServiceClient();
  const authHeader = request.headers.get("Authorization");
  if (!authHeader) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const token = authHeader.replace("Bearer ", "");
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { product_id } = await request.json();
  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("user_id", user.id)
    .eq("product_id", product_id);

  if (error) return apiError(error, "Favorites DELETE");
  return NextResponse.json({ success: true });
}
