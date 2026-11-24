"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Icon } from "@/components/ui/icon";
import { useAssignments } from "@/stores/assignments-store";
import { useProjects } from "@/stores/projects-store";

// Every screen counts projects and assignments, so when either didn't load
// say so above the page rather than let an empty list pass for the truth.
export function LoadNotice() {
  const router = useRouter();
  const [retrying, startRetry] = useTransition();
  const projectsFailed = useProjects().loadFailed;
  const assignmentsFailed = useAssignments().loadFailed;
  if (!projectsFailed && !assignmentsFailed) return null;

  const what = [
    projectsFailed && "projects",
    assignmentsFailed && "assignments",
  ]
    .filter(Boolean)
    .join(" and ");

  return (
    <div className="load-notice" role="alert">
      <Icon name="alert" />
      <p>
        <strong>Couldn’t load {what}.</strong> What’s shown may be missing or
        out of date. If this keeps happening, sign in again.
      </p>
      <button
        className="button secondary"
        onClick={() => startRetry(() => router.refresh())}
        disabled={retrying}
        aria-busy={retrying}
      >
        {retrying ? "Loading…" : "Try again"}
      </button>
    </div>
  );
}
