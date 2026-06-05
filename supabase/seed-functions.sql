-- ============================================================
-- Instalar objetos necesarios para el panel BD de administración
-- Ejecuta esto en el SQL Editor de Supabase (una sola vez)
-- ============================================================

-- 1. Vista para listar tablas y columnas
CREATE OR REPLACE VIEW public.table_columns WITH (security_invoker = true) AS
SELECT
  c.table_name::text,
  c.column_name::text,
  c.data_type::text,
  c.is_nullable::text,
  c.ordinal_position::int
FROM information_schema.columns c
WHERE c.table_schema = 'public'
ORDER BY c.table_name, c.ordinal_position;

-- 2. Función para ejecutar consultas SELECT de solo lectura
CREATE OR REPLACE FUNCTION public.execute_sql(sql_query text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $$
DECLARE
  result jsonb;
BEGIN
  IF NOT (
    UPPER(TRIM(sql_query)) LIKE 'SELECT%' OR
    UPPER(TRIM(sql_query)) LIKE 'SHOW%' OR
    UPPER(TRIM(sql_query)) LIKE 'DESCRIBE%' OR
    UPPER(TRIM(sql_query)) LIKE 'EXPLAIN%'
  ) THEN
    RAISE EXCEPTION 'Solo se permiten consultas de lectura';
  END IF;

  EXECUTE 'SELECT COALESCE(jsonb_agg(to_jsonb(t)), ''[]''::jsonb) FROM (' || sql_query || ') t' INTO result;
  RETURN result;
END;
$$;
