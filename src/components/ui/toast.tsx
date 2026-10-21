"use client";

import { useEffect } from "react";
import { Icon } from "./icon";

// The status region stays mounted so screen readers announce each message.
export function Toast({
  message,
  onDismiss,
}: {
  message: string | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onDismiss, 6000);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {message && (
        <div className="toast">
          <span className="toast-icon">
            <Icon name="check" size={14} />
          </span>
          <p>{message}</p>
          <button
            className="toast-close"
            onClick={onDismiss}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
