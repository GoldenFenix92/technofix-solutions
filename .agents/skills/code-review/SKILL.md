---
name: code-review
description: Revisor estricto de código para TechnoFix Solutions. Valida diffs, linter, regresiones y cumplimiento de todas las reglas de AGENTS.md antes de hacer commit o entregar un reporte final.
---

# Code Review Skill — TechnoFix Solutions

Validate that ALL changes comply with the project rules before they are committed or reported.

## Procedure

Read the diff (`git diff`) first. Then check each rule in order:

### Rule 1 — No manual Vercel deploy
Verify `git diff` contains NO `vercel deploy`, `vc deploy`, or any manual deploy command. If found, flag as **BLOCKING**.

### Rule 2 — Commits only when asked
Check `git log --oneline -5`. If there are unpushed commits and the user did not explicitly ask for them, flag it.

### Rule 3 — Temp files in `tmp/`
Check `git status -sb` and `git diff --name-only` for files outside `tmp/` that look temporary (test outputs, dumps, screenshots, loose config files). Flag any.

### Rule 4 — `tmp/tareas.md`
Verify `tmp/tareas.md` exists and is up to date with the session's tasks. If not, flag it.

### Rule 5 — Docs + lint
- If the diff adds new routes, env vars, features, or config, verify `README.md` and `docs/DEVELOPER.md` have been updated.
- Run `npm run lint`. If it fails, flag each error as **BLOCKING**.

### Rule 6 — Next.js API uncertainty
If the diff uses any Next.js API that might differ in Next.js 16 (e.g., async `params`, `searchParams`, `cookies`, `headers`, `src/proxy.ts` patterns), verify against `node_modules/next/dist/docs/`.

### Regressions
- **Supabase queries**: Verify RLS is respected (no `service.ts` client used in client components or public server components).
- **Middleware (`src/proxy.ts`)**: Verify the matcher, i18n redirects, and auth guard still work together.
- **Cart logic**: Verify the composite key `(product_id, isBundle, selectedVariation?.id)` is preserved.

## Output format

Return a verdict: **APPROVED**, **APPROVED WITH NOTES**, or **BLOCKED**. If BLOCKED or NOTES, list every issue with file, line, and explanation.

