---
name: payments
description: Integración de pasarelas de pago (Stripe Checkout) en TechnoFix Solutions. Pagos completos y parciales (anticipo 50%), webhooks, cupones y datos bancarios.
---

# Payments Skill for TechnoFix Solutions

## Stripe Integration Overview
This project uses Stripe for:
- Checkout sessions (one-time and subscription-like for bundles)
- Payment intents for partial payments
- Customer portal for managing payment methods
- Webhooks for asynchronous event handling
- Coupon application and validation

## Key Files
- `src/lib/stripe/client.ts` – StripeJS loader for client-side
- `src/lib/stripe/server.ts` – Server-side Stripe SDK wrapper
- `src/app/api/create-checkout-session/route.ts` – Creates checkout session
- `src/app/api/stripe-session/route.ts` – Retrieves session status
- `src/app/api/stripe-webhook/route.ts` – Handles webhook events
- `src/app/api/payment-settings/route.ts` – Admin config for Stripe keys

## Checkout Flow
1. Cart → Checkout page (uses `@stripe/stripe-js`)
2. On submit: calls `/api/create-checkout-session` with:
   - Cart items (expanded bundles, variations)
   - Customer info (email, name, phone)
   - Applied coupon (if any)
   - Success/cancel URLs
3. Stripe redirects to hosted Checkout
4. After payment: redirect to `/stripe/success` or `/stripe/cancel`
5. Success page verifies session and shows order confirmation

## Partial Payments & Deposits
- Some services require a deposit (configurable in admin)
- Checkout session amount reflects deposit only
- Remaining balance tracked in order (`balance_due`)
- Admin can charge remaining balance later (not yet implemented in UI)

## Webhook Handling
- Endpoint: `/api/stripe-webhook`
- Verifies signature using webhook secret
- Key events processed:
  - `checkout.session.completed`: creates order via `create_order` RPC
  - `invoice.payment_action_required`: not implemented (would require 3DS)
  - `charge.refunded`: updates order status
  - `customer.subscription.*`: not used (project is one-time focused)
- Idempotency: checks if order already exists by session ID

## Coupons & Discounts
- Coupons managed in admin panel
- Stripe coupons created via API on coupon creation
- Applied during checkout session creation
- Consumption tracked via `use_coupon()` RPC (atomic)
- Validation: checks validity, usage limits, product restrictions

## Error Handling
- Stripe errors: caught and logged, user shown generic message
- Webhook errors: return non-2xx to trigger Stripe retry
- Invalid coupon: handled before session creation
- Payment failure: user stays on checkout with error from Stripe

## Security & Compliance
- Never expose secret keys client-side
- Use Stripe's recommended libraries and versions
- Webhook endpoint must be publicly accessible
- Store only last4/brand of cards (never full PAN)
- PCI compliance: SAQ D via Stripe Elements (Checkout handles most)
- Webhook secret stored as environment variable (`STRIPE_WEBHOOK_SECRET`)

## Development & Testing
- Use Stripe test mode (keys in `.env.local`)
- Test cards: 4242 4242 4242 4242 (success), 4000 0025 0000 3155 (decline)
- Webhook testing: `stripe listen --forward-to localhost:3000/api/stripe-webhook`
- Do not mock Stripe in unit tests; use fake SDK or test mode
- Verify webhook signature in tests

## Admin Configuration
- Set `STRIPE_API_KEY`, `STRIPE_WEBHOOK_SECRET` in Vercel
- Toggle test/live mode via environment
- Admin can view payment settings (masked) but not edit keys directly
- To rotate keys: update secrets, redeploy, verify webhook still works

## Common Issues & Fixes
- `FORMATTING_ERROR`: ensure metadata passed to `t()` is plain string
- Webhook not firing: check endpoint is reachable, secret matches
- Duplicate orders: idempotency key from session prevents double creation
- Coupon not applying: verify coupon is active in Stripe and not expired