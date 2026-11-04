# TechnoFix Solutions — AGENTS.md

> **Session Start**: Read `SUPABASE_ACCESS_TOKEN` from `.claude/memory/supabase-access-token` and export it before any Supabase Management API calls. Endpoint: `POST https://api.supabase.com/v1/projects/{ref}/database/query` with `Authorization: Bearer {token}`. Token is sensitive — never commit.
> **Stripe**: Key in `.claude/memory/stripe-access-token`. For local webhook forwarding: `stripe listen --api-key $(cat .claude/memory/stripe-access-token) --forward-to localhost:3000/api/stripe-webhook`.

## Commands
- `npm run dev` — Turbopack dev server on :3000
- `npm run build` — production build
- `npm run lint` — ESLint only (flat config `eslint.config.mjs`). No typecheck/test commands exist.
- `npm run analyze` — `ANALYZE=true next build`

## Framework quirks
- **Middleware**: `src/proxy.ts` exports `proxy` (not `middleware`). Matcher excludes `api`, `_next`, static files. Handles i18n routing + auth guard in one pass.
- **i18n**: Import `Link`, `redirect`, `usePathname`, `useRouter` from `@/i18n/routing`, never `next/link` or `next/navigation`. Default locale `es` (no prefix), English at `/en`. 27 namespaces in `messages/{es,en}/`.
- **`@/`** maps to `src/`.
- **Dev CSP** allows `unsafe-eval` (Turbopack HMR); production is strict.
- **Route groups**: `(public)` for public pages, `(admin)` for `/admin/*`.
- **Node >=22 <23**, `engine-strict=true` (`.npmrc`). Tailwind v4 (`@import "tailwindcss"` in `globals.css`).

## Supabase
- **3 clients**: `client.ts` (browser `createBrowserClient`), `server.ts` (server components w/ cookies), `service.ts` (API routes, bypasses RLS via `service_role`, `autoRefreshToken: false`).
- **PostgREST disambiguation**: `products` has both `category_id` (FK) and `product_categories` (junction). Embed via FK: `.select("*, categories!category_id(...)")`.
- **Schema**: `supabase/schema.sql`. RLS on all transactional tables. Soft-deactivation via `active BOOLEAN` on products/bundles, `hidden_by_user/admin` on orders.
- **Admin DB panel**: Requires `supabase/seed-functions.sql`: `execute_sql()` (read-only queries) + `table_columns` view.
- **Key RPCs**: `check_user_exists(email, phone)`, `create_order(...)` (atomic order w/ bundle expansion), `use_coupon()` (atomic consumption), `increment_rate_limit()`.
- **Triggers**: `on_auth_user_created` (auto-profile), `preserve_role_on_update` (prevents self-role-change).
- **Migrations**: `supabase/migrations/00006`–`00015`. Includes rate limits, atomic `create_order()`, `error_reports`, Stripe checkout/payment tracking, `analytics_events`, local products (`item_type` + `coupons_enabled`), and multi-image reel (`images` JSONB).
- **Reset dev DB**: `scripts/reset-debug-db.cjs` (empties + reseeds via REST API).

## Key architecture
- **Cart** (Zustand + localStorage): Items keyed by `(product_id, isBundle, selectedVariation?.id)`. Variation `price_modifier` = absolute price, not add-on.
- **Admin keys**: Dynamic key system for DB panel. `Ctrl+Alt+K` or 2-finger 5s long press reveals `/admin/keys`. `master_keys` table adds MFA.
- **Auth**: `AuthContext` wraps app. `verifyAdminAccess()` in `src/lib/api-auth.ts` validates Origin/Referer (CSRF) + rate-limits admin API routes (fail-closed in prod, best-effort in dev).
- **Notifications**: `notifications` table (per-user + broadcast) with `notification_reads` tracking.
- **Image upload**: Max 800px, WebP q0.85, via `/api/admin/upload-image`. Avatar: circular crop + WebP via `/api/profile/upload-avatar`.
- **PDF**: Named-import `renderToBuffer` from `@react-pdf/renderer`. Font: JetBrains Mono CDN. Vector logo component.
- **External products**: `external_url` (affiliate) / `sync_url` (price source). Manual sync: `/api/admin/external-products/sync`. Cron: `/api/cron/sync-prices`. Mercado Libre scraping + API fallback (`src/lib/ml-api.ts`).

## Style
- `"use client"` only when hooks/context/browser events are needed.
- Prices: `formatPrice()` → `$1,250.00 MXN` (`src/lib/formatPrice.ts`). MXN, 2 decimals, comma separator.
- Footer: copyright + terms (`/terminos` via `@/i18n/routing` `Link`) + privacy + email only. No logo, no nav duplicates.
- Password fields: `PasswordInput` component with eye toggle.

## Rules
1. **No manual `vercel deploy`** — `vercel.json` disables Git auto-deploy. Only GitHub Actions on `main` (preview) or `production` (production) can deploy.
2. **Commits** only when explicitly asked. Branch: `main`. Merge to `production` via GitHub for prod deploy.
3. **Temp files** go in `tmp/` (gitignored). Never leave loose files in project root.
4. **`tmp/tareas.md`** — Create/update at session start with task checklist. Resume by reading it first.
5. **Before report/commit**: update `README.md` + `docs/DEVELOPER.md` if changes warrant it. Run `npm run lint` — must pass.
6. **Consult `node_modules/next/dist/docs/`** if uncertain about Next.js APIs (v16 has breaking changes from training data).
7. **Token Efficiency & Routing**: ALWAYS act as a concise router. For every prompt, load and follow `.agents/skills/router/SKILL.md` to compress tokens, minimize fluff, and route the task to the appropriate project skill before executing.

## Available tools
- **`code-review` skill** (`.agents/skills/code-review/SKILL.md`): Run before any commit or final report. Checks diff, lint, regressions, and all rules.
- **`verify` skill** (`.agents/skills/verify/SKILL.md`): Load during a task to inject the full verification checklist into active context.

## Key file locations
- `src/proxy.ts` — middleware
- `src/i18n/routing.ts` — i18n config
- `src/i18n/request.ts` — dynamic namespace loader
- `src/lib/supabase/{client,server,service}.ts`
- `src/lib/api-auth.ts` — admin auth (CSRF + rate limit)
- `src/lib/formatPrice.ts`
- `src/store/cartStore.ts`
- `src/components/TicketPDF.tsx`
- `src/components/admin/ImageUpload.tsx`
- `supabase/schema.sql`
- `supabase/seed-functions.sql`
- `scripts/reset-debug-db.cjs`
- `.env.example`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
