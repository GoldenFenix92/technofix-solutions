-- ============================================================
-- MIGRACIÓN: external_products + favorites
-- ============================================================

-- 1. PRODUCTOS EXTERNOS (con enlace a tienda externa)
CREATE TABLE IF NOT EXISTS public.external_products (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_es TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_es TEXT,
  description_en TEXT,
  price NUMERIC(10,2) NOT NULL,
  original_price NUMERIC(10,2),
  image_url TEXT,
  external_url TEXT NOT NULL,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.external_products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Productos externos visibles para todos" ON public.external_products;
CREATE POLICY "Productos externos visibles para todos" ON public.external_products
  FOR SELECT USING (active = true);

-- 2. FAVORITOS (usuario puede marcar productos externos como favoritos)
CREATE TABLE IF NOT EXISTS public.favorites (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  product_id INTEGER REFERENCES public.external_products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, product_id)
);

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Ver favoritos propios" ON public.favorites;
CREATE POLICY "Ver favoritos propios" ON public.favorites
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Insertar favorito propio" ON public.favorites;
CREATE POLICY "Insertar favorito propio" ON public.favorites
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Eliminar favorito propio" ON public.favorites;
CREATE POLICY "Eliminar favorito propio" ON public.favorites
  FOR DELETE USING (auth.uid() = user_id);
