import { useEffect } from "react";

interface AnalyticsEvent {
  event_type: string;
  event_properties?: Record<string, any>;
  page_url?: string;
  user_id?: string | null;
  session_id?: string;
}

let initialized = false;
let sessionId: string;

// Genera o recupera un ID de sesión persistente durante la visita
function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let sid = localStorage.getItem("technofix-session-id");
  if (!sid) {
    sid = Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15);
    localStorage.setItem("technofix-session-id", sid);
  }
  return sid;
}

// Inicializa el analytics (por ahora solo configuramos la sesión)
function initAnalytics() {
  if (typeof window === "undefined" || initialized) return;
  sessionId = getSessionId();
  initialized = true;
}

// Envía un evento al endpoint de analytics
async function trackEvent(event: AnalyticsEvent) {
  // Aseguramos que la sesión esté inicializada
  if (!initialized) initAnalytics();

  // Preparar el payload
  const payload: Record<string, any> = {
    event_type: event.event_type,
    session_id: sessionId,
    ...event,
  };

  // Si no se proporciona user_id, intentamos obtenerlo del contexto de auth
  // Pero como esto es un hook genérico, dejaremos que el backend lo maneje
  // mediante la cookie de sesión (el servicio podrá leer el user_id de la cookie)
  // Si se proporciona explícitamente, lo usamos; si no, lo dejamos null para que el backend lo resuelva
  if (!("user_id" in payload)) {
    payload.user_id = null; // El backend puede intentar obtenerlo de la cookie de Supabase
  }

  // Enviar el evento (usamos fetch con keepalive para que se envíe incluso si la página se descarga)
  try {
    await fetch("/api/admin/analytics", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      // Mantener la conexión abierta para enviarlo incluso si la página se descarga
      keepalive: true,
    });
  } catch (err) {
    // No queremos que los errores de analítica rompan la experiencia del usuario
    console.warn("Failed to track analytics event:", err);
  }
}

export { initAnalytics, trackEvent };
export type { AnalyticsEvent };