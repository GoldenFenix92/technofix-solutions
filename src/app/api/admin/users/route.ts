import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function GET() {
  const supabase = createServiceClient();

  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
  if (authError) return NextResponse.json({ error: authError.message }, { status: 500 });

  const usersWithEmail = profiles.map((profile) => {
    const authUser = authUsers.users.find((u) => u.id === profile.id);
    return {
      ...profile,
      email: authUser?.email || "Email no disponible",
      last_sign_in: authUser?.last_sign_in_at || null,
    };
  });

  return NextResponse.json(usersWithEmail);
}

export async function POST(request: NextRequest) {
  const supabase = createServiceClient();
  const { email, password, full_name, phone, role } = await request.json();

  if (!email || !password) {
    return NextResponse.json({ error: "Email y contraseña son requeridos" }, { status: 400 });
  }

  // Crear usuario en auth.users
  const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name, phone },
  });

  if (authError) return NextResponse.json({ error: authError.message }, { status: 500 });

  // Actualizar el perfil con datos adicionales y rol
  const { error: profileError } = await supabase
    .from("profiles")
    .update({ full_name, phone, role: role || "customer" })
    .eq("id", authUser.user.id);

  if (profileError) return NextResponse.json({ error: profileError.message }, { status: 500 });

  return NextResponse.json({ success: true, user: authUser.user }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const supabase = createServiceClient();
  const { id, full_name, phone, role } = await request.json();

  if (!id) return NextResponse.json({ error: "ID de usuario requerido" }, { status: 400 });

  const updates: any = {};
  if (full_name !== undefined) updates.full_name = full_name;
  if (phone !== undefined) updates.phone = phone;
  if (role !== undefined) updates.role = role;

  const { error } = await supabase.from("profiles").update(updates).eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const supabase = createServiceClient();
  const { id } = await request.json();

  if (!id) return NextResponse.json({ error: "ID de usuario requerido" }, { status: 400 });

  // Eliminar de auth.users (el perfil se elimina en cascada)
  const { error } = await supabase.auth.admin.deleteUser(id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}