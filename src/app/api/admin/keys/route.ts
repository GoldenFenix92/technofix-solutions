import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import crypto from "crypto";

// GET: listar claves activas (sin mostrar el hash)
export async function GET() {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("admin_keys")
    .select("id, created_at, expires_at, is_active")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// POST: generar nueva clave (devuelve la clave en texto plano una sola vez)
export async function POST() {
  const supabase = createServiceClient();

  // Generar clave aleatoria
  const plainKey = crypto.randomUUID(); // ejemplo: "550e8400-e29b-41d4-a716-446655440000"
  const hash = crypto.createHash("sha256").update(plainKey).digest("hex");

  // Desactivar todas las claves activas anteriores (solo una puede estar activa)
  await supabase.from("admin_keys").update({ is_active: false }).eq("is_active", true);

  // Insertar la nueva clave activa
  const { data, error } = await supabase
    .from("admin_keys")
    .insert({
      key_hash: hash,
      is_active: true,
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 días
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Devolver la clave en texto plano solo en esta respuesta
  return NextResponse.json({ id: data.id, key: plainKey }, { status: 201 });
}

// DELETE: revocar (desactivar) una clave por ID
export async function DELETE(request: NextRequest) {
  const supabase = createServiceClient();
  const { id } = await request.json();
  if (!id) return NextResponse.json({ error: "ID requerido" }, { status: 400 });

  const { error } = await supabase
    .from("admin_keys")
    .update({ is_active: false })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}