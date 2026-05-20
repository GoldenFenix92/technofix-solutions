-- Tabla de paquetes
CREATE TABLE IF NOT EXISTS public.bundles (
  id SERIAL PRIMARY KEY,
  name_es TEXT NOT NULL,
  name_en TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description_es TEXT,
  description_en TEXT,
  price NUMERIC(10,2) NOT NULL,
  original_price NUMERIC(10,2),
  image_url TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Relación productos-paquete
CREATE TABLE IF NOT EXISTS public.bundle_items (
  id SERIAL PRIMARY KEY,
  bundle_id INTEGER REFERENCES public.bundles(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES public.products(id),
  quantity INTEGER DEFAULT 1
);

-- Políticas RLS
ALTER TABLE public.bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bundle_items ENABLE ROW LEVEL SECURITY;

-- Políticas para lectura pública
CREATE POLICY "Paquetes visibles" ON public.bundles
  FOR SELECT USING (active = true);

CREATE POLICY "Items de paquete visibles" ON public.bundle_items
  FOR SELECT USING (true);
