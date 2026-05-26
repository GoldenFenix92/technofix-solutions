import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { password } = await request.json();
  const masterPassword = process.env.MASTER_ADMIN_PASSWORD;

  console.log("[verify-master-password] Contraseña recibida:", password);
  console.log("[verify-master-password] Contraseña esperada:", masterPassword);
  console.log("[verify-master-password] ¿Coinciden?:", password === masterPassword);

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