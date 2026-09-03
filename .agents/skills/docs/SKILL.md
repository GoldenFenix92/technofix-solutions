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
- **AGENTS.md**: Instructions for the AI agent (opencode) including rules, commands, and key file locations.
- **opencode.json**: Opencode configuration (agents, skills, etc.).
- **In-code comments**: Minimal by convention; only added when requested.
- **Supabase**: 
  - `supabase/schema.sql`: Database schema.
  - `supabase/seed-functions.sql`: SQL functions for admin panel and utilities.
  - `supabase/migrations/`: Migration files.
- **Skills**: This `skills/` directory contains SKILL.md files for various topics.

## What to Document
1. **Architecture Decisions**: 
   - Major architectural choices (e.g., state management with Zustand, i18n with next-intl).
   - Keep in `docs/DEVELOPER.md` or `ARCHITECTURE.md` if created.
2. **Setup Instructions**: 
   - Already in README.md and DEVELOPER.md; keep updated.
   - Include steps for: cloning, env vars, Supabase setup, Stripe test mode, first run.
3. **API Documentation**: 
   - Consider generating from route types or using a tool like Swagger (optional).
   - At minimum, document key API routes in DEVELOPER.md.
4. **Database Schema**: 
   - schema.sql is the source of truth; add comments in the file for complex parts.
   - Consider generating an ERD diagram and storing in docs/.
5. **Feature Specifications**: 
   - For new features, document the design before implementation.
   - Keep in `docs/features/` or similar.
6. **Troubleshooting Guides**: 
   - Common issues and fixes (e.g., "provider is disabled" for Google login).
   - Can be in DEVELOPER.md or a separate TROUBLESHOOTING.md.
7. **Release Notes**: 
   - For each production deploy, note what changed.
   - Can be in GitHub Releases or a CHANGELOG.md.

## Documentation Practices
- **README.md**: 
  - Should be the first thing a new contributor sees.
  - Include: project name, description, tech stack, setup scripts, how to contribute.
- **DEVELOPER.md**: 
  - Detailed guide for developers.
  - Sections: 
    - Prerequisites (Node, Supabase account, etc.)
    - Environment setup (.env.local)
    - Database setup (syncing debug and prod)
    - Running the dev server
    - Testing (if applicable)
    - Building for production
    - Linting and formatting
    - Coding conventions (Tailwind, i18n, auth, etc.)
    - Architecture overview (state, routing, auth, payments)
    - Key file locations (as in AGENTS.md)
    - Deployment process (Vercel, GitHub Actions)
- **AGENTS.md**: 
  - Updated by the user or as needed when agent instructions change.
  - Include: session start instructions, commands, framework quirks, Supabase details, key architecture points, style rules, and available tools.
- **In-Code Documentation**: 
  - Follow the project's convention: `"use client"` only when needed.
  - Avoid unnecessary comments; code should be self-explanatory.
  - If a comment is requested by the user, add it.
- **Keeping Docs Updated**: 
  - When making changes, ask: "Does this require a documentation update?"
  - Update README.md and DEVELOPER.md if the change affects setup, usage, or architecture.
  - Update AGENTS.md if the change affects how the agent should operate.
  - Update skills/SKILL.md if the change affects the corresponding skill area.
- **Documentation Generation**: 
  - Consider using JSDoc for utility functions and TypeScript interfaces.
  - For React components, consider Storybook (optional).

## Tools
- **Markdown**: All documentation is in Markdown.
- **Spell Check**: Consider using a markdown linter or spell checker in CI.
- **Link Checking**: Use a tool to check for broken links in markdown files.

## Common Tasks
- **Onboarding a New Developer**: 
  - Have them read README.md, then DEVELOPER.md.
  - Ensure they can run the dev server and connect to the debug Supabase.
- **Adding a New Feature**: 
  1. Update DEVELOPER.md if the feature changes setup, architecture, or conventions.
  2. Add any necessary comments in code (if requested).
  3. Update AGENTS.md if the feature introduces new agent instructions.
  4. Consider adding a new skill if the feature is complex and reusable.
- **Preparing for Release**: 
  - Update CHANGELOG.md or GitHub Release notes with what's new.
  - Ensure DEVELOPER.md reflects the current state.
  - Verify that README.md is accurate for new contributors.

## References
- README.md
- docs/DEVELOPER.md
- AGENTS.md
- skills/ directory (each SKILL.md)