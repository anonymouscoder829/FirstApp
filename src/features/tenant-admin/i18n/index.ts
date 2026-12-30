import { enMessages } from "./dictionaries/en";
import type { AdminLocale, AdminMessageKey, AdminMessages } from "./types";

const cache: Partial<Record<AdminLocale, AdminMessages>> = {
  en: enMessages,
};

/**
 * Dynamically imports non-English dictionaries on demand so English users
 * download zero extra bytes and switching languages stays instantaneous.
 */
export async function loadAdminDictionary(
  locale: AdminLocale
): Promise<AdminMessages> {
  const existing = cache[locale];
  if (existing) return existing;

  let loaded: AdminMessages;
  switch (locale) {
    case "ta":
      loaded = (await import("./dictionaries/ta")).taMessages;
      break;
    case "hi":
      loaded = (await import("./dictionaries/hi")).hiMessages;
      break;
    case "kn":
      loaded = (await import("./dictionaries/kn")).knMessages;
      break;
    case "ml":
      loaded = (await import("./dictionaries/ml")).mlMessages;
      break;
    case "te":
      loaded = (await import("./dictionaries/te")).teMessages;
      break;
    default:
      loaded = enMessages;
  }

  cache[locale] = loaded;
  return loaded;
}

export function getCachedDictionary(locale: AdminLocale): AdminMessages {
  return cache[locale] ?? enMessages;
}

export function formatMessage(
  dict: AdminMessages,
  key: AdminMessageKey,
  vars?: Record<string, string | number>
): string {
  const template = dict[key] ?? enMessages[key] ?? String(key);
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, token: string) =>
    token in vars ? String(vars[token]) : `{${token}}`
  );
}

export {
  LOCALE_OPTIONS,
  getLocaleOption,
  isAdminLocale,
  type AdminLocale,
  type AdminMessageKey,
  type AdminMessages,
} from "./types";
export { ensureLocaleFontLoaded } from "./font-loader";
