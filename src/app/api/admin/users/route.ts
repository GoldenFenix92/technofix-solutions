import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function GET() {
  const supabase = createServiceClient();

  // Obtener todos los perfiles
  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Obtener emails de auth.users (necesita service_role)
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
