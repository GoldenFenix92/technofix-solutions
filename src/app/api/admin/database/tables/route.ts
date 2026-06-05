import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();

  // Intentar usar la vista table_columns (no requiere función custom)
  const { data: viewData, error: viewError } = await supabase
    .from("table_columns")
    .select("table_name, column_name, data_type, is_nullable, ordinal_position")
    .order("table_name", { ascending: true })
    .order("ordinal_position", { ascending: true });

  if (!viewError && viewData) {
    return buildTablesResponse(viewData);
  }

  // Fallback: si la vista no existe, probar RPC get_tables_info
  const { data: rpcData, error: rpcError } = await supabase.rpc("get_tables_info");

  if (!rpcError && rpcData) {
    return buildTablesResponse(rpcData);
  }

  // Último fallback: devolver lista hardcodeada de tablas conocidas
  console.warn("No se pudo obtener información de tablas:", viewError || rpcError);
  const fallback = [
    "categories", "products", "product_categories", "bundles", "bundle_items",
    "coupons", "coupon_usages", "orders", "order_items", "profiles",
    "notifications", "notification_reads", "external_products",
    "favorites", "appointment_slots", "payment_settings", "admin_keys",
  ].map((name) => ({ name, columns: [] }));

  return NextResponse.json(fallback);
}

function buildTablesResponse(data: any[]) {
  const tablesMap = new Map<string, { columns: any[]; size?: string }>();
  (data || []).forEach((row: any) => {
    const tableName = row.table_name;
    if (!tablesMap.has(tableName)) {
      tablesMap.set(tableName, { columns: [], size: undefined });
    }
    tablesMap.get(tableName)!.columns.push({
      column_name: row.column_name,
      data_type: row.data_type,
      is_nullable: row.is_nullable,
      ordinal_position: row.ordinal_position,
    });
  });

  const result = Array.from(tablesMap.entries()).map(([name, info]) => ({
    name,
    columns: info.columns.sort((a, b) => a.ordinal_position - b.ordinal_position),
    ...(info.size && info.size !== "unknown" ? { size: info.size } : {}),
  }));

  return NextResponse.json(result);
}