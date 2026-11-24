"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Icon } from "@/components/ui/icon";

export function ProjectLoadError() {
  const router = useRouter();
  const [retrying, startRetry] = useTransition();

  return (
    <div className="card empty-state" role="alert">
      <div className="empty-icon">
        <Icon name="alert" />
      </div>
      <h2>Couldn’t load the project</h2>
      <p>The server didn’t answer as expected. Try again shortly.</p>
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
