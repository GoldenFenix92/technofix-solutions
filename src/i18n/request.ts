import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

// Mapeo estático de locales a módulos de mensajes
const messageModules: Record<string, () => Promise<any>> = {
  en: () => import('../../messages/en.json'),
  es: () => import('../../messages/es.json'),
};

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }

  const loadMessages = messageModules[locale];
  if (!loadMessages) {
    throw new Error(`No message module found for locale: ${locale}`);
  }

  const messages = (await loadMessages()).default;

  return {
    locale,
    messages,
  };
});