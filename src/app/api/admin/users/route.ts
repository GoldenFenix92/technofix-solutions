import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();

  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: authUsers, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) return NextResponse.json({ error: listError.message }, { status: 500 });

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
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { email, password, full_name, phone, role } = await request.json();

  if (!email || !password) {
    return NextResponse.json({ error: "Email y contraseña son requeridos" }, { status: 400 });
  }

  // Crear usuario en auth.users
  const { data: authUser, error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name, phone },
  });

  if (createError || !authUser?.user) {
    return NextResponse.json({ error: createError?.message || "Error al crear el usuario en Auth" }, { status: 500 });
  }

  // Actualizar el perfil con datos adicionales y rol
  const { error: profileError } = await supabase
    .from("profiles")
    .update({ full_name, phone, role: role || "customer" })
    .eq("id", authUser.user.id);

  if (profileError) return NextResponse.json({ error: profileError.message }, { status: 500 });

  return NextResponse.json({ success: true, user: authUser.user }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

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
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { id } = await request.json();

  if (!id) return NextResponse.json({ error: "ID de usuario requerido" }, { status: 400 });

  // Prevenir auto-eliminación
  const { data: { user: currentUser } } = await supabase.auth.getUser();
  if (currentUser?.id === id) {
    return NextResponse.json({ error: "No puedes eliminarte a ti mismo" }, { status: 400 });
  }

  // 1. Eliminar referencias a auth.users.id (sin ON DELETE CASCADE en la BD)
  const { error: errReads } = await supabase.from("notification_reads").delete().eq("user_id", id);
  if (errReads) return NextResponse.json({ error: errReads.message }, { status: 500 });

  const { error: errNotifs } = await supabase.from("notifications").delete().eq("user_id", id);
  if (errNotifs) return NextResponse.json({ error: errNotifs.message }, { status: 500 });

  const { error: errCoupons } = await supabase.from("coupons").delete().eq("user_id", id);
  if (errCoupons) return NextResponse.json({ error: errCoupons.message }, { status: 500 });

  // 2. Eliminar órdenes (order_items tiene ON DELETE CASCADE)
  const { data: orders } = await supabase.from("orders").select("id").eq("user_id", id);
  if (orders && orders.length > 0) {
    const orderIds = orders.map((o) => o.id);
    const { error: errItems } = await supabase.from("order_items").delete().in("order_id", orderIds);
    if (errItems) return NextResponse.json({ error: errItems.message }, { status: 500 });
    const { error: errOrders } = await supabase.from("orders").delete().eq("user_id", id);
    if (errOrders) return NextResponse.json({ error: errOrders.message }, { status: 500 });
  }

  // 3. Eliminar perfil
  const { error: errProfile } = await supabase.from("profiles").delete().eq("id", id);
  if (errProfile) return NextResponse.json({ error: errProfile.message }, { status: 500 });

  // 4. Eliminar de auth.users
  const { error } = await supabase.auth.admin.deleteUser(id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}