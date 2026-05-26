import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const { password } = await request.json();
  const masterPassword = process.env.MASTER_ADMIN_PASSWORD;

  if (!masterPassword) {
    // Si no hay contraseña maestra configurada, se permite el acceso
    console.log("[verify-master-password] No hay MASTER_ADMIN_PASSWORD configurada. Permitiendo acceso.");
    return NextResponse.json({ valid: true });
  }

  if (password === masterPassword) {
    return NextResponse.json({ valid: true });
  }

  return NextResponse.json({ valid: false }, { status: 403 });
}