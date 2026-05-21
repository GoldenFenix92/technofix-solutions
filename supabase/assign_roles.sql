-- Para admin
INSERT INTO public.profiles (id, full_name, role)
SELECT id, 'Admin Principal', 'admin'
FROM auth.users
WHERE email = 'test@technofix.com'
ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role, full_name = EXCLUDED.full_name;

-- Para cliente
INSERT INTO public.profiles (id, full_name, role)
SELECT id, 'Cliente Demo', 'customer'
FROM auth.users
WHERE email = 'cliente@technofix.com'
ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role, full_name = EXCLUDED.full_name;
