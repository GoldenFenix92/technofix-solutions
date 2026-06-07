-- ============================================================
-- Funciones y vistas para el panel de administración de BD
-- ============================================================
-- Ejecutar este script en la consola SQL de Supabase Dashboard
-- o mediante `psql` después del schema principal.
-- ============================================================

-- ============================================================
-- VISTA: table_columns (expone information_schema vía PostgREST)
-- ============================================================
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

-- ============================================================
-- FUNCIÓN: execute_sql (consultas de solo lectura)
-- ============================================================
CREATE OR REPLACE FUNCTION public.execute_sql(sql_query text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $$
DECLARE
  result jsonb;
  trimmed text;
  upper_query text;
  semi_pos int;
BEGIN
  trimmed := trim(sql_query);
  upper_query := upper(trimmed);

  IF upper_query !~ '^SELECT' AND upper_query !~ '^WITH' THEN
    RAISE EXCEPTION 'Solo se permiten consultas SELECT o WITH (read-only)';
  END IF;

  IF upper_query ~ '\y(DELETE|INSERT|UPDATE|DROP|ALTER|TRUNCATE|REPLACE|CREATE|EXECUTE|CALL|MERGE)\y' THEN
    RAISE EXCEPTION 'No se permiten consultas de escritura';
  END IF;

  semi_pos := length(trimmed) - position(';' in reverse(trimmed)) + 1;
  IF semi_pos > 0 AND semi_pos < length(trimmed) THEN
    RAISE EXCEPTION 'Solo se permite una consulta a la vez';
  END IF;

  EXECUTE 'SELECT to_jsonb(coalesce(array_agg(row_to_jsonb(t)), ''[]''::jsonb)) FROM (' || sql_query || ') t'
    INTO result;

  RETURN result;
END;
$$;

-- ============================================================
-- Permisos (ajustar según sea necesario)
-- ============================================================
GRANT SELECT ON public.table_columns TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.execute_sql TO authenticated;
