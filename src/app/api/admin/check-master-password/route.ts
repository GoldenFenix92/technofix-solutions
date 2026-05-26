import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const isRequired = !!process.env.MASTER_ADMIN_PASSWORD;
  return NextResponse.json({ required: isRequired });
}