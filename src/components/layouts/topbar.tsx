import Link from "next/link";
import type { RefObject } from "react";
import { Icon } from "@/components/ui/icon";
import { paths } from "@/config/paths";
import { NotificationsMenu } from "./notifications-menu";

export function Topbar({
  menuButtonRef,
  navOpen,
  onOpenNav,
}: {
  menuButtonRef: RefObject<HTMLButtonElement | null>;
  navOpen: boolean;
  onOpenNav: () => void;
}) {
  return (
    <header className="topbar">
      <button
        ref={menuButtonRef}
        className="menu-button"
        onClick={onOpenNav}
        aria-label="Open navigation"
        aria-expanded={navOpen}
        aria-controls="app-sidebar"
      >
        <Icon name="grid" />
      </button>
      <label className="global-search">
        <Icon name="search" />
        <input
          placeholder="Search employees, skills, projects..."
          aria-label="Search (coming soon)"
          disabled
        />
        <span className="soon-tag">Soon</span>
      </label>
      <div className="top-actions">
        <NotificationsMenu />
        <span className="top-divider" />
        <Link className="quick-add" href={paths.projects}>
          <Icon name="plus" />
          Quick add
        </Link>
      </div>
    </header>
  );
}
