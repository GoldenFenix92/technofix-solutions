---
name: database
description: Estructura de base de datos PostgreSQL en Supabase para TechnoFix Solutions. Esquemas, políticas RLS, soft-deletes, triggers y funciones RPC atómicas.
---

# Database Skill for TechnoFix Solutions

## Supabase Overview
This project uses Supabase as the backend providing:
- PostgreSQL database
- Authentication (Auth)
- Storage (for avatars, uploads)
- Edge Functions (via schema.sql and seed-functions.sql)
- Realtime subscriptions

## Database Structure
- **Schema**: Defined in `supabase/schema.sql`
- **RLS Policies**: Enabled on all transactional tables
- **Soft Deletes**: 
  - Products/bundles: `active BOOLEAN`
  - Orders: `hidden_by_user` and `hidden_by_admin`
- **Functions & RPCs**: 
  - Atomic: `create_order(...)`, `use_coupon()`
  - Utilities: `check_user_exists(email, phone)`, `increment_rate_limit()`
  - Admin panel: `execute_sql()` (read-only), `table_columns` view
- **Triggers**:
  - `on_auth_user_created` (auto-profile creation)
  - `preserve_role_on_update` (prevents self-role escalation)

## Key Tables & Relationships
1. **Profiles**: Extends Supabase auth.users
2. **Products/Services**: Core inventory with `active` flag
3. **Bundles**: Groups of products/services with special pricing
4. **Product Categories**: Junction table for many-to-many (note: also has `category_id` FK on products)
5. **Orders**: Main transaction table
6. **Order Items**: Line items with variation reference
7. **Coupons**: Discount codes with usage limits
8. **Notifications**: User and broadcast notifications
9. **Notification Reads**: Tracking read status
10. **External Products**: Mercado Libre sync data
11. **Rate Limits**: API abuse prevention
12. **Error Reports**: User-submitted issues

## Important Queries & Patterns
- **PostgREST Disambiguation**: 
  - `products` table has both `category_id` (FK) and `product_categories` (junction)
  - To embed categories: `.select("*, categories!category_id(...)")`
- **Atomic Operations**: Prefer RPCs over multi-step queries to prevent race conditions
- **RLS Bypass**: Use service role client (`service.ts`) only in trusted server contexts
- **Soft Delete Filters**: Always include `WHERE active = true` or equivalent
- **Admin Panel Access**: Requires RLS bypass + origin validation + rate limiting

## Migration Management
- **Location**: `supabase/migrations/`
- **Numbering**: Sequential (00006–00012 as of latest)
- **Latest**: `00012_payment_tracking.sql` adds payment tracking fields
- **Application**: Applied via Supabase dashboard or CLI
- **Dev DB Reset**: `scripts/reset-debug-db.cjs` (empties + reseeds via REST API)

## Development Practices
1. **Local Development**: 
   - Use `.env.local` pointing to debug Supabase project
   - Sync schema between prod and debug regularly
2. **Testing**: 
   - Never write to production database from dev
   - Use test users/orders in debug project
3. **Backup Strategy**: 
   - Supabase provides automated backups
   - Manual exports via admin panel (`/admin/database/export`)
4. **Performance**:
   - Indexes on foreign keys and query filters
   - Consider materialized views for complex reports
   - Use Supabase edge functions for heavy computation

## Common Tasks
- **Checking Schema**: Supabase dashboard → Table editor
- **Running SQL**: Use admin panel's `execute_sql()` RPC (read-only) or connect directly
- **Debugging Auth**: Check `profiles` table and auth.users
- **Investigating Orders**: Join `orders` → `order_items` → `products/bundles`
- **Audit Trail**: Storage admin logs + error reports table

## Security Considerations
- RLS policies must be reviewed for any schema change
- Service role key (`SUPABASE_SERVICE_ROLE_KEY`) must never be exposed to client
- Anonymous key (`SUPABASE_ANON_KEY`) is safe for client use but scoped by RLS
- Always validate user ownership before mutating data