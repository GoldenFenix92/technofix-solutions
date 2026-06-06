import { createServiceClient } from "@/lib/supabase/service";

export async function checkRateLimit(key: string, limit = 20, windowMs = 60000) {
  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("increment_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_window_ms: windowMs,
  });

  if (error || !data) {
    console.warn("Rate limit check failed (table may not exist yet):", error?.message);
    return { allowed: true }; // fail open if RPC doesn't exist yet
  }

  return { allowed: data.allowed ?? true };
}
