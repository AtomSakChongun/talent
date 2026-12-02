"use client";

import type { ReactNode } from "react";
import { useLocale } from "@/stores/locale-store";

// A planned action that isn't built yet: visible so the layout matches the
// design, but clearly unavailable instead of silently doing nothing.
export function SoonButton({
  className = "button secondary",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const { t } = useLocale();
  return (
    <button
      type="button"
      className={`${className} is-soon`}
      aria-disabled="true"
      title={t("common.comingSoon")}
    >
      {children}
      <span className="soon-tag">{t("common.soon")}</span>
    </button>
  );
}
