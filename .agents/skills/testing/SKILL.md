---
name: testing
description: Estrategias de testing y aseguramiento de calidad para TechnoFix Solutions. Tests unitarios, de integración, E2E y validaciones estáticas.
---

# Testing Skill for TechnoFix Solutions

## Overview
Testing ensures the reliability and correctness of the application.
This project currently does not have a dedicated test framework configured (no test scripts in package.json).
However, we can outline strategies for unit, integration, and end-to-end (E2E) testing.

## Current State
- **No test command**: There is no `npm run test` or similar in `package.json`.
- **Linting**: `npm run lint` runs ESLint (only).
- **Type checking**: TypeScript provides compile-time safety but no runtime tests.

## Recommended Testing Strategy
Given the stack (Next.js, React, Supabase, Stripe), we recommend:

### Unit Testing
- **Tools**: Vitest or Jest (with React Testing Library).
- **Scope**: 
  - Pure functions (e.g., `formatPrice`, cart store utilities).
  - Custom hooks (e.g., `useFavorites`, `useNotifications`).
  - Zustand store logic (cartStore).
  - Components that do not rely on Next.js or Supabase context (presentational components).
- **Setup**: 
  - Add `--coverage` to track coverage.
  - Mock Supabase client and Stripe SDK where needed.

### Integration Testing
- **Tools**: Vitest/Jest with @testing-library/react and next/intepretation for Next.js.
- **Scope**:
  - Page rendering with mocked data (e.g., product page with MSW or mocked Supabase).
  - API routes (e.g., `/api/orders`) with mocked Supabase service client.
  - Cart flow: adding items, applying coupons, proceeding to checkout.
- **Environment**: Use `.env.test` with Supabase debug project or a local Supabase instance (via Docker).

### End-to-End (E2E) Testing
- **Tools**: Playwright or Cypress.
- **Scope**:
  - Critical user journeys: 
    - User signs up, adds to cart, checks out (with test Stripe card).
    - Admin logs in, manages products, views orders.
    - WhatsApp ticket generation and notification.
  - Test both locales (`es` and `en`).
- **Setup**:
  - Run against a staging deploy or local dev server with test data.
  - Use test Stripe mode and Supabase debug project.
  - Avoid writing to production data.

## Specific Areas to Test
1. **Authentication**:
   - Sign up, sign in, sign out (email/password).
   - OAuth callbacks (Google).
   - Role-based access (admin vs. user).
2. **Cart**:
   - Adding/removing items, quantity changes.
   - Bundle handling (adding bundle, seeing bundle items in ticket).
   - Persistence across page reloads (localStorage).
3. **Checkout**:
   - Creating a Stripe session with correct line items and metadata.
   - Applying coupons.
   - Handling success and cancel redirects.
4. **Admin Panel**:
   - Protecting routes (non-admin redirected).
   - Creating/editing/deleting products, bundles, coupons.
   - Using the database panel (read-only queries).
   - Uploading images and avatars.
5. **Notifications**:
   - Sending a broadcast notification.
   - Marking notifications as read.
6. **Error Reports**:
   - Submitting an error from the footer.
   - Viewing and resolving in admin panel.
7. **Internationalization**:
   - Switching locales via URL.
   - Translations appear correctly in UI.
   - Links and routing preserve locale.

## Mocking Strategies
- **Supabase**: 
  - Use `@supabase/supabase-js` mock or create a mock object with the same methods.
  - For server-side, mock the `createClient`, `createServerClient`, and `createServiceClient` functions.
- **Stripe**:
  - Use the Stripe mock server or mock the SDK functions.
  - For webhook tests, verify the signature and payload.
- **Next.js**:
  - Mock `next/navigation` hooks (useRouter, usePathname) with `@testing-library/react` or `next-router-mock`.
  - Use `next-intl` mock for translations if needed.

## Continuous Integration
- Add a test script to `package.json`: `"test": "vitest"` or `"test": "jest"`.
- Configure GitHub Actions to run tests on pull requests and pushes to `main`.
- Ensure tests pass before merging.

## Development Workflow
- Write tests alongside new features (TDD or test-after).
- Run `npm run test` locally before committing.
- Fix failing tests promptly.

## Resources
- Testing Library: https://testing-library.com
- Vitest: https://vitest.dev
- Playwright: https://playwright.dev
- Supabase testing: https://supabase.com/docs/guides/testing
- Stripe testing: https://stripe.com/docs/testing

## Note
Since the project does not currently have tests, adding them would be a valuable investment for long-term maintenance and confidence in refactoring.
Start with the most critical paths (auth, cart, checkout) and expand from there.