"use client";

import { useLocale } from "@/stores/locale-store";

export function ResumeSkeleton() {
  const { t } = useLocale();
  return (
    <div className="resume" aria-busy="true" aria-label={t("common.loading")}>
      <div className="skeleton-lines resume-head">
        <span className="skeleton" style={{ width: 280, height: 34 }} />
        <span className="skeleton" style={{ width: 200 }} />
        <span className="skeleton" style={{ width: 240 }} />
      </div>
      <div className="skeleton-panel skeleton" />
      <div className="skeleton-panel skeleton" />
    </div>
  );
}
