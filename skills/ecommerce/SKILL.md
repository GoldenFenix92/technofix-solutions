---
name: ecommerce
description: Lógica de comercio electrónico en TechnoFix Solutions. Catálogo de productos, servicios, paquetes, cupones, tickets PDF/WhatsApp y pagos parciales con Stripe.
---

# Ecommerce Skill for TechnoFix Solutions

## Overview
Ecommerce functionality includes product catalog, cart, checkout, orders, and payment processing.
This project sells services, bundles, and products (including external affiliate products).

## Key Components
- **Product Catalog**: 
  - Pages: `/productos` (services catalog), `/paquetes` (bundles), `/promociones` (promotions).
  - Detail pages: `/productos/[slug]`, `/paquetes/[slug]`, `/servicios/[slug]`.
  - Components: `ProductCard.tsx`, `ServiceCard.tsx`, `BundleCard.tsx`.
- **Cart**: 
  - Managed by Zustand store (`src/store/cartStore.ts`).
  - Persisted in localStorage.
  - Keyed by `(product_id, isBundle, selectedVariation?.id)`.
- **Checkout**: 
  - Page: `/checkout` (under `[locale]/(public)/checkout`).
  - Uses Stripe Checkout.
  - Collects customer info, applies coupons, creates Stripe session.
- **Orders**: 
  - Created via Stripe webhook (`checkout.session.completed`) -> `create_order` RPC.
  - Viewable in `/mis-citas` (user) and `/admin/ordenes` (admin).
  - Includes ticket generation (PDF and WhatsApp).
- **External Products**: 
  - Affiliate products (`external_url`) and sync products (`sync_url`).
  - Manual sync: `/api/admin/external-products/sync`.
  - Cron: `/api/cron/sync-prices`.
  - Scraping: `src/lib/ml-api.ts` (Mercado Libre).

## Important Flows
1. **Browsing Products**: 
   - User visits catalog, sees cards with image, title, price.
   - Clicks to detail page, selects variation (if any), adds to cart.
2. **Cart Management**: 
   - User opens cart offcanvas, sees items, adjusts quantity, removes items.
   - Cart total shown, proceeds to checkout.
3. **Checkout Process**: 
   - User fills in email, name, phone.
   - Applies coupon (if any).
   - Clicks "Pay with Stripe".
   - Redirected to Stripe Checkout hosted page.
   - After payment, redirected to `/stripe/success` or `/stripe/cancel`.
4. **Order Fulfillment**: 
   - Stripe webhook creates order via `create_order` RPC (atomic, includes bundle expansion).
   - Order confirmation page shows order number, ticket PDF link, WhatsApp button.
   - User receives email (if configured) and can view order in `/mis-citas`.
5. **Post-Order**: 
   - User can reschedule (if appointment), view ticket, share via WhatsApp.
   - Admin can manage orders, reschedule, mark as paid/unpaid.

## Data Models
- **Products/Services**: 
  - Table: `products` (or `services` via view?).
  - Fields: `id`, `name`, `description`, `price`, `active`, `category_id`, `external_url`, `sync_url`.
  - Variations: stored in a separate table? (Actually, variations are stored in the `products` table as JSONB? Need to check schema.)
  - Actually, from the code: variations are referenced by `selectedVariation?.id` and have a `price_modifier`. 
  - The `products` table likely has a `variations` JSONB column or a separate `product_variations` table.
  - Looking at `src/lib/order-items.ts`: it fetches product by id and then accesses `product.variations` to find the selected variation.
  - So: `products` table has a `variations` column of type JSONB.
- **Bundles**: 
  - Table: `bundles`.
  - Fields: `id`, `name`, `description`, `active`.
  - Bundle items: junction table `bundle_items` (or similar) linking bundle to products/services.
  - Bundle variations: similar to product variations, stored as JSONB in `bundles` table.
- **Orders**: 
  - Table: `orders`.
  - Fields: `id`, `user_id`, `status`, `total`, `created_at`, etc.
  - `hidden_by_user` and `hidden_by_admin` for soft deletes.
- **Order Items**: 
  - Table: `order_items`.
  - Fields: `id`, `order_id`, `product_id`, `isBundle`, `quantity`, `selected_variation_id`, `unit_price`.
  - Note: `unit_price` is stored at time of order (from variation price_modifier or product price).
- **Coupons**: 
  - Table: `coupons`.
  - Fields: `id`, `code`, `discount_type`, `amount`, `active`, `usage_limit`, `used_count`, `valid_from`, `valid_to`.
  - Linked to Stripe coupons.
- **External Products**: 
  - Table: `external_products`.
  - Fields: `id`, `product_id` (link to internal product), `external_url`, `sync_url`, `last_synced`, `external_price`.

## Configuration
- **Stripe**: 
  - API key and webhook secret in environment variables.
  - Product and price IDs in Stripe must match internal product IDs? Actually, the project creates prices dynamically in checkout session using `price_data`.
- **Taxes**: 
  - Prices are shown in MXN with tax included? (The formatPrice function shows MXN, but tax calculation is not evident; likely prices are tax-inclusive.)
- **Shipping**: 
  - Not applicable (services and digital products?).

## Common Tasks
- **Adding a New Product**:
  1. Add to `products` table (Supabase).
  2. If it has variations, define them in the `variations` JSONB column.
  3. Upload an image via admin panel (or directly to Supabase storage).
  4. Set category, price, active status.
  5. It will appear in the catalog automatically.
- **Creating a Bundle**:
  1. Create bundle in `bundles` table.
  2. Add bundle items (link to products/services) in the junction table.
  3. Define bundle variations (JSONB) with names and price_modifiers.
  4. Upload image.
  5. Set active status.
  6. It will appear in the `/paquetes` catalog.
- **Setting Up an External Product**:
  1. Create internal product (or link to existing).
  2. Create external product entry with `external_url` (affiliate link) and/or `sync_url` (for price sync).
  3. For sync products, ensure the sync URL returns a parseable price (or use the Mercado Libre scraper).
  4. Run manual sync or wait for cron.
- **Running a Promotion**:
  1. Create a coupon in admin panel (or directly in Supabase).
  2. Optionally restrict to certain products/bundles.
  3. Set usage limits and validity period.
  4. The coupon will be available in checkout.

## Performance Considerations
- **Product Catalog**: 
  - Consider pagination or infinite scroll for large catalogs.
  - Use Supabase filters (`active.eq(true)`, `category_id.eq(...)`).
  - Index on `active` and `category_id`.
- **Cart**: 
  - Minimal storage (only IDs and quantities).
  - No performance issues expected.
- **Checkout**: 
  - Stripe Checkout is hosted, so server load is minimal.
  - The create order RPC is lightweight.
- **Images**: 
  - Served via Supabase Storage CDN.
  - Optimized on upload (max 800px, WebP q0.85).

## Security
- **Price Integrity**: 
  - Prices are calculated from variation `price_modifier` (absolute) and validated against database at checkout.
  - Never trust client-side price.
- **Inventory**: 
  - Not currently implemented (services are unlimited? or inventory not tracked).
  - For physical products, would need stock checking.
- **Fraud**: 
  - Stripe handles radar and fraud detection.
  - Webhook signature verification prevents fake webhook calls.
- **Data Privacy**: 
  - Customer data (email, name, phone) stored in orders.
  - Ensure compliance with data protection laws (privacy policy in footer).

## References
- Product catalog: `src/app/[locale]/(public)/productos/page.tsx`
- Cart store: `src/store/cartStore.ts`
- Checkout: `src/app/api/create-checkout-session/route.ts`
- Order creation: `supabase/migrations/00009_create_order_atomic.sql` (RPC definition)
- External products: `src/lib/ml-api.ts`, `/api/admin/external-products/sync`, `/api/cron/sync-prices`