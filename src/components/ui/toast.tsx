"use client";

import { useEffect } from "react";
import { Icon } from "./icon";
import { useLocale } from "@/stores/locale-store";

// The status region stays mounted so screen readers announce each message.
// A success note fades on its own; an error stays until dismissed, since it
// usually needs reading and maybe acting on.
export function Toast({
  message,
  tone = "success",
  onDismiss,
}: {
  message: string | null;
  tone?: "success" | "error";
  onDismiss: () => void;
}) {
  const { t } = useLocale();
  const isError = tone === "error";

  useEffect(() => {
    if (!message || isError) return;
    const timer = setTimeout(onDismiss, 6000);
    return () => clearTimeout(timer);
  }, [message, isError, onDismiss]);

  return (
    <div
      className="toast-region"
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
    >
      {message && (
        <div className={`toast ${isError ? "error" : ""}`}>
          <span className="toast-icon">
            <Icon name={isError ? "alert" : "check"} size={isError ? 16 : 14} />
          </span>
          <p>{message}</p>
          <button
            className="toast-close"
            onClick={onDismiss}
            aria-label={t("common.dismiss")}
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
