-- Migration 00012: Add charged_amount to track partial/full Stripe payments

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS charged_amount NUMERIC(10,2) DEFAULT NULL;
