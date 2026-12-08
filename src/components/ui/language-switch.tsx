"use client";

import { useLocale } from "@/stores/locale-store";

const LOCALES = [
  { value: "en", label: "EN" },
  { value: "th", label: "TH" },
] as const;

// Both languages, the current one highlighted: a single button showing the
// other language read as the current one.
export function LanguageSwitch() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div className="lang-switch" role="group" aria-label={t("lang.label")}>
      {LOCALES.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          lang={value}
          aria-pressed={locale === value}
          onClick={() => locale !== value && setLocale(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
