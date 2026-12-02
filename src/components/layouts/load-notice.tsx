"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Icon } from "@/components/ui/icon";
import { useAssignments } from "@/stores/assignments-store";
import { useLocale } from "@/stores/locale-store";
import { useProjects } from "@/stores/projects-store";

// Every screen counts projects and assignments, so when either didn't load
// say so above the page rather than let an empty list pass for the truth.
export function LoadNotice() {
  const router = useRouter();
  const { t } = useLocale();
  const [retrying, startRetry] = useTransition();
  const projectsFailed = useProjects().loadFailed;
  const assignmentsFailed = useAssignments().loadFailed;
  if (!projectsFailed && !assignmentsFailed) return null;

  const what = t(
    !assignmentsFailed
      ? "load.projects"
      : !projectsFailed
        ? "load.assignments"
        : "load.both",
  );

  return (
    <div className="load-notice" role="alert">
      <Icon name="alert" />
      <p>
        <strong>{t("load.title", { what })}</strong> {t("load.body")}
      </p>
      <button
        className="button secondary"
        onClick={() => startRetry(() => router.refresh())}
        disabled={retrying}
        aria-busy={retrying}
      >
        {retrying ? t("load.loading") : t("load.retry")}
      </button>
    </div>
  );
}
