-- ============================================================
-- MIGRATION 00011 — Stripe Checkout Integration
-- ============================================================

-- 1. Agregar flag accept_stripe a payment_settings
ALTER TABLE public.payment_settings
  ADD COLUMN IF NOT EXISTS accept_stripe BOOLEAN DEFAULT false;

-- 2. Tabla temporal para datos de checkout pendiente de pago Stripe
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
