-- ============================================================
-- Migration 00015: Galería de imágenes (Reel) en productos
-- ============================================================
-- Permite cargar múltiples imágenes por producto y deslizarlas
-- en las tarjetas del catálogo y en la vista de detalle.

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb;

