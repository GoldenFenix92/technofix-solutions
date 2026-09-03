---
name: auth
description: Guía de autenticación para TechnoFix Solutions. Supabase Auth (Email, Google OAuth), AuthContext, AuthModal, validación de contraseñas y RBAC.
---

# Auth Skill for TechnoFix Solutions

## Overview
Authentication is handled by Supabase Auth (email, Google, WhatsApp via custom flow) with role-based access control (admin vs. user).
The app uses an `AuthContext` to manage user state and protect routes.

## Key Files
- `src/context/AuthContext.tsx` – Provides `user`, `session`, `loading`, and auth methods (signIn, signOut, etc.)
- `src/app/api/auth/callback/route.ts` – Handles OAuth callbacks (Google, etc.)
- `src/app/[locale]/auth/callback/page.tsx` – Redirects after auth callback
- `src/lib/supabase/{client,server,service}.ts` – Supabase clients for different contexts
- `src/components/AuthModal.tsx` – Modal for sign-in/sign-up
- `src/components/PasswordInput.tsx` – Reusable password field with toggle
- `src/components/PasswordStrength.tsx` – Shows password strength metrics

## Authentication Flow
1. **Landing**: Unauthenticated users see login/prompt in header or via modal.
2. **Sign In**: 
   - Email/password: uses `signInWithEmailPassword` via Supabase client.
   - Google: redirects to OAuth provider, handled by `/api/auth/callback`.
   - WhatsApp: custom flow (not detailed here; likely involves sending a code and verifying).
3. **Session Management**: 
   - On client: Supabase JS library manages session in localStorage.
   - On server: `server.ts` client reads session from cookies (via `getAccessTokenFromCookies`).
   - For admin/API routes: `service.ts` client uses `service_role` key (bypasses RLS) but does NOT auto-refresh token.
4. **Sign Out**: Clears session via Supabase client and removes local state.

## Role-Based Access Control (RBAC)
- **Roles**: Stored in `profiles.role` (values: `admin`, `user`).
- **Admin Protection**: 
  - Admin routes (under `/admin/*` and `/api/admin/*`) are protected by:
    1. `verifyAdminAccess()` in `src/lib/api-auth.ts` (checks session, validates user role is `admin`).
    2. Origin/Referer validation (CSRF protection).
    3. Rate limiting (fail-closed in production, best-effort in development).
- **User Protection**: 
  - User routes (e.g., `/mis-citas`, `/perfil`) check for a valid session but do not require admin role.
  - Some user actions may require additional checks (e.g., owning an order to view its ticket).

## Protected Routes
- **Admin UI**: `src/app/[locale]/admin/*` (layout checks for admin role via `verifyAdminAccess` in route files).
- **Admin API**: `src/app/api/admin/*` (each route calls `verifyAdminAccess`).
- **User UI**: `src/app/[locale]/(public)/mis-citas/*`, `src/app/[locale]/perfil/*` (check session via `AuthContext` or server-side).
- **Public Routes**: Everything else (product catalog, checkout, etc.) is accessible without auth.

## Session Handling Details
- **Cookie Format**: Supabase SSR uses chunked cookies (`.0`, `.1`, etc.) for the auth token.
- **Reading Cookies**: `getAccessTokenFromCookies` in `src/lib/api-auth.ts` reconstructs the token from these chunks.
- **Auto-Refresh**: 
  - Browser client (`client.ts`) has `autoRefreshToken: true` (default).
  - Server client (`server.ts`) has `autoRefreshToken: true` but relies on cookie rotation.
  - Service client (`service.ts`) has `autoRefreshToken: false` (intended for backend tasks where refresh is not needed).

## Common Tasks
- **Signing In**: 
  - Client-side: use `signIn` from `AuthContext`.
  - Server-side (e.g., in a route): not typical; usually rely on cookies or redirect to login.
- **Signing Out**: 
  - Client-side: use `signOut` from `AuthContext`.
  - Server-side: call `signOut` on a Supabase client (but note: service client cannot sign out users).
- **Getting Current User**: 
  - Client-side: `useAuthContext` (or `useUser` hook if available) or `supabase.auth.getUser()`.
  - Server-side: use `getAccessTokenFromCookies` + `supabase.auth.getUser()` (anon or service client).
- **Checking Role**: 
  - After getting the user, fetch their profile (`profiles` table) to check `role`.
  - Admin routes do this via `verifyAdminAccess`.
- **Updating Profile**: 
  - Users can update their profile (name, etc.) via the `/perfil` page.
  - Admins can update any user's profile via the admin panel (but note: `preserve_role_on_update` trigger prevents users from changing their own role).

## Security Considerations
- **CSRF**: Admin routes validate Origin/Referer (see `validateOrigin` in `api-auth.ts`).
- **Rate Limiting**: Admin API routes are rate-limited (see `checkRateLimit` in `api-auth.ts` and its use in `verifyAdminAccess`).
- **Token Exposure**: Never expose the `service_role` key to the client; it is only used in `service.ts` for server-side admin tasks.
- **Session Fixation**: Supabase handles session rotation; custom auth flows (like WhatsApp) must ensure secure token exchange.
- **Password Policy**: 
  - Enforced partially via `PasswordStrength` client-side component.
  - Consider adding server-side validation (e.g., via Supabase Auth hooks or a custom validation function).

## Development & Testing
- **Local Development**: 
  - Use `.env.local` with Supabase debug project credentials.
  - Test OAuth by configuring providers in Supabase dashboard (Google, etc.).
- **Testing Auth Flows**: 
  - Unit tests: mock Supabase auth methods.
  - E2E tests: use real test accounts (be careful not to exceed rate limits).
- **Secrets**: 
  - Supabase URL and anon key are in `.env.local` (not committed).
  - Service role key is only in Vercel/GitHub Secrets for deployed environments.
  - Never commit keys to the repository.

## Common Issues & Fixes
- **"provider is disabled" error**: 
  - Occurs if Google provider is not enabled in Supabase Auth settings.
  - Fix: Enable Google in Supabase → Authentication → Providers.
- **Session not persisting**: 
  - Check that cookies are being set correctly (same-site, secure flags).
  - In development, ensure the site is served over HTTP (Supabase SSR cookies work with localhost).
- **Admin access denied despite correct role**: 
  - Verify that the `profiles` row for the user has `role = 'admin'`.
  - Check that `verifyAdminAccess` is being called and that the Origin/Referer passes validation.
- **OAuth callback not redirecting correctly**: 
  - Ensure the Redirect URL in Supabase matches the route: `https://<domain>/api/auth/callback`.
  - The callback route then redirects to `/[locale]/auth/callback` which in turn redirects to the intended page.

## Extending Auth
- **Adding New Providers** (e.g., Facebook, Apple): 
  1. Enable in Supabase Auth providers.
  2. Add the corresponding button in `AuthModal` that calls `signInWithOAuth` with the provider name.
  3. Ensure the Redirect URI is configured in both Supabase and the provider's developer console.
- **Custom Claims** (e.g., adding `is_vendor` to JWT): 
  - Use Supabase Auth JWT hooks (requires a Supabase Enterprise plan or self-hosted).
  - Alternatively, store additional info in `profiles` or `user_metadata` and fetch it on session load.
- **MFA (Multi-Factor Authentication)**: 
  - Supabase Auth supports MFA; enable it in the provider settings and handle the challenge flow in the auth modal.