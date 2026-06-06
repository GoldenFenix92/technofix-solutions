import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { apiError } from "@/lib/api-error";

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  
  let query: string;
  try {
    const body = await request.json();
    query = body.query;
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (!query || typeof query !== "string") {
    return NextResponse.json({ error: "Consulta SQL requerida" }, { status: 400 });
  }

  // Solo permitir consultas de lectura
  const trimmed = query.trim().toUpperCase();
  if (
    !trimmed.startsWith("SELECT") &&
    !trimmed.startsWith("SHOW") &&
    !trimmed.startsWith("DESCRIBE") &&
    !trimmed.startsWith("EXPLAIN")
  ) {
    return NextResponse.json(
      { error: "Solo se permiten consultas de lectura (SELECT, SHOW, DESCRIBE, EXPLAIN)" },
      { status: 403 }
    );
  }

  // Intentar ejecutar la función RPC
  const { data, error } = await supabase.rpc("execute_sql", { sql_query: query });

  if (error) {
    console.error("Error al ejecutar SQL:", error);
    // Si la función no existe, devolvemos un mensaje amigable
    if (error.message.includes("function") || error.message.includes("execute_sql")) {
      const installSQL = `CREATE OR REPLACE FUNCTION public.execute_sql(sql_query text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $$ DECLARE result jsonb;
BEGIN
  IF NOT (UPPER(TRIM(sql_query)) LIKE 'SELECT%' OR UPPER(TRIM(sql_query)) LIKE 'SHOW%' OR UPPER(TRIM(sql_query)) LIKE 'DESCRIBE%' OR UPPER(TRIM(sql_query)) LIKE 'EXPLAIN%') THEN
    RAISE EXCEPTION 'Solo se permiten consultas de lectura';
  END IF;
  EXECUTE 'SELECT COALESCE(jsonb_agg(to_jsonb(t)), ''[]''::jsonb) FROM (' || sql_query || ') t' INTO result;
  RETURN result;
END; $$;`;
      return NextResponse.json(
        {
          error: "La función execute_sql no está instalada en Supabase. Copia y ejecuta este SQL en el Editor SQL de Supabase:",
          installSQL,
        },
        { status: 501 }
      );
    }
    return apiError(error, "AdminDatabase POST");
  }

  // data es un JSONB que puede ser un array o un objeto. Normalizamos a array.
  const rows = Array.isArray(data) ? data : data ? [data] : [];
  return NextResponse.json({ result: rows });
}