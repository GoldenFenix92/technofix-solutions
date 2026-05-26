import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function POST(request: NextRequest) {
  const supabase = createServiceClient();
  const { table, type } = await request.json();

  if (!table || !type) {
    return NextResponse.json(
      { error: "Se requiere tabla y tipo (ddl/dml)" },
      { status: 400 }
    );
  }

  // Validar que type sea ddl o dml
  if (type !== "ddl" && type !== "dml") {
    return NextResponse.json({ error: "Tipo inválido" }, { status: 400 });
  }

  // 1. Generar DDL: consultamos information_schema.columns mediante execute_sql
  if (type === "ddl") {
    const ddlQuery = `SELECT column_name, data_type, is_nullable, column_default FROM information_schema.columns WHERE table_schema = 'public' AND table_name = '${table}' ORDER BY ordinal_position`;
    const { data: columns, error } = await supabase.rpc("execute_sql", {
      sql_query: ddlQuery,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const cols = Array.isArray(columns) ? columns : [];
    if (cols.length === 0) {
      return NextResponse.json({ script: `-- No se encontraron columnas para la tabla ${table}` });
    }

    let ddl = `CREATE TABLE public.${table} (\n`;
    ddl += cols
      .map((col: any) => {
        const nullable = col.is_nullable === "YES" ? "" : " NOT NULL";
        const defaultVal = col.column_default
          ? ` DEFAULT ${col.column_default}`
          : "";
        return `  ${col.column_name} ${col.data_type}${nullable}${defaultVal}`;
      })
      .join(",\n");
    ddl += "\n);";

    return NextResponse.json({ script: ddl });
  }

  // 2. Generar DML (INSERT): consultamos los datos de la tabla con execute_sql
  if (type === "dml") {
    const dmlQuery = `SELECT * FROM ${table} LIMIT 100`;
    const { data: rows, error } = await supabase.rpc("execute_sql", {
      sql_query: dmlQuery,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const records = Array.isArray(rows) ? rows : [];
    if (records.length === 0) {
      return NextResponse.json({ script: `-- No hay datos en la tabla ${table}` });
    }

    const colNames = Object.keys(records[0]);
    let dml = "";
    records.forEach((row: any) => {
      const values = colNames.map((col) => {
        const val = row[col];
        if (val === null) return "NULL";
        if (typeof val === "string") return `'${val.replace(/'/g, "''")}'`;
        return String(val);
      });
      dml += `INSERT INTO public.${table} (${colNames.join(", ")}) VALUES (${values.join(", ")});\n`;
    });

    return NextResponse.json({ script: dml });
  }
}