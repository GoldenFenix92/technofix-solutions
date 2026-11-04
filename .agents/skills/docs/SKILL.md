---
name: docs
description: Estándares de documentación técnica en TechnoFix Solutions. Mantenimiento de README.md, docs/DEVELOPER.md, AGENTS.md, esquemas y guías de arquitectura.
---

# Docs Skill for TechnoFix Solutions

## Overview
Documentation is crucial for onboarding, maintenance, and collaboration.
This skill outlines what documentation to keep up-to-date and where to find it.

## Existing Documentation
- **README.md**: Project overview, setup instructions, available scripts.
- **docs/DEVELOPER.md**: Detailed developer guide (setup, coding conventions, architecture).
- **AGENTS.md**: Instructions for the AI agent including rules, commands, and key file locations.
- **In-code comments**: Minimal by convention; only added when requested.
- **Supabase**: 
  - `supabase/schema.sql`: Database schema.
  - `supabase/seed-functions.sql`: SQL functions for admin panel and utilities.
  - `supabase/migrations/`: Migration files.
- **Skills**: `.agents/skills/` contains `SKILL.md` files for specialized project domains.

## What to Document
1. **Architecture Decisions**: 
   - Major architectural choices (e.g., state management with Zustand, i18n with next-intl).
   - Keep in `docs/DEVELOPER.md`.
2. **Setup Instructions**: 
   - Maintained in `README.md` and `docs/DEVELOPER.md`.
   - Include steps for: cloning, env vars, Supabase setup, Stripe test mode, first run.
3. **API Documentation**: 
   - Document key API routes in `docs/DEVELOPER.md`.
4. **Database Schema**: 
   - `supabase/schema.sql` is the source of truth; add comments in the file for complex parts.
5. **Troubleshooting Guides**: 
   - Common issues and fixes in `docs/DEVELOPER.md`.

## Documentation Practices
- **README.md**: 
  - First entry point for contributors: project overview, tech stack, setup scripts, deployment overview.
- **docs/DEVELOPER.md**: 
  - Detailed guide for developers: prerequisites, environment setup (`.env.local`), database synchronization, coding conventions, architecture overview, key file locations, and deployment pipelines.
- **AGENTS.md**: 
  - Session start instructions, commands, framework quirks, Supabase details, key architecture points, style rules, and available tools.
- **In-Code Documentation**: 
  - Follow the project's convention: `"use client"` only when needed.
  - Avoid unnecessary comments; code should be self-explanatory.
- **Keeping Docs Updated**: 
  - Update `README.md` and `docs/DEVELOPER.md` if the change affects setup, usage, or architecture.
  - Update `AGENTS.md` if the change affects how the agent should operate.
  - Update `.agents/skills/<name>/SKILL.md` if the change affects the corresponding skill area.

## References
- `README.md`
- `docs/DEVELOPER.md`
- `AGENTS.md`
- `.agents/skills/` directory (each `SKILL.md`)
