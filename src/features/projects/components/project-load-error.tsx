"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Icon } from "@/components/ui/icon";
import { useLocale } from "@/stores/locale-store";

export function ProjectLoadError() {
  const { t } = useLocale();
  const router = useRouter();
  const [retrying, startRetry] = useTransition();

  return (
    <div className="card empty-state" role="alert">
      <div className="empty-icon">
        <Icon name="alert" />
      </div>
      <h2>{t("projects.loadError")}</h2>
      <p>{t("projects.loadErrorBody")}</p>
      <button
        className="button secondary"
        onClick={() => startRetry(() => router.refresh())}
        disabled={retrying}
        aria-busy={retrying}
      >
        {retrying ? t("common.loading") : t("common.tryAgain")}
      </button>
    </div>
  );
}
