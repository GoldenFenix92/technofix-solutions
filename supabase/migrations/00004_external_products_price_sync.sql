-- ============================================================
-- MIGRACIÓN: Agregar columnas para sincronización de precios
-- ============================================================

ALTER TABLE IF EXISTS public.external_products
  ADD COLUMN IF NOT EXISTS store_name TEXT DEFAULT 'other';

ALTER TABLE IF EXISTS public.external_products
  ADD COLUMN IF NOT EXISTS store_product_id TEXT;

ALTER TABLE IF EXISTS public.external_products
  ADD COLUMN IF NOT EXISTS last_synced_at TIMESTAMPTZ;

ALTER TABLE IF EXISTS public.external_products
  ADD COLUMN IF NOT EXISTS sync_enabled BOOLEAN DEFAULT true;
