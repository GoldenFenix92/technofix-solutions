-- ============================================================
-- MIGRACIÓN: Agregar columna key_value a admin_keys
-- ============================================================

ALTER TABLE IF EXISTS public.admin_keys
  ADD COLUMN IF NOT EXISTS key_value TEXT;
