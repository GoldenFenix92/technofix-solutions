import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/api-auth";
import { createServiceClient } from "@/lib/supabase/service";

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const serviceClient = createServiceClient();
  const { count, error } = await serviceClient
    .from("admin_keys")
    .select("*", { count: "exact", head: true })
    .eq("is_active", true);

  // Si hay alguna clave dinámica activa, deshabilitamos el uso de la clave maestra
  const hasActiveKeys = count !== null && count > 0 && !error;

  if (hasActiveKeys) {
    return NextResponse.json({ required: true, disabled: true });
  }

  const { count: masterCount, error: masterError } = await serviceClient
    .from("master_keys")
    .select("*", { count: "exact", head: true });

  const isRequired = masterCount !== null && masterCount > 0 && !masterError;

  return NextResponse.json({ required: isRequired, disabled: false });
}