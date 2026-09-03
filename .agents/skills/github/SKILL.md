---
name: github
description: Gestión de ramas, pull requests y políticas de despliegue en GitHub para TechnoFix Solutions. Reglas de ramas main y production.
---

# GitHub Skill for TechnoFix Solutions

## Branch Strategy
- `main`: Integration branch for preview deployments (via GitHub Actions).
- `production`: Production deployments branch. Only fast-forward merges from `main` after verification.
- Never commit directly to `main` or `production`; use pull requests.

## Pull Request Process
1. Create a feature branch from `main`.
2. Open a PR targeting `main`.
3. PR must:
   - Pass `npm run lint` (ESLint) via GitHub Actions.
   - Have at least one approval.
   - Be up-to-date with `main`.
4. After merge, `main` updates and triggers a preview deploy on Vercel.

## Production Deployment
- To deploy to production:
   - Ensure `main` is stable and has passed all checks.
   - Merge `main` into `production` (fast-forward only).
   - This triggers a production deploy on Vercel via GitHub Actions.
- Manual merges to `production` are prohibited; must come from `main`.

## Commit Guidelines
- Only commit when explicitly requested by the user.
- Write concise commit messages matching the repo style (imperative, lowercase unless proper noun).
- Never commit secrets (keys, tokens) — use GitHub Secrets.

## GitHub Actions (CI/CD)
- The repo uses GitHub Actions for:
   - Linting (`npm run lint`) on PR and push.
   - Preview deployment on Vercel for pushes to `main`.
   - Production deployment on Vercel for pushes to `production`.
- Workflows are in `.github/workflows/` (if present).

## Secret Management
- All sensitive tokens (Supabase, Stripe, etc.) are stored as GitHub Secrets.
- Never hardcode secrets in the codebase or commit `.env*` files.
- Use `${{ secrets.SECRET_NAME }}` in workflows.

## Code Review
- Before merging, run the `code-review` subagent (if available) or manually check:
   - Diff against base.
   - Lint passes.
   - No regressions in critical flows (checkout, auth, etc.).

## Releases
- The project does not currently use semantic versioning tags.
- If releases are needed, create a tag from `production` and use GitHub Releases.

## Troubleshooting
- If a deploy fails, check the GitHub Actions logs.
- To revert a production deploy, revert the merge commit on `production` and push (requires force push? but better to fix forward).
- Always ensure `main` and `production` are in sync after a hotfix.