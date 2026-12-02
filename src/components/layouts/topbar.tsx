"use client";

import Link from "next/link";
import type { RefObject } from "react";
import { Icon } from "@/components/ui/icon";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { paths } from "@/config/paths";
import { useLocale } from "@/stores/locale-store";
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
  const { t } = useLocale();
  return (
    <header className="topbar">
      <button
        ref={menuButtonRef}
        className="menu-button"
        onClick={onOpenNav}
        aria-label={t("nav.open")}
        aria-expanded={navOpen}
        aria-controls="app-sidebar"
      >
        <Icon name="grid" />
      </button>
      <div className="top-actions">
        <LanguageSwitch />
        <NotificationsMenu />
        <span className="top-divider" />
        <Link className="quick-add" href={paths.projects}>
          <Icon name="plus" />
          {t("shell.quickAdd")}
        </Link>
      </div>
    </header>
  );
}
