-- ============================================================
-- Migración 00010: Tabla error_reports
-- Reportes de errores enviados por usuarios desde el footer
-- ============================================================

CREATE TABLE IF NOT EXISTS public.error_reports (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved')),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.error_reports ENABLE ROW LEVEL SECURITY;

-- Cualquier usuario autenticado puede insertar su propio reporte
CREATE POLICY "Insertar reporte propio" ON public.error_reports
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Los admins pueden ver todos los reportes
CREATE POLICY "Admin ve todos los reportes" ON public.error_reports
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- Los admins pueden actualizar el estado
CREATE POLICY "Admin actualiza reportes" ON public.error_reports
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );
