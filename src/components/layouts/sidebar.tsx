"use client";

import Link from "next/link";
import type { Ref } from "react";
import { usePathname } from "next/navigation";
import { Brand } from "@/components/ui/brand";
import { Icon, type IconName } from "@/components/ui/icon";
import { paths } from "@/config/paths";
import { type MessageKey } from "@/lib/i18n";
import { useAssignments } from "@/stores/assignments-store";
import { useLocale } from "@/stores/locale-store";
import { useRole } from "@/stores/role-store";
import { type SessionUser, type UserRole } from "@/types/models";

type NavItem = { href: string; label: MessageKey; icon: IconName };

const managerNav: NavItem[] = [
  { href: paths.dashboard, label: "nav.dashboard", icon: "grid" },
  { href: paths.talent, label: "nav.talent", icon: "users" },
  { href: paths.projects, label: "nav.projects", icon: "briefcase" },
  {
    href: paths.assignments,
    label: "nav.assignments",
    icon: "clipboard",
  },
];

// A team lead is also on their own team, so they can be invited too.
const leadNav: NavItem[] = [
  ...managerNav,
  { href: paths.myAssignments, label: "nav.myAssignments", icon: "briefcase" },
];

const employeeNav: NavItem[] = [
  { href: paths.myProfile, label: "nav.myProfile", icon: "users" },
  { href: paths.myAssignments, label: "nav.myAssignments", icon: "clipboard" },
];

function isActive(pathname: string, href: string, role: UserRole) {
  const base = href.split("?")[0];
  if (role === "Employee" && base === paths.myProfile) {
    return pathname === base || pathname.startsWith(paths.talent);
  }
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function Sidebar({
  ref,
  user,
  logoutAction,
  mobileOpen,
  onClose,
}: {
  ref?: Ref<HTMLElement>;
  user: SessionUser;
  logoutAction: () => Promise<void>;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { role } = useRole();
  const { t } = useLocale();
  const { assignments, currentEmployeeId } = useAssignments();
  const navItems =
    role === "Employee" ? employeeNav : role === "Lead" ? leadNav : managerNav;
  // Requests still waiting on an answer: everyone's, or just the viewer's.
  const pending = assignments.filter((item) => item.status === "Pending");
  const badgeFor = (href: string) => {
    if (href === paths.assignments) return pending.length;
    if (href === paths.myAssignments)
      return pending.filter((item) => item.employeeId === currentEmployeeId)
        .length;
    return 0;
  };

  return (
    <aside
      ref={ref}
      id="app-sidebar"
      className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}
    >
      <Brand />
      <button
        className="mobile-close"
        onClick={onClose}
        aria-label={t("nav.close")}
      >
        <Icon name="close" />
      </button>
      <nav aria-label={t("nav.main")}>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={isActive(pathname, item.href, role) ? "active" : ""}
            aria-current={
              isActive(pathname, item.href, role) ? "page" : undefined
            }
            onClick={onClose}
          >
            <Icon name={item.icon} />
            <span>{t(item.label)}</span>
            {badgeFor(item.href) > 0 && (
              <b aria-label={t("nav.awaiting", { count: badgeFor(item.href) })}>
                {badgeFor(item.href)}
              </b>
            )}
          </Link>
        ))}
      </nav>
      <div className="sidebar-user">
        <div className="avatar avatar-mint avatar-small">{user.initials}</div>
        <div>
          <strong>{user.name}</strong>
          <span>{user.title}</span>
        </div>
        <form action={logoutAction}>
          <button className="logout-button" type="submit">
            {t("nav.logout")}
          </button>
        </form>
      </div>
    </aside>
  );
}
