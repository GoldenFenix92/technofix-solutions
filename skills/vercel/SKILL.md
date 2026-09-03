---
name: vercel
description: Configuración y despliegues en Vercel para TechnoFix Solutions. Regla de no despliegue manual, GitHub Actions, vercel.json y gestión de dominios.
---

# Vercel Skill for TechnoFix Solutions

## Overview
This project deploys to Vercel for hosting the Next.js application. Deployments are handled automatically via GitHub Actions (manual `vercel deploy` is prohibited by AGENTS.md rule #1).

## Deployment Process
- **Preview Deployments**: Triggered on push to `main` branch
  - Deploys to a preview URL (e.g., `--gitbranch-main.vercel.app`)
  - Used for testing before production
- **Production Deployments**: Triggered on push to `production` branch
  - Deploys to the production domain (technofix-solutions.vercel.app or custom domain)
  - Requires fast-forward merge from `main` to `production`

## Configuration
- **vercel.json**: 
  - Disables Git auto-deploys (`"github": { "enabled": false }`)
  - Configures redirects, headers, and other Vercel-specific settings
  - Key settings:
    ```json
    {
      "github": { "enabled": false },
      "redirects": [
        { "source": "/(.*)", "destination": "/$1", "permanent": true }
      ],
      "headers": [
        {
          "source": "/(.*)",
          "headers": [
            { "key": "X-Content-Type-Options", "value": "nosniff" },
            { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
          ]
        }
      ]
    }
    ```
- **Environment Variables**: 
  - Set in Vercel Project Settings → Environment Variables
  - Separate for Preview and Production environments
  - Includes: 
    - Supabase URLs and keys
    - Stripe keys
    - MASTER_ADMIN_PASSWORD (optional)
    - NODE_VERSION (enforced by .npmrc)

## Build Settings
- **Framework**: Next.js
- **Build Command**: `npm run build` (or `bun run build` after migration to Bun)
- **Output Directory**: `.next` (autodetected)
- **Install Command**: `npm install` (or `bun install`)
- **Node.js Version**: >=22 <23 (enforced by `.npmrc` and Vercel)

## Development vs Production
- **Development CSP**: Allows `unsafe-eval` (for Turbopack HMR)
- **Production CSP**: Strict (no unsafe-eval)
- **Image Optimization**: 
  - Vercel's built-in image optimization is not used
  - Images are served via Supabase Storage (optimized on upload via `/api/admin/upload-image`)

## Common Tasks
### Triggering a Deployment
1. **Preview**: Push to `main` branch
   - GitHub Action `vercel.yml` (or similar) runs
   - Deploys to preview environment
2. **Production**: 
   - Ensure `main` is stable and tested
   - Merge `main` into `production` (fast-forward only)
   - Push to `production` triggers production deployment

### Checking Deployment Status
- **GitHub Actions**: 
  - Go to repository → Actions tab
  - Check the latest workflow run
  - Look for "Deploy to Vercel Preview" or "Deploy to Vercel Production" jobs
- **Vercel Dashboard**: 
  - Project → Deployments tab
  - See preview and production deployments

### Rolling Back
- **Preview**: Redeploy a previous preview deployment from Vercel dashboard
- **Production**: 
  - Revert the merge commit on `production` branch
  - Push the revert (or fix forward with a new commit)
  - This triggers a new production deployment

### Environment Variables Management
1. Go to Vercel Project Settings → Environment Variables
2. Add/edit variables for:
   - Preview Environment
   - Production Environment
3. Common variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `STRIPE_API_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_SITE_URL`
   - `MASTER_ADMIN_PASSWORD` (optional)
4. Remember: 
   - `NEXT_PUBLIC_*` variables are exposed to the client
   - Others are server-only

## Troubleshooting
- **Deployment Fails**:
  - Check GitHub Actions logs for build errors
  - Common issues: 
    - Missing environment variables
    - TypeScript errors (`npm run build` fails)
    - ESLint errors if lint is part of build (it's not; we have separate lint job)
- **404 on Routes**:
  - Ensure the route exists in `src/app/`
  - Remember i18n: default locale (`es`) has no prefix, `en` has `/en` prefix
  - Check `src/i18n/routing.ts` pathnames
- **Environment Variables Not Working**:
  - Verify they're set in the correct environment (Preview vs Production)
  - Check that they don't have typos
  - For `NEXT_PUBLIC_*` variables, ensure they're prefixed correctly
- **Image Upload Issues**:
  - Verify Supabase storage bucket `uploads` exists and is public
  - Check that the image optimization is working (max 800px, WebP)

## Best Practices
- Never run `vercel deploy` manually (violates AGENTS.md rule #1)
- Always push to `main` for preview, then merge to `production` for production
- Keep environment variables in sync between local (`.env.local`) and Vercel
- Preview deployments should be tested before merging to `production`
- Monitor deployment success rate in GitHub Actions

## References
- Vercel Docs: https://vercel.com/docs
- GitHub Actions for Vercel: https://github.com/vercel/action
- Next.js on Vercel: https://vercel.com/docs/frameworks/nextjs
- AGENTS.md Deployment Rules: See rule #1 ("No manual `vercel deploy`")