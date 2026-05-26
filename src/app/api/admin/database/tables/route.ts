import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();

  const { data, error } = await supabase.rpc("get_tables_info");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Agrupar por nombre de tabla
  const tablesMap = new Map<string, { columns: any[]; size?: string }>();
  (data || []).forEach((row: any) => {
    if (!tablesMap.has(row.table_name)) {
      tablesMap.set(row.table_name, { columns: [], size: undefined });
    }
    tablesMap.get(row.table_name)!.columns.push({
      column_name: row.column_name,
      data_type: row.data_type,
      is_nullable: row.is_nullable,
      ordinal_position: row.ordinal_position,
    });
  });

  const result = Array.from(tablesMap.entries()).map(([name, info]) => ({
    name,
    columns: info.columns.sort((a, b) => a.ordinal_position - b.ordinal_position),
    // No incluir size si es "unknown" o no está disponible
    ...(info.size && info.size !== "unknown" ? { size: info.size } : {}),
  }));

  return NextResponse.json(result);
}