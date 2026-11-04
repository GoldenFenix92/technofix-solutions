-- ============================================================
-- Migración 00014: Productos locales TechnoFix (item_type) y
-- control global de visibilidad de cupones (coupons_enabled)
-- ============================================================

-- 1. Distinguir entre servicios ('service') y productos locales ('product') en public.products
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS item_type TEXT NOT NULL DEFAULT 'service'
  CHECK (item_type IN ('service', 'product'));

CREATE INDEX IF NOT EXISTS idx_products_active_item_type
  ON public.products (active, item_type);

-- 2. Interruptor global para habilitar/deshabilitar cupones en la web pública
ALTER TABLE public.payment_settings
  ADD COLUMN IF NOT EXISTS coupons_enabled BOOLEAN NOT NULL DEFAULT true;

