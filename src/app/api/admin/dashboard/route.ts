import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split("T")[0];

  const [products, coupons, orders, users, bundles, appointments, errorReports] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }).eq("active", true),
    supabase.from("coupons").select("*", { count: "exact", head: true }).eq("active", true),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("bundles").select("*", { count: "exact", head: true }).eq("active", true),
    supabase.from("orders")
      .select("*", { count: "exact", head: true })
      .not("appointment_date", "is", null)
      .gte("appointment_date", firstDay)
      .lte("appointment_date", lastDay),
    supabase.from("error_reports").select("*", { count: "exact", head: true }).eq("status", "pending"),
  ]);

  return NextResponse.json({
    products: products.count ?? 0,
    coupons: coupons.count ?? 0,
    orders: orders.count ?? 0,
    users: users.count ?? 0,
    bundles: bundles.count ?? 0,
    appointments: appointments.count ?? 0,
    errorReports: errorReports.count ?? 0,
  });
}