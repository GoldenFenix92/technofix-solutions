-- Eliminar en orden por dependencias
DELETE FROM public.order_items;
DELETE FROM public.orders;
DELETE FROM public.bundle_items;
DELETE FROM public.bundles;
DELETE FROM public.products;
DELETE FROM public.coupons;
DELETE FROM public.categories;
DELETE FROM public.profiles;

-- Reiniciar contadores
ALTER SEQUENCE public.categories_id_seq RESTART WITH 1;
ALTER SEQUENCE public.products_id_seq RESTART WITH 1;
ALTER SEQUENCE public.coupons_id_seq RESTART WITH 1;
ALTER SEQUENCE public.bundles_id_seq RESTART WITH 1;
ALTER SEQUENCE public.orders_id_seq RESTART WITH 1;
ALTER SEQUENCE public.order_items_id_seq RESTART WITH 1;
ALTER SEQUENCE public.bundle_items_id_seq RESTART WITH 1;
