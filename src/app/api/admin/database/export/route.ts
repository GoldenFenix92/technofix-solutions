import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { apiError } from "@/lib/api-error";

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { tables, type } = await request.json();

  if (!tables || !Array.isArray(tables) || tables.length === 0 || !type) {
    return NextResponse.json({ error: "Se requiere un array de tablas y tipo (ddl/dml)", errorKey: "admin.errors.missingTables" }, { status: 400 });
  }

  if (type !== "ddl" && type !== "dml") {
    return NextResponse.json({ error: "Tipo inválido", errorKey: "admin.errors.invalidExportType" }, { status: 400 });
  }

  // Validar nombres de tablas para prevenir inyección SQL
  if (!tables.every((table) => typeof table === "string" && /^[a-zA-Z0-9_]+$/.test(table))) {
    return NextResponse.json({ error: "Nombres de tabla no permitidos", errorKey: "admin.errors.invalidTableNames" }, { status: 400 });
  }

  let fullScript = "";

  for (const table of tables) {
    if (type === "ddl") {
      const ddlQuery = `SELECT column_name, data_type, is_nullable, column_default FROM information_schema.columns WHERE table_schema = 'public' AND table_name = '${table}' ORDER BY ordinal_position`;
      const { data: columns, error } = await supabase.rpc("execute_sql", { sql_query: ddlQuery });

      if (error) {
        return apiError(error, "AdminDBExport DDL", 500, "admin.errors.internalServerError");
      }

      const cols = Array.isArray(columns) ? columns : [];
      if (cols.length === 0) {
        fullScript += `-- No se encontraron columnas para la tabla ${table}\n\n`;
        continue;
      }

      fullScript += `CREATE TABLE public.${table} (\n`;
      fullScript += cols
        .map((col: any) => {
          const nullable = col.is_nullable === "YES" ? "" : " NOT NULL";
          const defaultVal = col.column_default ? ` DEFAULT ${col.column_default}` : "";
          return `  ${col.column_name} ${col.data_type}${nullable}${defaultVal}`;
        })
        .join(",\n");
      fullScript += "\n);\n\n";
    } else if (type === "dml") {
      const dmlQuery = `SELECT * FROM ${table} LIMIT 100`;
      const { data: rows, error } = await supabase.rpc("execute_sql", { sql_query: dmlQuery });

      if (error) {
        return apiError(error, "AdminDBExport DML", 500, "admin.errors.internalServerError");
      }

      const records = Array.isArray(rows) ? rows : [];
      if (records.length === 0) {
        fullScript += `-- No hay datos en la tabla ${table}\n\n`;
        continue;
      }

      const colNames = Object.keys(records[0]);
      records.forEach((row: any) => {
        const values = colNames.map((col) => {
          const val = row[col];
          if (val === null) return "NULL";
          if (typeof val === "string") return `'${val.replace(/'/g, "''")}'`;
          return String(val);
        });
        fullScript += `INSERT INTO public.${table} (${colNames.join(", ")}) VALUES (${values.join(", ")});\n`;
      });
      fullScript += "\n";
    }
  }

  return NextResponse.json({ script: fullScript });
}