-- ============================================================
-- MIGRACIÓN: sync_url para productos externos
-- Permite separar la URL de afiliado (external_url) de la URL
-- real del producto para sincronización de precios.
-- ============================================================

ALTER TABLE IF EXISTS public.external_products
  ADD COLUMN IF NOT EXISTS sync_url TEXT;

-- Actualizar productos existentes: usa external_url como fallback
UPDATE public.external_products
  SET sync_url = external_url
  WHERE sync_url IS NULL AND external_url IS NOT NULL;
