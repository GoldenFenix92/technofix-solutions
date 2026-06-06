-- ============================================================
-- MIGRACIÓN 00006: Rate limiting table + RPC function
-- ============================================================
-- Ejecutar en el SQL Editor de Supabase (technofix-debug)
-- Creado: 2026-06-06
-- ============================================================

-- 1. Crear la tabla de rate limiting
CREATE TABLE IF NOT EXISTS public.rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  expires_at TIMESTAMPTZ NOT NULL
);

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Solo accesible via service_role (no se expone al cliente)
CREATE POLICY "Solo server" ON public.rate_limits
  FOR ALL USING (false);

-- 2. Crear la función RPC para incrementar el contador
--    (lee y escribe en rate_limits, todo en una transacción)
CREATE OR REPLACE FUNCTION public.increment_rate_limit(
  p_key text,
  p_limit int DEFAULT 20,
  p_window_ms int DEFAULT 60000
)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $$
DECLARE
  v_count int;
  v_expires_at timestamptz;
BEGIN
  -- Limpiar entradas expiradas
  DELETE FROM public.rate_limits WHERE expires_at < now();

  -- Insertar o incrementar contador
  INSERT INTO public.rate_limits (key, count, expires_at)
  VALUES (p_key, 1, now() + (p_window_ms || ' milliseconds')::interval)
  ON CONFLICT (key) DO UPDATE
    SET count = rate_limits.count + 1
  RETURNING count, expires_at INTO v_count, v_expires_at;

  -- Si se excede el límite, denegar
  IF v_count > p_limit THEN
    RETURN jsonb_build_object('allowed', false, 'count', v_count);
  END IF;

  RETURN jsonb_build_object('allowed', true, 'count', v_count);
END;
$$;
