<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# TechnoFix Solutions — Developer Guide for Agents

## Commands
- `npm run dev` — Turbopack dev server on :3000
- `npm run build` — production build
- `npm run lint` — ESLint only (flat config, `eslint.config.mjs`). No typecheck or test commands exist.
- `npm run analyze` — `ANALYZE=true next build`
- `npm run start` — production server (requires `build` first)

## Framework quirks
- **Middleware** is in `src/proxy.ts` (exports `proxy`, not `middleware`). Config matcher at bottom. Handles i18n + auth guard.
- **i18n**: next-intl with `localePrefix: "as-needed"`. Default locale `es` (no prefix), English at `/en`. Import `Link` from `@/i18n/routing`, never `next/link`. Translation files in `messages/{es,en}.json`.
- **App aliases**: `@/` maps to `src/` (tsconfig paths).
- **Dev CSP** allows `unsafe-eval`; production is strict.
- **Route groups**: `(public)` for public pages, `(admin)` for admin panel under `/admin`.

## Supabase
- Three clients in `src/lib/supabase/`: `client.ts` (browser), `server.ts` (server components), `service.ts` (bypasses RLS — API routes only).
- **PostgREST disambiguation**: `products` has both `category_id` (FK) and `product_categories` (junction table). When embedding `categories` via FK, disambiguate: `.select("*, categories!category_id(...)")`.
- Schema: `supabase/schema.sql`. RLS on all transactional tables.
- **Admin DB panel**: Requires `supabase/seed-functions.sql` for `execute_sql` function (read-only queries). `table_columns` view exposes `information_schema.columns`.
- **RPC functions**: `check_user_exists(email, phone)` for duplicate validation; `preserve_role_on_update()` trigger prevents self-role-change.

## State & i18n
- **Cart**: Zustand with `persist` (localStorage). Items keyed by `(product_id, isBundle, selectedVariation?.id)`. Variation `price_modifier` is absolute price (not modifier).
- **Admin keys**: Dynamic key system for DB panel. `Ctrl+Alt+K` reveals `/admin/keys`. Optional `MASTER_ADMIN_PASSWORD` env var adds MFA (checked via `/api/admin/check-master-password`, `/api/admin/verify-master-password`).
- **Auth**: `AuthContext` wraps app; `ThemeContext` for dark mode; `ToastContext` for notifications.

## PDF Generation
- `@react-pdf/renderer` — must import `renderToBuffer` by named import. Font: JetBrains Mono from Google Fonts CDN.
- PDF route: `GET /api/orders/[id]/pdf`, validates ownership or admin role via `verifyAdminAccess()`.
- `TicketPDF.tsx` component uses vector logo + JetBrains Mono; shows "SERVICIO REMOTO" when `shipping_address.service_type === "remote"`.

## External Products & Sync
- Table: `external_products` with `external_url` (affiliate) vs `sync_url` (price source).
- Sync: `/api/admin/external-products/sync` (manual) + `/api/cron/sync-prices` (cron). Uses Mercado Libre scraping + official API fallback (`src/lib/ml-api.ts`).

## Image Handling
- `ImageUpload` component: resizes to max 800px, WebP quality 0.85, `imageSmoothingQuality: "high"`. Uploads to `/api/admin/upload-image`.
- Avatar upload: circular crop via canvas, auto WebP conversion (`/api/profile/upload-avatar`).

## Environment
- Required vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `MASTER_ADMIN_PASSWORD` (optional).
- Debug DB: crea tu propio proyecto Supabase (ver README.md o docs/DEVELOPER.md).

## Style
- `"use client"` only when React hooks, Zustand, context, or browser events are needed.
- Monetary values formatted as `$1,250.00 MXN` (Pesos Mexicanos) via `formatPrice()` in `src/lib/formatPrice.ts`.
- Footer: only copyright + terms link + privacy link + contact email. No logo, no navbar duplicates.
- Terms link always points to `/terminos` using `<Link>` from `@/i18n/routing`.
- Password fields: `PasswordInput` component with eye toggle.
- Currency: MXN only, 2 decimals, comma thousands separator.

## Key file locations
- `src/proxy.ts` — middleware (i18n + auth guard)
- `src/i18n/routing.ts` — next-intl config
- `src/lib/supabase/{client,server,service}.ts` — Supabase clients
- `src/store/cartStore.ts` — Zustand cart
- `src/components/TicketPDF.tsx` — PDF template
- `src/components/admin/ImageUpload.tsx` — image upload with optimization
- `supabase/schema.sql` — full schema + RLS
- `supabase/seed-functions.sql` — admin DB panel functions
