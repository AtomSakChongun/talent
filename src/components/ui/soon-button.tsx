import type { ReactNode } from "react";

// A planned action that isn't built yet: visible so the layout matches the
// design, but clearly unavailable instead of silently doing nothing.
export function SoonButton({
  className = "button secondary",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`${className} is-soon`}
      aria-disabled="true"
      title="Coming soon"
    >
      {children}
      <span className="soon-tag">Soon</span>
    </button>
  );
}
