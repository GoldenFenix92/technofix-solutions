---
name: ci
description: Integración continua y GitHub Actions para TechnoFix Solutions. Flujos de linting, validaciones automáticas y pipelines de despliegue en Vercel.
---

# CI Skill for TechnoFix Solutions

## Overview
Continuous Integration (CI) automates testing, linting, and building on every push and pull request.
This project uses GitHub Actions for CI.

## Current Setup
- **Trigger**: On push and pull request to `main` and `production`.
- **Jobs**: 
  - Linting: runs `npm run lint` (ESLint).
  - Preview Deployment: on push to `main`, deploys to Vercel preview.
  - Production Deployment: on push to `production`, deploys to Vercel production.
- **Missing**: 
  - Unit tests, integration tests, end-to-end tests (not yet configured).
  - Build verification (the build step is part of the deployment, but we could have a separate build job).

## Recommended Enhancements
1. **Add Test Job**: 
   - Once tests are added, run them in CI.
   - Use a matrix for Node versions if needed.
2. **Cache Dependencies**: 
   - Cache `node_modules` or `bun install` cache to speed up jobs.
3. **Code Coverage**: 
   - Upload coverage reports to a service like Codecov or coveralls.
4. **Security Scanning**: 
   - Add a job for `npm audit` or use GitHub Dependabot alerts.
5. **Performance Budgets**: 
   - Add a job that checks bundle size and fails if it exceeds a threshold.
6. **Linting on PR**: 
   - Already done, but ensure it's required for merging.

## Workflow Files
- Located in `.github/workflows/` (if they exist).
- Example workflow for linting and testing:
```yaml
name: CI
on:
  push:
    branches: [main, production]
  pull_request:
    branches: [main, production]
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Bun
        uses: oven-sh/setup-bun@v1
        with:
          bun-version: latest
      - run: bun install
      - run: bun run lint
  test:
    needs: lint
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Bun
        uses: oven-sh/setup-bun@v1
        with:
          bun-version: latest
      - run: bun install
      - run: bun test
```

## Deployment Workflow
- Separate workflows for preview and production deployment to Vercel.
- Uses the `vercel/action` or custom script with Vercel CLI.
- Requires `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, and `VERCEL_TOKEN` as secrets.

## Best Practices
- Keep workflows fast: use caching and parallel jobs.
- Fail fast: if linting fails, don't run tests.
- Use secrets for sensitive tokens (never hardcode).
- Tag releases: consider adding a workflow that creates a GitHub Release on tag push.

## References
- GitHub Actions: https://docs.github.com/en/actions
- Vercel GitHub Action: https://github.com/vercel/action
- Bun CI: https://bun.sh/guides/ecosystem/github-actions