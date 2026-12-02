"use client";

import { useLocale } from "@/stores/locale-store";
export function ProjectSkeleton() {
  const { t } = useLocale();
  return (
    <div aria-busy="true" aria-label={t("projects.loading")}>
      <div className="card skeleton-panel" />
      <div className="card skeleton-panel" />
    </div>
  );
}
