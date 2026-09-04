import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/api-auth";
import { createServiceClient } from "@/lib/supabase/service";

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const serviceClient = createServiceClient();
  const { count: masterCount, error: masterError } = await serviceClient
    .from("master_keys")
    .select("*", { count: "exact", head: true });

  const isConfigured = masterCount !== null && masterCount > 0 && !masterError;

  return NextResponse.json({ required: true, configured: isConfigured });
}