import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const isProduction = process.env.NODE_ENV === "production";
  if (isProduction) {
    return NextResponse.json({ required: true, disabled: true });
  }

  const isRequired = !!process.env.MASTER_ADMIN_PASSWORD;
  return NextResponse.json({ required: isRequired, disabled: false });
}