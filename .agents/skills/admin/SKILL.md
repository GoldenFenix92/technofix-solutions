---
name: admin
description: Guía de administración para TechnoFix Solutions. Rutas protegidas /admin/* y /api/admin/*, RBAC, auditoría, panel DB, analíticas y gestión de catálogo.
---

# Admin Skill for TechnoFix Solutions

## Overview
The admin panel is a protected section of the application accessible only to users with the `admin` role.
It provides tools for managing products, bundles, services, orders, coupons, users, appointments, notifications, error reports, and system settings.

## Access Control
- Admin routes are under `/admin/*` (UI) and `/api/admin/*` (API).
- Protection is via `verifyAdminAccess()` in `src/lib/api-auth.ts`, which:
  1. Validates the user's session and role (must be `admin`).
  2. Checks Origin/Referer for CSRF protection.
  3. Enforces rate limiting (fail-closed in production, best-effort in development).
- Dynamic key system: `Ctrl+Alt+K` (desktop keyboard) or 2-finger Long-press for 5s on Admin Logo/Title (mobile/tablet touch) reveals `/admin/keys` for temporary access (MFA via `master_keys` table in database, disabled if keys already exist).

## Key Sections
1. **Dashboard** (`/admin`): Overview of key metrics (sales, orders, appointments).
2. **Orders** (`/admin/ordenes`): View, search, filter orders; reschedule; mark as paid/unpaid.
3. **Appointments** (`/admin/citas`): Manage calendar, time slots, appointments.
4. **Products** (`/admin/productos`): CRUD for services, bundles, and products.
5. **Bundles** (`/admin/paquetes`): Create and manage service/product bundles.
6. **Coupons** (`/admin/cupones`): Create and manage discount codes.
7. **Users** (`/admin/usuarios`): View and manage user profiles (admins cannot change their own role via UI due to trigger).
8. **Notifications** (`/admin/notificaciones`): Send broadcast notifications; view per-user notifications.
9. **Error Reports** (`/admin/reportes`): View user-submitted error reports from the footer.
10. **External Products** (`/admin/productos-externos`): Manage Mercado Libre linked products; sync prices.
11. **Payments Settings** (`/admin/cobros`): Configure Stripe keys (view only; keys set via environment).
12. **Storage Audit** (`/admin/storage-audit`): Monitor Supabase storage usage.
13. **Database Panel** (`/admin/bd`): 
    - Run read-only SQL queries via `execute_sql()` RPC.
    - View table schemas via `table_columns` view.
    - Export table data as CSV.
    - Requires `supabase/seed-functions.sql` (already installed).
14. **Web Analytics** (`/admin/analiticas`): Monitor page views, unique visitors, top visited pages, event tracking, and conversion rates.

## Key Components
- **Layout**: `src/app/[locale]/admin/layout.tsx` (checks admin role).
- **Common Components**: 
  - `Modal.tsx` (reusable modal)
  - `FormField.tsx` (form input with label and validation)
  - `SlugField.tsx` (for generating slugs from titles)
  - `StatusBadge.tsx` (colored badge for statuses)
  - `DeleteConfirmModal.tsx` (confirmation for deletions)
  - `ImageUpload.tsx` (handles image upload to Supabase storage with WebP conversion, max 800px)
  - `ExportCard.tsx` (for exporting data as CSV/JSON)
- **Pages**: Each section has its own page under `src/app/[locale]/admin/[section]/page.tsx`.

## Important Notes
- **Image Upload**: 
  - Endpoint: `/api/admin/upload-image`
  - Constraints: max 800px width/height, WebP format, quality 0.85.
  - Avatar upload: circular crop + WebP via `/api/profile/upload-avatar`.
- **Bundles**: 
  - When creating a bundle, you select products/services and variations.
  - The bundle's price is set by a variation (like a product), but the bundle contains items at their base price.
  - In orders, bundles are expanded (see `create_order` RPC and `renderBundleItems` in ticket).
- **Coupon Usage**: 
  - Coupons are applied at checkout via Stripe.
  - Consumption is tracked atomically via `use_coupon()` RPC.
- **External Products Sync**: 
  - Manual: `/api/admin/external-products/sync`
  - Cron: `/api/cron/sync-prices` (runs periodically to update prices from Mercado Libre).
- **Notifications**: 
  - Table: `notifications` (per-user and broadcast).
  - Tracking: `notification_reads` (many-to-metween users and notifications).
  - Components: `NotificationBell.tsx` (in navbar) shows unread count.
- **Error Reports**: 
  - Users can submit errors from the footer.
  - Stored in `error_reports` table.
  - Admin can view, filter, and mark as resolved.

## Development Practices
- **Adding a New Admin Section**:
  1. Create the route under `src/app/[locale]/admin/[new-section]/`.
  2. Add a page (`page.tsx`) and optionally a layout if needed.
  3. Create API routes under `src/app/api/admin/[new-section]/` if backend is needed.
  4. Protect the API routes with `verifyAdminAccess`.
  5. Add links in the admin sidebar (if applicable) or dashboard.
  6. Add translations in `messages/{es,en}/admin.json`.
- **Database Changes**:
  - Always update `supabase/schema.sql` and create a migration.
  - Test migrations on the debug database before applying to production.
  - Remember to update the admin panel to reflect new columns/tables.
- **Testing**:
  - Use a test admin user in the debug Supabase project.
  - Test CSRF protection by attempting to modify Origin/Referer.
  - Verify that non-admin users are redirected or see 403.
  - Check that dynamic keys work (if enabled).

## Common Tasks
- **Managing Orders**:
  - View order details, including items and variations.
  - Reschedule an order (changes the appointment time).
  - Mark an order as paid (for manual payments) or refund.
- **Managing Products/Bundles**:
  - Create a new service: set name, description, price, category, active status.
  - Create a bundle: select products/services, set bundle variations (which define the bundle price).
  - Upload images: use the ImageUpload component (automatically optimizes).
- **Managing Coupons**:
  - Create a coupon code, set discount type (fixed or percentage), amount, usage limits.
  - Optionally restrict to certain products/bundles.
  - The coupon is automatically synced with Stripe when created.
- **Running Database Queries**:
  - Go to `/admin/bd`.
  - Use the `execute_sql()` RPC for read-only SELECT queries.
  - View results in a table; can download as CSV.
  - Use the `table_columns` view to inspect schema.
- **Sending Notifications**:
  - Go to `/admin/notificaciones`.
  - Create a new notification: choose users (or leave blank for broadcast), set title, message, type.
  - Notifications appear in the user's bell icon and in their notification list.

## Security Considerations
- **Role Enforcement**: The `preserve_role_on_update` trigger prevents users (even admins via self-service) from changing their own role. To change an admin's role, another admin must do it.
- **CSRF Protection**: All state-changing admin API routes validate Origin/Referer.
- **Rate Limiting**: Admin API routes are rate-limited to prevent abuse.
- **Dynamic Keys**: The key system (`Ctrl+Alt+K` / 5s 2-finger touch) is protected by a master key stored in the `master_keys` table (hashed with bcrypt). It will automatically bypass if dynamic keys already exist.
- **Data Validation**: All admin forms validate input on the client and server (where applicable).
- **Privileged Operations**: The service role client (`service.ts`) bypasses RLS and is used only in admin API routes after verifying the user is an admin.

## Troubleshooting
- **Admin Access Denied**:
  - Check that the user has `role = 'admin'` in the `profiles` table.
  - Verify that the Origin/Referer header is being sent correctly (some browser extensions or proxies may strip it).
  - Ensure that the rate limit hasn't been exceeded (check console for warnings).
- **Image Upload Fails**:
  - Check that the image is under the size limit (though resizing occurs client-side).
  - Verify that the Supabase storage bucket `uploads` exists and is public.
  - Check the console for errors from the `/api/admin/upload-image` route.
- **Database Panel Unavailable**:
  - Ensure that `supabase/seed-functions.sql` has been applied to the database.
  - The `execute_sql()` RPC and `table_columns` view are defined there.
- **Coupon Not Applying**:
  - Verify that the coupon is active in Stripe and not expired.
  - Check that the coupon has not exceeded its usage limit.
  - Ensure that the order meets any product restrictions.

## References
- Admin layout: `src/app/[locale]/admin/layout.tsx`
- Auth verification: `src/lib/api-auth.ts`
- Supabase service client: `src/lib/supabase/service.ts`
- Image upload: `src/components/admin/ImageUpload.tsx`
- Database panel: `src/app/api/admin/database/`