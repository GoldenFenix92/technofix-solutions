---
name: performance
description: Optimización de rendimiento en TechnoFix Solutions. Métricas Web Vitals, optimización de imágenes WebP, bundle analyzer y Server Components en Next.js 16.
---

# Performance Skill for TechnoFix Solutions

## Overview
Performance optimization ensures the application loads quickly and responds smoothly to user interactions.
This project uses Next.js 16 with Turbopack, Tailwind CSS v4, and various optimization techniques.

## Key Areas
- **Loading Performance**: 
  - First Contentful Paint (FCP), Largest Contentful Paint (LCP).
  - Optimized by code splitting, image optimization, and efficient data fetching.
- **Interaction Performance**: 
  - First Input Delay (FID), Time to Interactive (TTI).
  - Optimized by minimizing main-thread work and using web workers if needed.
- **Runtime Performance**: 
  - Frame rates, memory usage.
  - Optimized by efficient rendering and state updates.

## Current Optimizations
- **Next.js 16**: 
  - App Router with server components reduces client-side JavaScript.
  - `output: "standalone"` reduces serverless function size.
  - Turbopack for fast development builds.
- **Code Splitting**: 
  - Automatic route-based splitting.
  - Dynamic imports for heavy components (if used).
- **Images**: 
  - Uploaded images are optimized to max 800px, WebP q0.85 via `/api/admin/upload-image`.
  - Avatars: circular crop + WebP via `/api/profile/upload-avatar`.
  - Consider using `next/image` for images stored in Next.js (though uploads go to Supabase).
- **Tailwind CSS v4**: 
  - Generated CSS is purged of unused classes.
  - Just-in-Time (JIT) compilation equivalent built-in.
- **Fonts**: 
  - JetBrains Mono loaded from CDN for PDF (via `@react-pdf/renderer`).
  - UI font likely uses system fonts or Tailwind defaults.
- **Internationalization**: 
  - `next-intl` with minimal overhead.
  - Namespaces are loaded dynamically via `src/i18n/request.ts`.
- **State Management**: 
  - Zustand is lightweight and efficient.
  - Cart store persists to localStorage but does not cause re-renders on storage change (only on state change).
- **Database**: 
  - Supabase edge locations reduce latency.
  - Proper indexing on queried columns.
  - Embedded queries to reduce roundtrips.
- **Caching**: 
  - SWR or react-query not currently used; consider for client-side caching.
  - SWR could be used for cart, user profile, etc.
  - Server-side: consider caching expensive computations (e.g., via Vercel Edge Config or Redis if needed).

## Performance Budgets
- **Page Load**: Aim for LCP under 2.5 seconds on 3G.
- **JavaScript Bundle**: 
  - Check with `npm run analyze`.
  - Keep main bundle small; lazy-load heavy features.
- **Image Size**: 
  - Served images should be under 200KB after optimization.
  - Use appropriate dimensions (SrcSet equivalent via Supabase URL params? Not currently implemented).

## Monitoring & Measurement
- **Vercel Analytics**: 
  - Built-in metrics for performance and web vitals.
  - Available in Vercel dashboard.
- **Lighthouse**: 
  - Run via Chrome DevTools or CI.
  - Check performance, accessibility, best practices, SEO.
- **Web Vitals**: 
  - Consider adding `web-vitals` library to track real-user metrics.
- **Bundle Analysis**: 
  - `npm run analyze` generates a report of bundle contents.
  - Look for large dependencies and opportunities for code splitting.

## Optimization Techniques
- **Images**: 
  - Always serve optimized images (use upload endpoints).
  - Consider lazy-loading below-the-fold images.
  - Use `loading="lazy"` on `img` tags if using `<img>` directly.
- **Fonts**: 
  - Use `font-display: swap` to prevent invisible text.
  - Preload critical fonts if using custom web fonts.
- **Third-Party Scripts**: 
  - Stripe.js loaded asynchronously.
  - Mercado Libre SDK (if used) should be loaded lazily.
  - Consider using `next/script` with `strategy="lazyAfterInteractive"` or `"afterInteractive"`.
- **Rendering**: 
  - Use server components for data-heavy UI.
  - Move interactivity to client components only where needed.
  - Avoid large inline objects in render (use `useCallback` and `useMemo`).
- **State Updates**: 
  - Batch state updates where possible (React 18 automatic batching).
  - Use `useTransition` for non-urgent updates (if adopted).
- **Database Queries**: 
  - Select only needed columns.
  - Use indexes on `WHERE`, `ORDER BY`, and `JOIN` columns.
  - Consider materialized views for complex reports.
  - Use Supabase's `.eq()`, `.gt()`, etc. for efficient filtering.

## Common Tasks
- **Analyzing Bundle Size**: 
  - Run `npm run analyze`.
  - Review the generated report (usually in `.next/analyze/`).
  - Identify large dependencies and consider alternatives or lazy loading.
- **Optimizing Images**: 
  - Ensure upload endpoints are being used (they optimize automatically).
  - If using external images, consider proxying through your own optimization endpoint.
- **Improving LCP**: 
  - Optimize hero images and above-the-fold content.
  - Preload critical resources (fonts, hero images).
  - Reduce render-blocking resources.
- **Reducing JavaScript**: 
  - Audit third-party scripts.
  - Use dynamic imports for non-critical features.
  - Consider moving code to server components.
- **Improving TTI**: 
  - Minimize main-thread work.
  - Use web workers for heavy computations (if needed).
  - Defer non-critical JavaScript.
- **Monitoring in Production**: 
  - Set up alerts for performance degradation.
  - Track key metrics over time.
  - Perform regular Lighthouse audits in CI.

## References
- Next.js Performance: https://nextjs.org/docs/app/building-your-application/optimizing
- Web Vitals: https://web.dev/vitals/
- Bundle Analysis: https://nextjs.org/docs/app/building-your-application/optimizing/bundle-analyzer
- Turbopack: https://turbo.build/pack