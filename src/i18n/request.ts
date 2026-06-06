import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

// Namespaces a importar — debe coincidir con los archivos en messages/{locale}/
const NAMESPACES = [
  'common', 'auth', 'hero', 'product', 'externalProduct', 'bundle',
  'checkout', 'profile', 'coupon', 'promo', 'productCatalog',
  'externalProductsCatalog', 'cartOffcanvas', 'appointments', 'notifications',
  'admin', 'footer', 'passwordStrength', 'appointmentPicker', 'statusBadge',
  'deleteConfirm', 'imageUpload', 'recovery', 'pages', 'portraitGuard',
  'mobileDebug',
] as const;

type Namespace = (typeof NAMESPACES)[number];

// Mapeo estático de locales a funciones que importan y mergean los namespaces
const messageModules: Record<string, () => Promise<Record<string, unknown>>> = {
  en: () => loadNamespaces('en'),
  es: () => loadNamespaces('es'),
};

async function loadNamespaces(locale: string): Promise<Record<string, unknown>> {
  const imports = NAMESPACES.map((ns) =>
    import(`../../messages/${locale}/${ns}.json`).then((mod) => [ns, mod.default] as const),
  );

  const entries = await Promise.all(imports);
  return Object.fromEntries(entries);
}

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }

  const loadMessages = messageModules[locale];
  if (!loadMessages) {
    throw new Error(`No message module found for locale: ${locale}`);
  }

  const messages = await loadMessages();

  return {
    locale,
    messages,
  };
});
