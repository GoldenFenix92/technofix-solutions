---
name: backend
description: Arquitectura de backend para TechnoFix Solutions. Rutas API de Next.js App Router, integración Supabase Service Role, webhooks de Stripe, cron jobs y middleware proxy.
---

# Backend Skill for TechnoFix Solutions

## Overview
Backend responsibilities include server-side logic, API routes, database interactions, and server configuration.

## Key Areas
- **API Routes**: Located in `src/app/api/` (REST-like endpoints) and `src/app/api/admin/` (protected admin endpoints).
- **Supabase Integration**: 
  - Database queries and mutations.
  - RPCs (stored procedures) for atomic operations.
  - Auth integration (user roles, session handling).
- **Server Logic**: 
  - Webhook handlers (Stripe, Mercado Libre).
  - Cron jobs (price sync).
  - File upload processing (image optimization).
- **Middleware**: 
  - `src/proxy.ts` (i18n routing + auth guard).
  - Custom headers, logging, rate limiting.
- **Environment Variables**: 
  - `.env.local` for development.
  - GitHub Secrets for production.
  - Validation of required variables.

## Conventions
- **Route Handlers**: Use `route.ts` files in the App Router.
- **HTTP Methods**: Implement GET, POST, PUT, DELETE, PATCH as appropriate.
- **Status Codes**: Use correct HTTP status codes (200, 201, 400, 401, 403, 404, 422, 429, 500).
- **Error Handling**: 
  - Return JSON `{ error: "message" }` with appropriate status.
  - Log errors server-side (avoid exposing secrets).
  - Use try/catch for asynchronous operations.
- **Validation**: 
  - Validate input (query params, body, headers).
  - Use Zod or Yup for schema validation if needed.
  - Sanitize data to prevent injection.
- **Authentication**: 
  - Public routes: no auth required.
  - User routes: check for valid session.
  - Admin routes: use `verifyAdminAccess` (CSRF + role + rate limit).
- **Database**: 
  - Prefer Supabase service role client (`service.ts`) for admin/backend operations.
  - Use server client (`server.ts`) for SSR with user context.
  - Never expose anon key for privileged operations.
  - Always respect RLS; bypass only when necessary and justified.
- **Performance**: 
  - Avoid N+1 queries; use joins and embeds.
  - Paginate large result sets.
  - Cache where appropriate (e.g., SWR for client, Redis for server if needed).

## Common Tasks
- **Creating a New API Endpoint**:
  1. Create the folder under `src/app/api/[resource]/`.
  2. Add `route.ts` with the handler function.
  3. Implement required HTTP methods.
  4. Add validation and error handling.
  5. Protect with `verifyAdminAccess` if admin-only.
  6. Test with curl, Postman, or frontend.
- **Modifying Supabase Schema**:
  1. Update `supabase/schema.sql`.
  2. Create a migration file in `supabase/migrations/`.
  3. Test migration on debug database.
  4. Apply to production via Supabase dashboard.
- **Adding a Webhook**:
  1. Create route under `src/app/api/[webhook-name]/`.
  2. Verify signature (if applicable).
  3. Process payload idempotently.
  4. Return 2xx to acknowledge receipt.
- **Optimizing Database Queries**:
  - Use `.select()` with only needed columns.
  - Leverage Supabase's embedded queries (`.select("*, table!foreign_key(...)")`).
  - Add indexes on frequently filtered columns.
  - Consider materialized views for complex reports.

## Security
- Never expose secret keys (Stripe, Supabase service) in client-side code.
- Validate all inputs to prevent SQL injection (though Supabase SDK uses parameterized queries).
- Implement rate limiting on public endpoints to prevent abuse.
- Use Helmet-like headers (already partially handled by Next.js middleware).
- Regularly audit dependencies for vulnerabilities (`npm audit`).

## References
- Next.js App Router: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- Supabase SDK: https://supabase.com/docs/reference/javascript
- Stripe Webhooks: https://stripe.com/docs/webhooks
- REST API Design: https://restfulapi.net/