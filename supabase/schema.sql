-- ============================================================
-- TECHNOFIX SOLUTIONS – ESQUEMA COMPLETO DE BASE DE DATOS
-- ============================================================
-- Este archivo contiene la definición completa de todas las
-- tablas, políticas RLS, funciones y triggers necesarios
-- para que el proyecto funcione correctamente.
--
-- NOTA: Las tablas están ordenadas respetando las dependencias
-- de claves foráneas. Ejecutar de arriba a abajo sin errores.
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. PERFILES (vinculado a auth.users)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Perfil propio" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Actualizar perfil propio" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- 2. CATEGORÍAS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_es TEXT NOT NULL,
  name_en TEXT NOT NULL
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Cualquiera puede ver categorías" ON public.categories
  FOR SELECT USING (true);

-- ============================================================
-- 3. PRODUCTOS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.products (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_es TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_es TEXT,
  description_en TEXT,
  price NUMERIC(10,2) NOT NULL,
  original_price NUMERIC(10,2),
  stock INTEGER DEFAULT 0,
  image_url TEXT,
  category_id INTEGER REFERENCES public.categories(id),
  active BOOLEAN DEFAULT true,
  has_variations BOOLEAN DEFAULT false NOT NULL,
  variations JSONB DEFAULT '[]'::jsonb NOT NULL,
  tag_shipping_es TEXT,
  tag_shipping_en TEXT,
  tag_warranty_es TEXT,
  tag_warranty_en TEXT,
  tag_return_es TEXT,
  tag_return_en TEXT,
  item_type TEXT NOT NULL DEFAULT 'service' CHECK (item_type IN ('service', 'product')),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Productos visibles para todos" ON public.products
  FOR SELECT USING (active = true);

-- ============================================================
-- 3b. CATEGORÍAS DE PRODUCTOS (relación muchos a muchos)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.product_categories (
  product_id INTEGER REFERENCES public.products(id) ON DELETE CASCADE,
  category_id INTEGER REFERENCES public.categories(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, category_id)
);

ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública de product_categories" ON public.product_categories
  FOR SELECT USING (true);

CREATE POLICY "Escritura solo admin en product_categories" ON public.product_categories
  FOR ALL TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- ============================================================
-- 4. CUPONES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.coupons (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  discount_type TEXT CHECK (discount_type IN ('percentage', 'fixed')) NOT NULL,
  discount_value NUMERIC(10,2) NOT NULL,
  min_order_amount NUMERIC(10,2) DEFAULT 0,
  valid_from TIMESTAMPTZ DEFAULT now(),
  valid_until TIMESTAMPTZ,
  usage_limit INTEGER,
  used_count INTEGER DEFAULT 0,
  max_uses_per_user INTEGER,
  active BOOLEAN DEFAULT true,
  user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Cupones visibles" ON public.coupons
  FOR SELECT USING (active = true AND (valid_until IS NULL OR valid_until > now()));

-- ============================================================
-- 5. PAQUETES (BUNDLES)
-- ============================================================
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
  tag_label_1_es TEXT,
  tag_label_1_en TEXT,
  tag_label_2_es TEXT,
  tag_label_2_en TEXT,
  tag_label_3_es TEXT,
  tag_label_3_en TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.bundles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Paquetes visibles" ON public.bundles
  FOR SELECT USING (active = true);

-- ============================================================
-- 5b. CATEGORÍAS DE PAQUETES (relación muchos a muchos)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.bundle_categories (
  bundle_id INTEGER REFERENCES public.bundles(id) ON DELETE CASCADE,
  category_id INTEGER REFERENCES public.categories(id) ON DELETE CASCADE,
  PRIMARY KEY (bundle_id, category_id)
);

ALTER TABLE public.bundle_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública de bundle_categories" ON public.bundle_categories
  FOR SELECT USING (true);

CREATE POLICY "Escritura solo admin en bundle_categories" ON public.bundle_categories
  FOR ALL TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- ============================================================
-- 6. ITEMS DE PAQUETES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.bundle_items (
  id SERIAL PRIMARY KEY,
  bundle_id INTEGER REFERENCES public.bundles(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES public.products(id),
  quantity INTEGER DEFAULT 1
);

ALTER TABLE public.bundle_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Items de paquete visibles" ON public.bundle_items
  FOR SELECT USING (true);

-- ============================================================
-- 7. ÓRDENES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.orders (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  status TEXT DEFAULT 'pending',
  total NUMERIC(10,2) NOT NULL,
  charged_amount NUMERIC(10,2) DEFAULT NULL,
  coupon_id INTEGER REFERENCES public.coupons(id),
  shipping_address JSONB,
  appointment_slot_id INTEGER,
  appointment_date DATE,
  appointment_time TEXT,
  payment_method TEXT DEFAULT 'transfer' CHECK (payment_method IN ('transfer', 'card', 'cash', 'mercadopago', 'paypal')),
  hidden_by_user BOOLEAN DEFAULT false,
  hidden_by_admin BOOLEAN DEFAULT false,
  rescheduled BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Órdenes propias" ON public.orders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Insertar orden propia" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Actualizar orden propia" ON public.orders
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Eliminar orden propia" ON public.orders
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================
-- 8. ITEMS DE ÓRDENES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES public.products(id),
  quantity INTEGER NOT NULL,
  price_at_time NUMERIC(10,2) NOT NULL,
  selected_variation JSONB DEFAULT NULL
);

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Items de orden propia" ON public.order_items
  FOR SELECT USING (
    order_id IN (SELECT id FROM public.orders WHERE user_id = auth.uid())
  );

CREATE POLICY "Insertar items de orden propia" ON public.order_items
  FOR INSERT WITH CHECK (
    order_id IN (SELECT id FROM public.orders WHERE user_id = auth.uid())
  );

CREATE POLICY "Actualizar items de orden propia" ON public.order_items
  FOR UPDATE USING (
    order_id IN (SELECT id FROM public.orders WHERE user_id = auth.uid())
  );

CREATE POLICY "Eliminar items de orden propia" ON public.order_items
  FOR DELETE USING (
    order_id IN (SELECT id FROM public.orders WHERE user_id = auth.uid())
  );

-- ============================================================
-- 9. USOS DE CUPONES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.coupon_usages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  coupon_id INTEGER REFERENCES public.coupons(id),
  user_id UUID REFERENCES auth.users(id),
  order_id INTEGER REFERENCES public.orders(id),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.coupon_usages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios ven sus usos de cupones" ON public.coupon_usages
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Usuarios insertan sus usos de cupones" ON public.coupon_usages
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin total en coupon_usages" ON public.coupon_usages
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- ============================================================
-- 10. SLOTS DE CITAS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.appointment_slots (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN DEFAULT true,
  source TEXT DEFAULT 'manual',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(date, start_time)
);

ALTER TABLE public.appointment_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Cualquiera puede ver slots activos" ON public.appointment_slots
  FOR SELECT USING (is_active = true);

CREATE POLICY "Solo admin puede modificar slots" ON public.appointment_slots
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- ============================================================
-- 11. CONFIGURACIÓN DE PAGOS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.payment_settings (
  id SERIAL PRIMARY KEY,
  bank_name TEXT DEFAULT '',
  account_holder TEXT DEFAULT '',
  interbank_key TEXT DEFAULT '',
  min_percentage NUMERIC(5,2) DEFAULT 50,
  accept_cash BOOLEAN DEFAULT false,
  accept_mercadopago BOOLEAN DEFAULT false,
  accept_paypal BOOLEAN DEFAULT false,
  accept_stripe BOOLEAN DEFAULT false,
  coupons_enabled BOOLEAN DEFAULT true
);

ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Cualquiera puede ver configuración de pagos" ON public.payment_settings
  FOR SELECT USING (true);

-- ============================================================
-- 12b. PENDING CHECKOUT (Stripe)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.pending_checkout (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  checkout_data JSONB NOT NULL,
  stripe_session_id TEXT,
  stripe_payment_intent_id TEXT,
  order_id INTEGER,
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ DEFAULT (now() + interval '1 hour')
);

ALTER TABLE public.pending_checkout ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Propio pending_checkout" ON public.pending_checkout
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Insertar pending_checkout propio" ON public.pending_checkout
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Eliminar pending_checkout propio" ON public.pending_checkout
  FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_pending_checkout_session
  ON public.pending_checkout (stripe_session_id);

CREATE INDEX IF NOT EXISTS idx_pending_checkout_user
  ON public.pending_checkout (user_id);

-- ============================================================
-- 13. NOTIFICACIONES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NULL,
  type TEXT DEFAULT 'info' NOT NULL,
  title_es TEXT NOT NULL,
  title_en TEXT NOT NULL,
  body_es TEXT,
  body_en TEXT,
  link TEXT,
  read BOOLEAN DEFAULT false,
  message TEXT DEFAULT '' NOT NULL,
  active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios ven sus propias notificaciones" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Ver notificaciones propias o generales" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Admins pueden gestionar notificaciones" ON public.notifications
  FOR ALL USING (EXISTS(SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Usuarios pueden marcar como leidas" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================
-- 13. LECTURAS DE NOTIFICACIONES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.notification_reads (
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  notification_id INTEGER REFERENCES public.notifications(id) NOT NULL,
  read_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, notification_id)
);

ALTER TABLE public.notification_reads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios ven sus lecturas" ON public.notification_reads
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Usuarios insertan sus lecturas" ON public.notification_reads
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- 14. PRODUCTOS EXTERNOS (afiliados)
-- ============================================================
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
  store_name TEXT DEFAULT 'other',
  store_product_id TEXT,
  sync_url TEXT,
  last_synced_at TIMESTAMPTZ,
  sync_enabled BOOLEAN DEFAULT true,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.external_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Productos externos visibles para todos" ON public.external_products
  FOR SELECT USING (active = true);

-- ============================================================
-- 15. FAVORITOS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.favorites (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  product_id INTEGER REFERENCES public.external_products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, product_id)
);

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ver favoritos propios" ON public.favorites
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Insertar favorito propio" ON public.favorites
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Eliminar favorito propio" ON public.favorites
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================
-- 16. CLAVES DE ADMINISTRACIÓN
-- ============================================================
CREATE TABLE IF NOT EXISTS public.admin_keys (
  id SERIAL PRIMARY KEY,
  key_hash TEXT NOT NULL,
  key_value TEXT,
  is_active BOOLEAN DEFAULT true,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.admin_keys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin gestiona claves" ON public.admin_keys
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- ============================================================
-- 16B. CLAVE MAESTRA (Encription con pgcrypto)
-- ============================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.master_keys (
  id SERIAL PRIMARY KEY,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.master_keys ENABLE ROW LEVEL SECURITY;

-- Solo accesible via service_role o RPC (no se expone al cliente)
CREATE POLICY "Solo server para master_keys" ON public.master_keys
  FOR ALL USING (false);

-- ============================================================
-- FUNCIÓN: verify_master_key (Validación segura de clave maestra)
-- ============================================================
CREATE OR REPLACE FUNCTION public.verify_master_key(plain_password text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $$
DECLARE
  v_hash text;
BEGIN
  -- Obtenemos el último hash válido insertado
  SELECT password_hash INTO v_hash FROM public.master_keys ORDER BY id DESC LIMIT 1;
  
  IF v_hash IS NULL THEN
    RETURN false;
  END IF;

  -- Comparamos la contraseña en texto plano contra el hash de bcrypt
  RETURN v_hash = crypt(plain_password, v_hash);
END;
$$;

-- ============================================================
-- FUNCIÓN: set_master_key (Establece la clave maestra de forma segura)
-- ============================================================
CREATE OR REPLACE FUNCTION public.set_master_key(plain_password text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $$
BEGIN
  -- Insertamos la nueva contraseña encriptada usando bcrypt (gen_salt('bf'))
  INSERT INTO public.master_keys (password_hash)
  VALUES (crypt(plain_password, gen_salt('bf')));
END;
$$;

-- ============================================================
-- 17. RATE LIMITING (para protección de API)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  expires_at TIMESTAMPTZ NOT NULL
);

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Solo accesible via service_role (no se expone al cliente)
CREATE POLICY "Solo server" ON public.rate_limits
  FOR ALL USING (false);

-- ============================================================
-- 18. FUNCIONES ADICIONALES (RPC)
-- ============================================================

CREATE OR REPLACE FUNCTION public.check_user_exists(p_email text, p_phone text)
 RETURNS TABLE(email_exists boolean, phone_exists boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    EXISTS(SELECT 1 FROM auth.users WHERE email = p_email) AS email_exists,
    EXISTS(SELECT 1 FROM public.profiles WHERE phone = p_phone AND p_phone != '') AS phone_exists;
END;
$$;

CREATE OR REPLACE FUNCTION public.preserve_role_on_update()
 RETURNS trigger
 LANGUAGE plpgsql
AS $$
BEGIN
  -- Los admins pueden cambiar roles libremente
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') THEN
    RETURN NEW;
  END IF;
  -- Los usuarios regulares no pueden cambiar su propio rol
  IF auth.uid() = OLD.id THEN
    NEW.role := OLD.role;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_preserve_role ON public.profiles;
CREATE TRIGGER trigger_preserve_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.preserve_role_on_update();

-- ============================================================
-- FUNCIÓN: increment_rate_limit (rate limiting sin memoria)
-- ============================================================
CREATE OR REPLACE FUNCTION public.increment_rate_limit(p_key text, p_limit int DEFAULT 20, p_window_ms int DEFAULT 60000)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $$
DECLARE
  v_count int;
  v_expires_at timestamptz;
BEGIN
  -- Limpiar expirados
  DELETE FROM public.rate_limits WHERE expires_at < now();

  -- Insertar o incrementar
  INSERT INTO public.rate_limits (key, count, expires_at)
  VALUES (p_key, 1, now() + (p_window_ms || ' milliseconds')::interval)
  ON CONFLICT (key) DO UPDATE
    SET count = rate_limits.count + 1
  RETURNING count, expires_at INTO v_count, v_expires_at;

  -- Si se excede el límite, marcar como no permitido
  IF v_count > p_limit THEN
    RETURN jsonb_build_object('allowed', false, 'count', v_count);
  END IF;

  RETURN jsonb_build_object('allowed', true, 'count', v_count);
END;
$$;

-- ============================================================
-- FUNCIÓN: use_coupon (validación y consumo de cupón atómico)
-- ============================================================
CREATE OR REPLACE FUNCTION public.use_coupon(p_coupon_id integer, p_user_id uuid, p_order_id integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_coupon RECORD;
  v_now TIMESTAMPTZ := now();
  v_usage_count INTEGER;
BEGIN
  SELECT * INTO v_coupon FROM public.coupons WHERE id = p_coupon_id FOR UPDATE;
  IF v_coupon IS NULL THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Cupón no encontrado');
  END IF;
  IF NOT v_coupon.active THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Cupón inactivo');
  END IF;
  IF v_coupon.valid_until IS NOT NULL AND v_coupon.valid_until < v_now THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Cupón expirado');
  END IF;
  IF v_coupon.usage_limit IS NOT NULL AND v_coupon.used_count >= v_coupon.usage_limit THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Este cupón ha alcanzado su límite de uso');
  END IF;
  IF v_coupon.max_uses_per_user IS NOT NULL THEN
    SELECT COUNT(*) INTO v_usage_count FROM public.coupon_usages
    WHERE coupon_id = p_coupon_id AND user_id = p_user_id;
    IF v_usage_count >= v_coupon.max_uses_per_user THEN
      RETURN jsonb_build_object('valid', false, 'error', 'Ya has utilizado este cupón anteriormente');
    END IF;
  END IF;
  UPDATE public.coupons SET used_count = used_count + 1 WHERE id = p_coupon_id;
  BEGIN
    INSERT INTO public.coupon_usages (coupon_id, user_id, order_id)
    VALUES (p_coupon_id, p_user_id, p_order_id);
  EXCEPTION
    WHEN unique_violation THEN
      UPDATE public.coupons SET used_count = used_count - 1 WHERE id = p_coupon_id;
      RETURN jsonb_build_object('valid', false, 'error', 'Ya has utilizado este cupón anteriormente');
  END;
  RETURN jsonb_build_object('valid', true);
END;
$function$;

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
  trimmed := TRIM(sql_query);
  upper_query := UPPER(trimmed);

  -- Detectar múltiples statements (; en posición no-final)
  semi_pos := POSITION(';' IN trimmed);
  IF semi_pos > 0 AND semi_pos < LENGTH(trimmed) THEN
    RAISE EXCEPTION 'No se permiten múltiples consultas en una sola petición';
  END IF;

  -- Bloquear acceso a esquemas internos/sensibles
  IF trimmed ~* '(^|\s)(auth\.|pg_|storage\.)' THEN
    RAISE EXCEPTION 'Acceso a esquemas internos no permitido';
  END IF;

  -- Solo permitir consultas de lectura
  IF NOT (
    upper_query LIKE 'SELECT%' OR
    upper_query LIKE 'SHOW%' OR
    upper_query LIKE 'DESCRIBE%' OR
    upper_query LIKE 'EXPLAIN%'
  ) THEN
    RAISE EXCEPTION 'Solo se permiten consultas de lectura (SELECT, SHOW, DESCRIBE, EXPLAIN)';
  END IF;

  EXECUTE 'SELECT COALESCE(jsonb_agg(to_jsonb(t)), ''[]''::jsonb) FROM (' || sql_query || ') t' INTO result;
  RETURN result;
END;
$$;

