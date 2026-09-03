---
name: supabase
description: Operaciones e infraestructura de Supabase para TechnoFix Solutions. Entornos debug y producción, autenticación SSR, clientes client/server/service, migraciones y RPCs.
---

# Supabase Skill for TechnoFix Solutions

## Overview
Supabase provides the backend infrastructure for this project: PostgreSQL database, authentication, storage, and edge functions. This skill covers Supabase-specific operations, project management, and the patterns used in this project.

## Project Setup
- **Two Environments**: 
  - `technofix-db` (production)
  - `technofix-debug` (development/local)
- **Local Development**: `.env.local` points to `technofix-debug`
- **Production**: Vercel environment variables point to `technofix-db`
- **Schema Synchronization**: 
  - The schema should be identical between debug and prod
  - Use Supabase CLI or dashboard to sync if needed
  - Migration files in `supabase/migrations/` are the source of truth

## Key Supabase Features Used
### 1. Authentication
- **Providers**: Email, Google (WhatsApp via custom flow)
- **Security**: Email confirmation, password strength (configurable in dashboard)
- **Session Management**: 
  - Browser: `@supabase/ssr` manages cookies (chunked format)
  - Server: `server.ts` client reads from cookies
  - Service: `service.ts` uses `service_role` key (no auto-refresh)

### 2. Database
- **Schema**: Defined in `supabase/schema.sql`
- **RLS**: Enabled on all transactional tables
- **Soft Deletes**: 
  - Products/bundles: `active` boolean
  - Orders: `hidden_by_user` and `hidden_by_admin`
- **Functions & RPCs**: 
  - Located in `supabase/seed-functions.sql`
  - Key RPCs: 
    - `create_order(...)` - atomic order creation with bundle expansion
    - `use_coupon()` - atomic coupon consumption
    - `check_user_exists(email, phone)` - user existence check
    - `increment_rate_limit()` - rate limiting utility
    - `execute_sql()` - read-only SQL for admin panel
  - Views: 
    - `table_columns` - schema inspection for admin panel

### 3. Triggers
- `on_auth_user_created`: Automatically creates profile when user signs up
- `preserve_role_on_update`: Prevents users (including admins) from changing their own role

### 4. Storage
- **Buckets**: 
  - `uploads`: For product images, avatars, etc. (public)
  - `avatars`: For user avatars (if separate)
- **Optimization**: 
  - Uploads via `/api/admin/upload-image` → max 800px, WebP q0.85
  - Avatars via `/api/profile/upload-avatar` → circular crop + WebP

## Common Supabase Tasks
### Managing Migrations
1. **Creating a Migration**:
   - Update `supabase/schema.sql` with desired changes
   - Create a new SQL file in `supabase/migrations/` (e.g., `00013_description.sql`)
   - The migration should contain the ALTER statements to go from current to desired state
   - Test migration on debug database first
2. **Applying Migrations**:
   - **Debug Database**: Use Supabase CLI: `supabase db push` or apply via dashboard
   - **Production Database**: 
     - Test thoroughly on debug
     - Apply via Supabase dashboard → Migration → New migration
     - Or use `supabase db push --project-ref technofix-db`
   - **Never edit schema.sql directly without creating a migration**

### Working with RPCs
- **Calling RPCs from Client** (browser/server):
  ```ts
  const { data, error } = await supabase
    .rpc('function_name', { params })
  ```
- **Calling RPCs from Service Role** (backend/admin):
  ```ts
  const { data, error } = await serviceClient
    .rpc('function_name', { params })
  ```
- **Important RPCs in This Project**:
  - `create_order`: Used in Stripe webhook to create order atomically
  - `use_coupon`: Used when validating/applying coupons
  - `execute_sql`: Used in admin database panel for read-only queries

### Managing the Debug Database
- **Reset to Clean State**: 
  ```bash
  node scripts/reset-debug-db.cjs
  ```
  This script:
  1. Empties all tables via Supabase REST API
  2. Reseeds using the seed data and functions
- **Seeding Data**: 
  - Initial data in `supabase/seed_data.sql`
  - Functions in `supabase/seed-functions.sql`
  - Run after migrations to set up test data

### Supabase CLI Usage
- **Install**: `npm install -g supabase`
- **Login**: `supabase login`
- **Link Project**: `supabase link --project-ref technofix-debug`
- **Push Local Changes**: `supabase db push`
- **Pull Remote Changes**: `supabase db pull`
- **Start Studio**: `supabase studio`
- **Generate Types**: 
  ```bash
  supabase gen types typescript --local > src/types/supabase.ts
  ```

## Important Notes & Gotchas
### PostgREST Disambiguation
- The `products` table has both:
  - `category_id`: Foreign key to `categories` table
  - `product_categories`: Junction table for many-to-many (likely legacy or alternative relation)
- To safely embed category data:
  ```ts
  supabase
    .from('products')
    .select(`, categories!category_id(id, name)`)
  ```
  This uses the foreign key (`category_id`) not the junction table.

### RLS Bypass
- **When to Use Service Role**: 
  - Only in trusted server contexts (API routes after admin verification)
  - Never in browser code
  - The `service.ts` client has `autoRefreshToken: false` because service roles don't need refreshing
- **When to Use Server/Client**:
  - `server.ts`: For Server Components and route handlers needing user context
  - `client.ts`: For browser-only operations

### Auth User Created Trigger
- The `on_auth_user_created` trigger automatically inserts a row into `profiles` when a new user signs up
- This trigger should not be altered or removed
- If debugging auth issues, check that this function exists and is working

### Rate Limiting
- Uses `increment_rate_limit()` RPC
- Implemented in `src/lib/rate-limit.ts`
- Admin API routes check limits via `verifyAdminAccess`

## Development Practices
### Local Development Setup
1. Ensure `.env.local` exists with `technofix-debug` credentials
2. Run `npm run dev` (or `bun run dev`)
3. Verify connection by checking Supabase dashboard for debug project
4. Test auth flows with test accounts

### Synchronizing Schema Between Environments
1. Make changes on debug first (via migrations)
2. Test thoroughly
3. Generate migration file
4. Apply same migration to production
5. Never make direct schema changes in production dashboard

### Backing Up Data
- **Supabase Automated Backups**: 
  - Available in dashboard for both projects
  - Point-in-time recovery available
- **Manual Export**: 
  - Use admin panel (`/admin/database/export`) to export table data as CSV
  - Or use `pg_dump` via Supabase CLI

## Troubleshooting
### Connection Issues
- **Check `.env.local`**: 
  - Ensure it points to debug project
  - Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Service Role Key**: 
  - Only needed in Vercel environment variables (not in `.env.local`)
  - Used by `service.ts` for admin API routes

### Auth Problems
- **"provider is disabled"**: 
  - Enable Google provider in Supabase → Authentication → Providers
- **Session Not Persisting**: 
  - Check that cookies are being set (look for `sb-` cookies in dev tools)
  - Ensure site is served over HTTP/HTTPS consistently
- **Role Not Updating**: 
  - Remember: `preserve_role_on_update` trigger prevents self-role changes
  - To change a user's role (including your own), another admin must do it

### Database Errors
- **RLS Policies**: 
  - If you get "permission denied" for a select, check RLS policies on that table
  - Use service role client to bypass RLS (only in trusted contexts)
- **Missing Columns**: 
  - Run migrations to ensure schema is up to date
  - Check that you're querying the correct table/view

### RPC Issues
- **Function Not Found**: 
  - Ensure `seed-functions.sql` is applied to the database
  - Check function name and spelling
- **Parameter Mismatch**: 
  - Verify the params object matches the RPC's expected parameters
  - Check types (especially for JSONB parameters)

## References
- Supabase Docs: https://supabase.com/docs
- Schema: `supabase/schema.sql`
- Seed Functions: `supabase/seed-functions.sql`
- Seed Data: `supabase/seed_data.sql`
- Migrations: `supabase/migrations/`
- Reset Script: `scripts/reset-debug-db.cjs`
- Supabase Clients: `src/lib/supabase/{client,server,service}.ts`
- Auth Helper: `src/lib/api-auth.ts` (getAccessTokenFromCookies)