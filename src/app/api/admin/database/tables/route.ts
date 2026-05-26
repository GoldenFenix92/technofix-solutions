import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function GET() {
  const supabase = createServiceClient();

  // Usar la función RPC get_tables_info
  const { data, error } = await supabase.rpc("get_tables_info");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Agrupar por nombre de tabla
  const tablesMap = new Map<string, { columns: any[] }>();
  (data || []).forEach((row: any) => {
    if (!tablesMap.has(row.table_name)) {
      tablesMap.set(row.table_name, { columns: [] });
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
    size: "unknown", // El tamaño se puede calcular con otra función si se desea
  }));

  return NextResponse.json(result);
}