---
name: frontend
description: Desarrollo frontend para TechnoFix Solutions. React 19, Next.js 16 App Router, Tailwind CSS v4, i18n con next-intl, componentes de UI y estética cyberpunk.
---

# Frontend Skill for TechnoFix Solutions

## Overview
Frontend development involves building user interfaces with React, Next.js, Tailwind CSS, and following the project's conventions.

## Key Technologies
- **React 19**: Functional components, hooks, concurrent features.
- **Next.js 16**: App Router, server components, route groups, middleware.
- **Tailwind CSS v4**: Utility-first CSS framework.
- **next-intl**: Internationalization (i18n).
- **Zustand**: State management (cart).
- **Lucide React**: Icons.
- **@react-pdf/renderer**: PDF generation.

## Conventions
- **Components**: 
  - Located in `src/components/` and `src/components/admin/`.
  - Use functional components with hooks.
  - Prefer server components (no `"use client"`) unless hooks, context, or browser events are needed.
  - Follow the existing styling (Tailwind) and component patterns.
- **Styling**: 
  - Tailwind CSS v4 (`@import "tailwindcss"` in `globals.css`).
  - Use utility classes; avoid custom CSS unless necessary.
  - Responsive design: use `sm:`, `md:`, `lg:`, `xl:` prefixes.
- **Internationalization**: 
  - Import `Link`, `redirect`, `usePathname`, `useRouter` from `@/i18n/routing`.
  - Use `useTranslations` from `next-intl` for translations.
  - Format prices with `formatPrice()` from `src/lib/formatPrice.ts`.
- **Images**: 
  - Optimize with Next.js Image component (if applicable) or use the upload endpoints.
  - Avatars: circular crop + WebP via `/api/profile/upload-avatar`.
  - General upload: max 800px, WebP q0.85 via `/api/admin/upload-image`.
- **Forms**: 
  - Use controlled components.
  - Reuse `PasswordInput` for password fields.
  - Show password strength with `PasswordStrength`.
  - Validate client-side and server-side.
- **Loading States**: 
  - Use skeleton loaders or spinners where appropriate.
  - Consider using `useTransition` for concurrent rendering (if adopted).
- **Error Handling**: 
  - Use `ErrorBoundary` for catching errors in the tree.
  - Toast errors via toast utilities (`src/lib/toast-error.ts`).
  - Display user-friendly messages.

## Common Patterns
- **Layouts**: 
  - Root layout: `src/app/[locale]/layout.tsx`.
  - Admin layout: `src/app/[locale]/admin/layout.tsx` (checks admin role).
  - Public layout: implicit in the root layout for `/ (es)` and `/en/*`.
- **Navigation**: 
  - Use `Link` from `@/i18n/routing` for client-side navigation.
  - Use `redirect` from `@/i18n/routing` for server-side redirects.
  - Avoid `next/link` and `next/navigation`.
- **Data Fetching**: 
  - Server Components: fetch data directly (using Supabase clients) in the component or route.
  - Client Components: use `useEffect` and state, or consider SWR/react-query if needed (not currently used).
  - Always handle loading and error states.
- **Reusability**: 
  - Create reusable components for common UI elements (buttons, cards, modals, etc.).
  - Follow the existing component structure in `src/components/`.

## Important Files
- `src/app/[locale]/layout.tsx` – Root layout.
- `src/app/[locale]/admin/layout.tsx` – Admin layout.
- `src/components/CartOffcanvas.tsx` – Cart drawer.
- `src/components/TicketPDF.tsx` – PDF ticket generation.
- `src/components/admin/ImageUpload.tsx` – Image upload with optimization.
- `src/components/Navbar.tsx` – Navigation bar (includes auth, cart, notifications).
- `src/components/Footer.tsx` – Footer (copyright, terms, privacy, email).

## Development Practices
- **Component Creation**:
  1. Create a new file in `src/components/` (or admin subfolder).
  2. Write a functional component.
  3. Use Tailwind for styling.
  4. If it needs state, effects, or context, add `"use client"` at the top.
  5. Export the component as default or named.
  6. Import and use it in a page or another component.
- **Page Creation**:
  1. For public pages: create under `src/app/[locale]/(public)/`.
  2. For admin pages: create under `src/app/[locale]/admin/`.
  3. Use `page.tsx` for the page component.
  4. Optionally create `layout.tsx` for subsection layout.
  5. Fetch data in the page or component (server or client as appropriate).
- **Styling**:
  - Follow the existing Tailwind classes in the project.
  - Use the same spacing, color, and typography conventions.
  - For custom CSS (if unavoidable), use `globals.css` or a CSS module.
- **Internationalization**:
  - Wrap all user-facing strings in `t()` from `useTranslations`.
  - Use the correct namespace (check `messages/{es,en}/`).
  - For prices, always use `formatPrice()`.
- **Accessibility**:
  - Use semantic HTML (buttons, labels, headings).
  - Ensure sufficient color contrast.
  - Test keyboard navigation.
  - Add `aria-label` where needed.

## Common Tasks
- **Adding a New Page**:
  - Decide if it's public or admin.
  - Create the folder and `page.tsx`.
  - Add a link in the navigation or footer (if appropriate).
  - Add translations for any new strings.
  - Test in both locales.
- **Creating a Reusable Component**:
  - Identify the need for reuse (e.g., a button variant, a card type).
  - Create the component in `src/components/` with a clear name.
  - Document its props (if complex) with JSDoc or TypeScript.
  - Use it in place of duplicated code.
- **Optimizing Performance**:
  - Use `next/image` for images where possible (but note: uploads go to Supabase, so you may need to fetch and then use next/image).
  - Lazy-load components that are below the fold.
  - Avoid large inline objects or functions in render (use `useCallback` and `useMemo`).
  - Check bundle analysis with `npm run analyze`.
- **Handling Form Submissions**:
  - Use `useState` for form fields.
  - Validate on submit (client-side).
  - Call an API route (POST, PUT, etc.).
  - Handle loading and error states.
  - Reset form on success if appropriate.

## Testing (Frontend Specific)
- **Visual Regression**: Consider using Storybook or Chromatic for UI components.
- **Unit Testing**: Test components in isolation with React Testing Library.
- **Integration Testing**: Test user flows (e.g., adding to cart, checkout) with Cypress or Playwright.
- **Accessibility Testing**: Use axe-core or similar in tests.

## References
- Next.js App Router: https://nextjs.org/docs/app
- Tailwind CSS: https://tailwindcss.com
- next-intl: https://next-intl.dev
- Zustand: https://zustand-demo.pmnd.rs/
- Lucide Icons: https://lucide.dev
- react-pdf: https://www.npmjs.com/package/@react-pdf/renderer