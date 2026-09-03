---
name: i18n
description: Internacionalización (i18n) con next-intl en TechnoFix Solutions. Configuración de idiomas (es default, en con prefijo), 27 namespaces, routing y formatPrice.
---

# i18n Skill for TechnoFix Solutions

## Overview
This project uses `next-intl` for internationalization (i18n) with Spanish (`es`) as the default locale (no URL prefix) and English (`en`) at the `/en` prefix.
There are 27 namespaces in `messages/{es,en}/`.

## Key Files
- `src/i18n/routing.ts` – i18n configuration (locales, pathnames, locale detection)
- `src/i18n/request.ts` – dynamic namespace loader (used by `withNextIntl` in `next.config.ts`)
- `src/lib/formatPrice.ts` – price formatting function (`formatPrice()` → `$1,250.00 MXN`)
- `@/i18n/routing` – exports for `Link`, `redirect`, `usePathname`, `useRouter` (must be used instead of `next/link` or `next/navigation`)

## Rules & Conventions
1. **Default Locale**: `es` (no URL prefix). English URLs start with `/en`.
2. **Imports**: 
   - Import `Link`, `redirect`, `usePathname`, `useRouter` from `@/i18n/routing`.
   - Never import from `next/link` or `next/navigation`.
3. **Namespaces**: 
   - Translation files are in `messages/{locale}/{namespace}.json`.
   - There are 26 namespaces (e.g., `common.json`, `product.json`, `checkout.json`, etc.).
   - Use `useTranslations` hook (from `next-intl`) with namespace: `const t = useTranslations('Namespace')`.
4. **Routing**: 
   - Use `<Link>` from `@/i18n/routing` for client-side navigation.
   - Use `redirect()` from `@/i18n/routing` for server-side redirects.
   - Use `usePathname()` and `useRouter()` from `@/i18n/routing` for hooks.
5. **Price Formatting**: 
   - Always use `formatPrice()` from `src/lib/formatPrice.ts` for displaying prices.
   - Format: `$1,250.00 MXN` (MXN currency, 2 decimals, comma separator).
6. **Footer**: 
   - Contains: copyright + terms (`/terminos` via `@/i18n/routing` `Link`) + privacy + email only.
   - No logo, no navigation duplicates.
7. **"use client" Directive**: 
   - Only add `"use client"` when hooks, context, or browser events are needed.
   - Otherwise, keep components server-rendered by default.

## Development Practices
- **Adding Translations**: 
  - For a new namespace, create `{es,en}/{namespace}.json` in `messages/`.
  - Keep keys consistent between locales.
  - Use nested objects for grouping (e.g., `error.not_found`).
- **Routing**: 
  - Define pathnames in `src/i18n/routing.ts` (under `pathnames`).
  - Use `static` and `dynamic` as needed.
  - Remember that the default locale (`es`) has no prefix, so pathnames for `es` are raw.
- **Testing**: 
  - Test both locales: root (`/`) for `es`, `/en/` for `en`.
  - Check that links and redirects preserve locale.
  - Verify that dynamic routes (e.g., `/productos/[slug]`) work in both locales.
- **Build & Deploy**: 
  - The `next-intl` plugin is configured in `next.config.ts` (via `withNextIntl`).
  - No extra steps needed for builds; the plugin handles locale detection and exporting.

## Common Tasks
- **Adding a New Locale**: 
  - Add to `locales` in `src/i18n/routing.ts`.
  - Copy `messages/en/` to `messages/<newLocale>/` and translate.
  - Update `next.config.ts` if needed (though the plugin reads from routing).
- **Fixing Missing Translations**: 
  - In development, missing keys show as the key itself (e.g., `missing.key`).
  - In production, they fall back to the default locale (`es`).
  - Run the app and check console for warnings (if enabled).
- **Changing Default Locale**: 
  - Modify `defaultLocale` in `src/i18n/routing.ts`.
  - Update links and redirects accordingly.
  - Note: changing the default locale affects URL structure (no prefix for the new default).

## Troubleshooting
- **404 on Localized Routes**: 
  - Ensure the pathname is defined in `src/i18n/routing.ts` under `pathnames`.
  - Remember that the default locale (`es`) does not get a prefix.
- **Links Not Preserving Locale**: 
  - Always use `Link` from `@/i18n/routing` (not `next/link`).
  - For `useRouter`, ensure you're using the one from `@/i18n/routing`.
- **Price Format Incorrect**: 
  - Verify you're using `formatPrice()` and not manual formatting.
  - Check that the amount is a number (or string that parses to a number).
- **Namespaces Not Loading**: 
  - Confirm the namespace file exists in both `messages/es/` and `messages/en/`.
  - Check for typos in the namespace name when calling `useTranslations`.

## Example Usage
```tsx
// src/components/example.tsx
import { useTranslations } from 'next-intl';
import Link from '@/i18n/routing';

export default function Example() {
  const t = useTranslations('common');

  return (
    <div>
      <h1>{t('greeting')}</h1>
      <Link href="/en/about">About (English)</Link>
    </div>
  );
}
```
```tsx
// src/app/[locale]/layout.tsx (if needed)
import { Link } from '@/i18n/routing';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <Link href="/">Home</Link>
        {/* Note: Link automatically prefixes /en for English when needed */}
        {children}
      </body>
    </html>
  );
}
```

## Maintenance
- Keep translation files in sync: when adding a key to one locale, add it to the others.
- Use a script or IDE plugin to help identify missing keys.
- Periodically review namespaces for duplication or obsolescence.
- Follow the project's existing key naming convention (e.g., `action.submit`, `error.validation`).

## References
- next-intl docs: https://next-intl.dev
- Project routing config: `src/i18n/routing.ts`
- Price formatting: `src/lib/formatPrice.ts`