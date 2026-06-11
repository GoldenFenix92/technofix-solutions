import { NextResponse } from "next/server";

/**
 * Crea una respuesta de error genérica para endpoints API.
 * - El error real se registra en el servidor (console.error)
 * - El cliente recibe un mensaje genérico sin detalles internos
 *
 * @param error - El error original (Error, string, o cualquier valor)
 * @param context - Descripción del contexto donde ocurrió (ej: "AdminProducts GET")
 * @param status - Código HTTP de error (default 500)
 * @param errorKey - Clave identificadora del error para el frontend (default "internalServerError")
 */
export function apiError(error: unknown, context?: string, status = 500, errorKey?: string) {
  const message = error instanceof Error ? error.message : typeof error === "object" && error !== null
    ? JSON.stringify(error, Object.getOwnPropertyNames(error))
    : String(error);
  console.error(`[API Error] ${context || "unknown"}:`, message);
  // En producción, aquí conectar con servicio de logging externo (Sentry, Logtail, etc.)
  return NextResponse.json(
    { error: "Error interno del servidor", errorKey: errorKey || "internalServerError" },
    { status }
  );
}
