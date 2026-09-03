---
name: devops
description: Prácticas de DevOps para TechnoFix Solutions. Despliegues en Vercel, pipelines CI/CD en GitHub Actions, monitorización de errores, gestión de secrets y rollbacks.
---

# DevOps Skill for TechnoFix Solutions

## Overview
DevOps practices for deploying, monitoring, and maintaining the TechnoFix Solutions application.

## Deployment
- **Platform**: Vercel (for frontend and serverless functions).
- **CI/CD**: GitHub Actions (automatically deploys on pushes to `main` for preview and `production` for production).
- **Environment Variables**: 
  - Set in Vercel project settings (for production and preview).
  - Local development uses `.env.local`.
  - Never commit `.env*` files.
- **Build Process**: 
  - `npm run build` (or `bun build` after migration to Bun) creates an optimized Next.js build.
  - Output: `standalone` (for reduced serverless function size).
- **Rollbacks**: 
  - Vercel provides instant rollbacks to previous deployments.
  - To rollback a production deploy, revert the Git commit that triggered it and push, or use Vercel's UI.

## Monitoring & Logging
- **Error Tracking**: 
  - Error reports from footer are stored in Supabase (`error_reports` table).
  - Consider integrating a service like Sentry for frontend and backend errors.
- **Logs**: 
  - Vercel provides logs for serverless functions (API routes).
  - Supabase provides logs for database queries and auth events.
  - Custom logging: use `console.log` (be cautious in production; consider a logger library).
- **Metrics**: 
  - Vercel analytics for performance and usage.
  - Consider adding custom metrics (e.g., via Vercel Speed Insights or Google Analytics).

## Environment Management
- **Environments**: 
  - Development: local machine with `.env.local` pointing to debug Supabase.
  - Preview: Vercel preview deployments (from `main` branch).
  - Production: Vercel production deployments (from `production` branch).
- **Secrets**: 
  - Use Vercel Environment Variables for secrets (API keys, database passwords).
  - For Supabase, use the project's anon and service role keys.
  - For Stripe, use the API key and webhook secret.
  - Never expose secrets in the codebase or logs.

## Database DevOps
- **Supabase**: 
  - Managed PostgreSQL with authentication, storage, and edge functions.
  - Backups: Supabase provides automated backups.
  - Migrations: managed via Supabase migrations folder.
  - Debugging: use Supabase dashboard to run SQL, inspect tables.
  - Local Development: use a separate Supabase project (debug) to avoid affecting production.
- **Migration Process**: 
  1. Update `supabase/schema.sql`.
  2. Create a new migration file in `supabase/migrations/` (e.g., `00013_description.sql`).
  3. Test migration on debug database.
  4. Apply to production via Supabase dashboard or CLI.
  5. Update admin panel if needed.

## Infrastructure as Code (IaC)
- **Vercel**: 
  - Project configured via `vercel.json` (disables auto-deploy, relies on GitHub Actions).
  - Consider exporting Vercel config to IaC if using Terraform or similar (not currently done).
- **Supabase**: 
  - Not fully IaC; migrations and seed files are versioned, but project settings are in the dashboard.
  - Consider using Supabase CLI for project management.

## Scripts & Automation
- **Package Scripts**: 
  - `dev`: start dev server.
  - `build`: production build.
  - `lint`: run ESLint.
  - `analyze`: build with bundle analysis.
- **Custom Scripts**: 
  - `scripts/reset-debug-db.cjs`: resets the debug Supabase database to a clean state.
  - Consider adding scripts for: 
    - DB backup/restore.
    - Cache warming.
    - Health checks.

## Security Practices
- **Dependency Scanning**: 
  - Run `npm audit` regularly.
  - Consider using Dependabot or similar.
- **Container Security**: 
  - Not applicable (serverless on Vercel).
  - If using Docker for local dev, scan images.
- **Access Control**: 
  - Principle of least privilege for API keys and database roles.
  - Service role key only used in trusted backend contexts.
- **Network Security**: 
  - Vercel provides DDoS protection and SSL.
  - Supabase provides managed networking with configurable allowed IP ranges (if needed).

## Disaster Recovery
- **Backup Strategy**: 
  - Supabase automated backups (point-in-time recovery).
  - Consider exporting critical data periodically (e.g., orders, products).
- **Rollback Plan**: 
  - Code: redeploy previous version via Git.
  - Database: restore from Supabase backup.
  - Assets: Supabase storage is replicated.
- **Documentation**: 
  - Keep this SKILL.md updated.
  - Maintain `docs/DEVELOPER.md` for onboarding.

## References
- Vercel Docs: https://vercel.com/docs
- Supabase Docs: https://supabase.com/docs
- GitHub Actions: https://docs.github.com/en/actions
- Bun: https://bun.sh