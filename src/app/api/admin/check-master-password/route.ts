import { NextResponse } from "next/server";

export async function GET() {
  const isRequired = !!process.env.MASTER_ADMIN_PASSWORD;
  return NextResponse.json({ required: isRequired });
}