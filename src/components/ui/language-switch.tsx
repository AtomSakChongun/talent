"use client";

import { useLocale } from "@/stores/locale-store";

// Shows the language you'd switch to, named in that language.
export function LanguageSwitch() {
  const { locale, setLocale, t } = useLocale();
  const next = locale === "en" ? "th" : "en";
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={t("lang.switch")}
      title={t("lang.switch")}
      onClick={() => setLocale(next)}
    >
      <span lang={next}>{next.toUpperCase()}</span>
    </button>
  );
}
