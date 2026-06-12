---
name: verify
description: |
  Load this skill BEFORE finishing any modification task or before asking the primary agent to deliver a final report. 
  It injects the project verification checklist into the active session so the agent checks all rules before 
  reporting or committing. Use whenever you are about to say "done" or "ready for review".
---

# Project Verification Checklist

Before delivering a final report, commit, or marking a task complete, verify each item:

## 1. No manual Vercel deploy
The `vercel.json` disables Git auto-deploy. Only GitHub Actions on `main` (preview) or `production` (production) can deploy. Confirm no deploy command was issued.

## 2. Commits only on demand
Commits must be explicitly requested by the user. If not requested, do not commit.

## 3. Temp files in `tmp/`
Any temporary, test, or generated files must be inside `tmp/` (gitignored). No loose files in the project root.

## 4. `tmp/tareas.md` is current
The task tracking file should exist and reflect the session's progress.

## 5. Documentation + lint
- If new routes, env vars, features, or config were added, the user must be informed to update `README.md` and `docs/DEVELOPER.md`.
- Run `npm run lint` — must pass without errors.

## 6. Next.js API correctness
If the change uses Next.js APIs that might differ from training data (v16 breaking changes), confirm `node_modules/next/dist/docs/` was consulted or that the API is verified against the actual codebase.

## Regression checks
- **Supabase**: Are queries compatible with the correct client (client/server/service)? Is RLS respected?
- **Middleware**: Does `src/proxy.ts` still handle i18n + auth guard correctly?
- **Cart**: Is the composite key `(product_id, isBundle, selectedVariation?.id)` preserved?
- **i18n**: Are `Link`, `redirect`, `usePathname` imported from `@/i18n/routing` (not `next/link` or `next/navigation`)?
