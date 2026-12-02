"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocale } from "@/stores/locale-store";
import type { SessionUser } from "@/types/models";
import { LoadNotice } from "./load-notice";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function AppShell({
  user,
  logoutAction,
  children,
}: {
  user: SessionUser;
  logoutAction: () => Promise<void>;
  children: ReactNode;
}) {
  const { t } = useLocale();
  const [mobileNav, setMobileNav] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);

  function closeNav() {
    setMobileNav(false);
    menuButtonRef.current?.focus();
  }

  // On small screens the drawer takes focus when it opens and Escape closes
  // it. While closed, CSS hides it from the tab order.
  useEffect(() => {
    if (!mobileNav) return;
    sidebarRef.current?.querySelector<HTMLElement>(".mobile-close")?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileNav(false);
        menuButtonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileNav]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        {t("shell.skip")}
      </a>
      <Sidebar
        ref={sidebarRef}
        user={user}
        logoutAction={logoutAction}
        mobileOpen={mobileNav}
        onClose={closeNav}
      />
      {mobileNav && (
        <button
          className="nav-overlay"
          onClick={closeNav}
          aria-label={t("nav.close")}
          tabIndex={-1}
        />
      )}
      <div className="main-area">
        <Topbar
          menuButtonRef={menuButtonRef}
          navOpen={mobileNav}
          onOpenNav={() => setMobileNav(true)}
        />
        <main className="content" id="main-content" tabIndex={-1}>
          <LoadNotice />
          {children}
        </main>
      </div>
    </div>
  );
}
