-- =====================
-- CATEGORÍAS
-- =====================
INSERT INTO public.categories (id, slug, name_es, name_en) VALUES
  (1, 'perifericos', 'Periféricos', 'Peripherals'),
  (2, 'componentes', 'Componentes', 'Components')
ON CONFLICT (id) DO UPDATE SET slug = EXCLUDED.slug, name_es = EXCLUDED.name_es, name_en = EXCLUDED.name_en;

-- =====================
-- PRODUCTOS
-- =====================
INSERT INTO public.products (id, slug, name_es, name_en, description_es, description_en, price, original_price, stock, image_url, category_id, active) VALUES
  (1, 'mouse-gamer-x1', 'Mouse Gamer X1', 'Gaming Mouse X1', 'Mouse óptico RGB 16000 DPI', 'RGB optical mouse 16000 DPI', 49.99, 79.99, 50, '/images/placeholder-product.png', 1, true),
  (2, 'teclado-mecanico-k100', 'Teclado Mecánico K100', 'Mechanical Keyboard K100', 'Switches Cherry MX, retroiluminado', 'Cherry MX switches, backlit', 89.99, 119.99, 30, '/images/placeholder-product.png', 1, true),
  (3, 'audifonos-rgb-pro', 'Audífonos RGB Pro', 'RGB Pro Headset', 'Sonido envolvente 7.1', '7.1 surround sound', 69.99, 99.99, 20, '/images/placeholder-product.png', 1, true),
  (4, 'monitor-27-4k', 'Monitor 27" 4K', '27" 4K Monitor', 'Resolución 3840x2160, 144Hz', '3840x2160 resolution, 144Hz', 399.99, 499.99, 10, '/images/placeholder-product.png', 2, true),
  (5, 'ram-16gb-ddr5', 'RAM 16GB DDR5', '16GB DDR5 RAM', '5600MHz, CL36', '5600MHz, CL36', 79.99, 89.99, 40, '/images/placeholder-product.png', 2, true),
  (6, 'ssd-1tb-nvme', 'SSD 1TB NVMe', '1TB NVMe SSD', 'Lectura 7000MB/s', 'Read 7000MB/s', 99.99, 129.99, 25, '/images/placeholder-product.png', 2, true),
  (7, 'webcam-4k-pro', 'Webcam 4K Pro', '4K Pro Webcam', 'Autoenfoque, micrófono integrado', 'Autofocus, built-in mic', 59.99, 79.99, 15, '/images/placeholder-product.png', 1, true),
  (8, 'silla-gamer-ergo', 'Silla Gamer Ergonómica', 'Ergonomic Gaming Chair', 'Soporte lumbar ajustable', 'Adjustable lumbar support', 249.99, 299.99, 5, '/images/placeholder-product.png', 2, true)
ON CONFLICT (id) DO NOTHING;

-- =====================
-- CUPONES
-- =====================
INSERT INTO public.coupons (id, code, discount_type, discount_value, min_order_amount, valid_from, valid_until, usage_limit, active) VALUES
  (1, 'TECHNO10', 'percentage', 10, 50, now(), now() + interval '30 days', 100, true),
  (2, 'ENVIOGRATIS', 'fixed', 15, 80, now(), now() + interval '15 days', 50, true),
  (3, 'VERANO25', 'percentage', 25, 100, now(), now() + interval '7 days', 20, true)
ON CONFLICT (id) DO NOTHING;

-- =====================
-- PAQUETE (BUNDLE)
-- =====================
INSERT INTO public.bundles (id, name_es, name_en, slug, description_es, description_en, price, original_price, image_url, active) VALUES
  (1, 'Pack Gamer Starter', 'Starter Gamer Pack', 'pack-gamer-starter', 'Mouse + Teclado + Audífonos RGB', 'Mouse + Keyboard + RGB Headset', 169.99, 219.99, '/images/placeholder-product.png', true)
ON CONFLICT (id) DO NOTHING;

-- Items del paquete (productos 1,2,3)
INSERT INTO public.bundle_items (id, bundle_id, product_id, quantity) VALUES
  (1, 1, 1, 1),
  (2, 1, 2, 1),
  (3, 1, 3, 1)
ON CONFLICT (id) DO NOTHING;

-- =====================
-- ÓRDENES DE EJEMPLO (asociadas a los usuarios)
-- =====================
-- Orden para el cliente (pendiente)
INSERT INTO public.orders (id, user_id, status, total, coupon_id, shipping_address, created_at)
SELECT 1, id, 'pending', 169.99, 1, '{"zip":"86190","city":"Villahermosa","phone":"+529931234567","address":"Calle Ficticia 123","state":"Tabasco"}', now()
FROM auth.users WHERE email = 'cliente@technofix.com'
ON CONFLICT (id) DO NOTHING;

-- Items de esa orden (el paquete completo)
INSERT INTO public.order_items (id, order_id, product_id, quantity, price_at_time)
VALUES
  (1, 1, 1, 1, 49.99),
  (2, 1, 2, 1, 89.99),
  (3, 1, 3, 1, 69.99)
ON CONFLICT (id) DO NOTHING;

-- Otra orden (admin, completada)
INSERT INTO public.orders (id, user_id, status, total, coupon_id, shipping_address, created_at)
SELECT 2, id, 'delivered', 399.99, NULL, '{"zip":"86000","city":"Centro","phone":"+529935551122","address":"Av. Principal 456","state":"Tabasco"}', now() - interval '2 days'
FROM auth.users WHERE email = 'test@technofix.com'
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.order_items (id, order_id, product_id, quantity, price_at_time)
VALUES
  (4, 2, 4, 1, 399.99)
ON CONFLICT (id) DO NOTHING;
