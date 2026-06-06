import { createServiceClient } from "@/lib/supabase/service";

/**
 * Verifica rate limiting contra Supabase RPC.
 * En producción, si el RPC falla, bloquea la petición por seguridad (fail-closed).
 * En desarrollo, permite el paso para no interrumpir el trabajo.
 */
export async function checkRateLimit(key: string, limit = 20, windowMs = 60000) {
  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("increment_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_window_ms: windowMs,
  });

  if (error || !data) {
    console.error("[RateLimit] Fallo en checkRateLimit:", error?.message);
    // En producción, bloquear para ser conservadores (fail-closed)
    if (process.env.NODE_ENV === "production") {
      return { allowed: false, error };
    }
    // En desarrollo, permitir para no interrumpir
    return { allowed: true, error };
  }

  return { allowed: data.allowed ?? true };
}
