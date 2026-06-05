import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const { title, message, link, user_id, type } = body;

  if (!title || !message) {
    return NextResponse.json({ error: "Título y mensaje son requeridos" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("notifications")
    .insert({
      user_id: user_id || null,
      type: type || "general",
      title_es: title,
      title_en: title,
      body_es: message,
      body_en: message,
      link: link || null,
      active: true,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message, code: error.code, details: error.details },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, notification: data }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const body = await request.json();
  const { id, title, message, link, type, active } = body;

  if (!id) return NextResponse.json({ error: "id requerido" }, { status: 400 });

  const updates: Record<string, any> = {};
  if (title !== undefined) { updates.title_es = title; updates.title_en = title; }
  if (message !== undefined) { updates.body_es = message; updates.body_en = message; }
  if (link !== undefined) updates.link = link;
  if (type !== undefined) updates.type = type;
  if (active !== undefined) updates.active = active;

  const { data, error } = await supabase
    .from("notifications")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, notification: data });
}

export async function DELETE(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { id, hard } = await request.json();

  if (!id) return NextResponse.json({ error: "id requerido" }, { status: 400 });

  if (hard) {
    const { error } = await supabase.from("notifications").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, hard: true });
  }

  const { error } = await supabase
    .from("notifications")
    .update({ active: false })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, hard: false });
}
