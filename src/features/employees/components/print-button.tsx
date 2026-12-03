"use client";

import { Icon } from "@/components/ui/icon";
import { useLocale } from "@/stores/locale-store";

// The browser's print dialog saves as PDF; no PDF library needed.
export function PrintButton() {
  const { t } = useLocale();
  return (
    <button
      type="button"
      className="button primary"
      onClick={() => window.print()}
    >
      <Icon name="download" size={15} />
      {t("resume.download")}
    </button>
  );
}
