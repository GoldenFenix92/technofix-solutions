import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { apiError } from "@/lib/api-error";

const SENSITIVE_SCHEMAS = /(^|\s)(auth\.|pg_|storage\.)/i;

/**
 * Valida que una consulta SQL sea de solo lectura y no acceda a esquemas sensibles.
 * Retorna un mensaje de error o null si es válida.
 */
function validateQuery(query: string): string | null {
  const trimmed = query.trim();

  // Detectar múltiples statements separados por punto y coma
  const semiIndex = trimmed.indexOf(";");
  if (semiIndex !== -1 && semiIndex !== trimmed.length - 1) {
    return "No se permiten múltiples consultas en una sola petición";
  }

  // Bloquear acceso a esquemas sensibles
  if (SENSITIVE_SCHEMAS.test(trimmed)) {
    return "Acceso a esquemas internos no permitido";
  }

  // Solo permitir consultas de lectura
  const upper = trimmed.toUpperCase();
  if (
    !upper.startsWith("SELECT") &&
    !upper.startsWith("SHOW") &&
    !upper.startsWith("DESCRIBE") &&
    !upper.startsWith("EXPLAIN")
  ) {
    return "Solo se permiten consultas de lectura (SELECT, SHOW, DESCRIBE, EXPLAIN)";
  }

  return null;
}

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

  // Validación mejorada
  const validationError = validateQuery(query);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 403 });
  }

  // Audit logging
  const { data: { user } } = await supabase.auth.getUser();
  const adminId = user?.id || "unknown";
  console.log(`[execute_sql] Admin ${adminId} ejecutó: "${query.slice(0, 100)}${query.length > 100 ? "..." : ""}"`);

  // Intentar ejecutar la función RPC
  const { data, error } = await supabase.rpc("execute_sql", { sql_query: query });

  if (error) {
    console.error("[execute_sql] Error:", error.message);
    // Si la función RPC no existe, indicar cómo instalarla sin exponer código completo
    if (error.message.includes("function") || error.message.includes("execute_sql")) {
      return NextResponse.json(
        {
          error: "La función execute_sql no está instalada. Ejecuta el contenido de supabase/schema.sql en el SQL Editor de Supabase.",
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