import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { apiError } from "@/lib/api-error";

const ALLOWED_TABLES = [
  "categories", "products", "bundles", "bundle_items", "coupons",
  "coupon_usages", "orders", "order_items", "profiles",
  "notifications", "notification_reads", "external_products",
  "favorites", "appointment_slots", "payment_settings", "admin_keys",
];

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const { table, search, column, limit = 100, offset = 0 } = await request.json();

  if (!table || !ALLOWED_TABLES.includes(table)) {
    return NextResponse.json({ error: "Tabla no válida" }, { status: 400 });
  }

  const supabase = createServiceClient();

  let query = supabase.from(table).select("*", { count: "exact" });

  if (search && column) {
    query = query.ilike(column, `%${search}%`);
  }

  query = query.range(offset, offset + limit - 1).order("id", { ascending: false });

  const { data, error, count } = await query;

  if (error) return apiError(error, "AdminTableData POST");

  return NextResponse.json({
    data: data || [],
    total: count ?? 0,
    offset,
    limit,
  });
}
