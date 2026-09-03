---
name: security
description: Guía de seguridad para TechnoFix Solutions. Políticas RLS en Supabase, RBAC, protección CSRF y rate-limiting con verifyAdminAccess, y gestión de secrets.
---

# Security Skill for TechnoFix Solutions

## Overview
Security is paramount for protecting user data, preventing unauthorized access, and maintaining trust.
This project implements multiple layers of security, including authentication, authorization, data protection, and secure coding practices.

## Key Areas
- **Authentication**: 
  - Supabase Auth (email, Google, WhatsApp via custom flow).
  - Session management with JWT tokens.
  - Password strength feedback client-side.
- **Authorization**: 
  - Role-based access control (admin vs. user).
  - Row Level Security (RLS) on all transactional tables.
  - Admin protection via `verifyAdminAccess` (CSRF + role + rate limit).
- **Data Protection**: 
  - TLS encryption in transit (Vercel and Supabase provide HTTPS).
  - At-rest encryption: Supabase manages encryption for database and storage.
  - Sensitive data: never store raw credit card numbers; Stripe handles PCI compliance.
  - Passwords: Supabase Auth stores hashed passwords (bcrypt).
- **API Security**: 
  - Input validation and sanitization.
  - CSRF protection for state-changing admin routes (Origin/Referer validation).
  - Rate limiting on admin API routes.
  - Secure headers (Next.js provides some; consider adding more via middleware if needed).
- **Dependency Security**: 
  - Regularly update dependencies.
  - Monitor for known vulnerabilities.
- **Secrets Management**: 
  - Never commit secrets to the repository.
  - Use environment variables (`.env.local` for development, GitHub Secrets/Vercel Env for production).
  - Supabase service role key is only used in `service.ts` and never exposed to client.
- **Client-Side Security**: 
  - Avoid XSS by using React's automatic escaping.
  - Be cautious with `dangerouslySetInnerHTML` (not used in this project).
  - Content Security Policy (CSP): 
    - Dev: allows `unsafe-eval` for Turbopack HMR.
    - Prod: strict CSP (configured in Vercel? Not explicitly in code; relies on Vercel's defaults or headers).
- **Secure Coding Practices**: 
  - Follow the principle of least privilege.
  - Validate all inputs (query params, body, headers).
  - Use parameterized queries (Supabase SDK does this).
  - Avoid eval and similar risks.

## Specific Protections
- **Supabase**: 
  - RLS policies are defined in the schema (check `supabase/schema.sql` for policies).
  - Service role key bypasses RLS and is used only in trusted backend contexts (API routes after admin verification).
  - Anonymous key is safe for client use but scoped by RLS.
  - Auth settings: email confirmation, password requirements, etc. (configured in Supabase dashboard).
- **Stripe**: 
  - PCI compliance: SAQ D via Stripe Elements (Checkout handles most).
  - Webhook signature verification prevents spoofed webhooks.
  - Use of Stripe's recommended libraries and versions.
- **Next.js**: 
  - Automatic XSS protection in React.
  - `next/headers` and `next/security` for security headers (if needed).
  - Middleware (`src/proxy.ts`) for i18n and auth guard.
- **Dependencies**: 
  - Audit with `npm audit` or `bun audit`.
  - Keep dependencies up-to-date.
  - Consider using a lockfile (we have `bun.lock` after migration).

## Common Tasks
- **Adding a New API Route**: 
  1. Validate all inputs (query, body, headers).
  2. If admin-only, protect with `verifyAdminAccess`.
  3. Use the appropriate Supabase client (anon, server, service).
  4. Return appropriate HTTP status codes.
  5. Avoid leaking internal details in error messages.
- **Modifying Database Schema**: 
  1. Ensure RLS policies are updated for new tables.
  2. Consider if the new data requires additional protection (e.g., PII).
  3. Test that RLS works as expected (try to access as non-privileged user).
- **Handling User Input**: 
  - Sanitize to prevent XSS (though React helps).
  - Validate length, format, and type.
  - Use allowlists where possible.
- **Managing Secrets**: 
  - Never hardcode secrets.
  - Use environment variables.
  - Rotate secrets periodically (Supabase keys, Stripe keys, etc.).
  - Update references in Vercel/GitHub Secrets when rotated.
- **Testing Security**: 
  - Try to bypass authentication (e.g., access admin routes without being admin).
  - Try to access data that should be protected by RLS.
  - Check for CSRF by omitting Origin/Referer.
  - Verify that error messages do not leak stack traces or internal details.

## Security Headers (Consider Adding)
- **Content-Security-Policy (CSP)**: 
  - Already has a dev exception for Turbopack.
  - In production, consider a strict policy (e.g., default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://*.supabase.co;).
  - Can be set via Vercel's `headers` in `vercel.json` or via middleware.
- **Strict-Transport-Security (HSTS)**: 
  - Vercel automatically adds HSTS for production domains.
- **X-Content-Type-Options**: 
  - Nosniff.
- **X-Frame-Options**: 
  - DENY or SAMEORIGIN.
- **Referrer-Policy**: 
  - strict-origin-when-cross-origin.
- **Permissions-Policy**: 
  - Limit browser features.

## Dependencies
- Keep dependencies updated to avoid known vulnerabilities.
- Use `npm audit` or `bun audit` to check for issues.
- Consider using Dependabot or similar for automated PRs.

## Incident Response
- If a secret is leaked: 
  1. Rotate the secret immediately.
  2. Check logs for unauthorized access.
  3. Notify affected users if necessary.
- If a vulnerability is found in a dependency: 
  1. Update to a patched version.
  2. Redeploy.
- If suspect a breach: 
  1. Revoke sessions (if possible via Supabase).
  2. Rotate all secrets.
  3. Investigate logs.

## References
- OWASP Top Ten: https://owasp.org/www-project-top-ten/
- Supabase Security: https://supabase.com/docs/guides/security
- Stripe Security: https://stripe.com/docs/security
- Next.js Security: https://nextjs.org/docs/app/building-your-application/configuring/security