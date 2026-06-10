<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# TechnoFix Solutions — Developer Guide for Agents

> ⚡ **Session Start — Supabase Connection Check**
> 
> Al iniciar sesión, leer la memoria `supabase-access-token` (en `.claude/memory/`) y exportar `SUPABASE_ACCESS_TOKEN` al entorno antes de cualquier operación con Supabase que requiera Management API o `supabase` CLI. Si el token no está disponible, recordar al usuario que lo proporcione.
> 
> **Management API endpoint**: `POST https://api.supabase.com/v1/projects/{ref}/database/query`
> **Auth**: `Authorization: Bearer {token}`, `Content-Type: application/json`
> **Body**: `{ "query": "SQL statement" }`
> 
> El token es sensible — **NO** incluirlo en archivos trackeados por git (AGENTS.md, CLAUDE.md, README.md, etc.).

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

## Skills recomendados
Antes de iniciar cualquier implementación, invocar los siguientes skills según aplique:
- `vercel:nextjs` — siempre antes de escribir o modificar componentes/rutas de Next.js (App Router, Server Components, Server Actions)
- `vercel:react-best-practices` — después de editar múltiples componentes TSX
- `code-review` — antes del reporte final para revisar el diff completo
- `security-review` — si el cambio toca autenticación, autorización, o datos sensibles
- `verify` — para verificar cambios visuales/funcionales en el navegador

## Pre-Flight Checklist (obligatorio antes de cada reporte final)

Antes de entregar cualquier reporte; commit; o dar una tarea por terminada, ejecutar esta checklist en orden:

1. [ ] **Regla #1** — ¿Delegué tareas complejas en subagentes apropiados? ¿Los skills usados fueron los correctos para el tipo de trabajo?
2. [ ] **Regla #2** — ¿Ejecuté algún comando de deploy manual? (debe ser NO)
3. [ ] **Regla #3** — ¿El usuario pidió explícitamente un commit? Si no, no commitear.
4. [ ] **Regla #4** — ¿Hay archivos temporales fuera de `tmp/`? Revisar raíz del proyecto.
5. [ ] **Regla #5** — ¿Los cambios están documentados en `README.md` y `docs/DEVELOPER.md`?
6. [ ] **Calidad de código** — ¿Corre `npm run lint` sin errores?
7. [ ] **Build** — ¿Corre `npm run build` sin errores? (si aplica)
8. [ ] **Regresiones** — ¿Los cambios pueden romper algo existente? ¿Se verificó con `code-review` o `verify`?
9. [ ] **Supabase** — Si se tocaron queries o schema, ¿es compatible con los tres clientes (client, server, service)? ¿RLS considerado?
10. [ ] **Next.js docs** — ¿Se consultó `node_modules/next/dist/docs/` antes de escribir código si había dudas de API?

## Key file locations
- `src/proxy.ts` — middleware (i18n + auth guard)
- `src/i18n/routing.ts` — next-intl config
- `src/lib/supabase/{client,server,service}.ts` — Supabase clients
- `src/store/cartStore.ts` — Zustand cart
- `src/components/TicketPDF.tsx` — PDF template
- `src/components/admin/ImageUpload.tsx` — image upload with optimization
- `supabase/schema.sql` — full schema + RLS
- `supabase/seed-functions.sql` — admin DB panel functions

## Reglas de Verificación (Pre-Reporte)

> Reglas obligatorias que el agente debe revisar y cumplir antes de entregar cualquier reporte final o ejecutar una acción. Incumplirlas cuenta como error.

### Regla #1 — Delegación con subagentes
Antes de ejecutar cualquier trabajo, analizar los subagentes/herramientas disponibles y delegar tareas complejas en ellos. Evaluar si los roles actuales cubren las necesidades del proyecto; si no, proponer agregar, eliminar o modificar agents según el tipo de implementación para maximizar calidad.

### Regla #2 — No hacer deploy manual en Vercel
Prohibido ejecutar `vercel deploy` o cualquier comando que despliegue a producción o preview. Los deploys son **automáticos vía Git Integration** de Vercel:
- **Rama `main`** → despliegue automático a **Preview/Review** (`technofix-preview.vercel.app`)
- **Rama `production`** → despliegue automático a **Production** (`technofix-solutions.vercel.app`)

### Regla #3 — Commits solo bajo instrucción directa
No realizar commits a menos que el usuario lo indique explícitamente. Los commits van únicamente a la rama `main`. Se hace merge a `production` vía GitHub (PR o push directo) para desplegar a producción.

### Regla #4 — Archivos temporales en `tmp/`
Cualquier archivo temporal, de prueba, volcado de datos o generado durante el desarrollo debe ir dentro de `tmp/`. No se permite dejar archivos sueltos en la raíz del proyecto.

### Regla #5 — Actualizar README y DEVELOPER antes del commit
Antes de cada commit, actualizar `README.md` y `docs/DEVELOPER.md` reflejando los cambios realizados (nuevas rutas, variables de entorno, funcionalidades, configuraciones).

### Regla #6 — Archivo de seguimiento `tmp/tareas.md`
Al inicio de cada sesión de trabajo, crear o actualizar el archivo `tmp/tareas.md` con un checklist de las tareas pendientes. Marcar como completada (✅) cada tarea al finalizarla. Si la sesión se interrumpe, al reanudar se lee primero `tmp/tareas.md` para retomar exactamente donde quedó. El formato debe ser:
```
# Tareas — YYYY-MM-DD
## Nombre del trabajo
- [x] Tarea completada
- [ ] Tarea pendiente
```
