import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_COOKIE,
  translate,
  type Locale,
  type MessageKey,
} from "./i18n";

/** The visitor's chosen UI language, from the cookie the language switch sets. */
export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** `t()` for server code: pages, metadata and server actions. */
export async function getTranslator() {
  const locale = await getLocale();
  return (key: MessageKey, params?: Record<string, string | number>) =>
    translate(locale, key, params);
}
