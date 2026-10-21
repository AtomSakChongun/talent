"use client";

import Link from "next/link";
import type { Ref } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Brand } from "@/components/ui/brand";
import { Icon, type IconName } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";
import { paths } from "@/config/paths";
import { useAssignments } from "@/stores/assignments-store";
import { useRole } from "@/stores/role-store";
import type { SessionUser, UserRole } from "@/types/models";

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "Manager", label: "Manager" },
  { value: "Lead", label: "Team Lead" },
  { value: "Employee", label: "Employee" },
];

type NavItem = { href: string; label: string; icon: IconName };

const managerNav: NavItem[] = [
  { href: paths.dashboard, label: "Dashboard", icon: "grid" },
  { href: paths.talent, label: "Talent Profiles", icon: "users" },
  { href: paths.projects, label: "Project Requirements", icon: "briefcase" },
  { href: paths.matching, label: "Smart Matching", icon: "target" },
  {
    href: paths.assignments,
    label: "Team Assignments",
    icon: "clipboard",
  },
];

const employeeNav: NavItem[] = [
  { href: paths.myProfile, label: "My Profile", icon: "users" },
  { href: paths.myAssignments, label: "My Assignments", icon: "clipboard" },
];

const ROLE_ACCESS: Record<UserRole, string> = {
  Manager: "Full organization access",
  Lead: "Team staffing & reviews",
  Employee: "Personal workspace",
};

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
  const router = useRouter();
  const { role, setRole } = useRole();
  const { assignments, currentEmployeeId } = useAssignments();
  const navItems = role === "Employee" ? employeeNav : managerNav;
  // Requests still waiting on an employee: the lead's queue, or the
  // employee's own invitations.
  const awaiting = assignments.filter(
    (item) =>
      item.status === "Pending" &&
      (role !== "Employee" || item.employeeId === currentEmployeeId),
  ).length;
  const badgeFor = (href: string) =>
    href === paths.assignments || href === paths.myAssignments ? awaiting : 0;

  function changeRole(nextRole: UserRole) {
    setRole(nextRole);
    onClose();
    router.push(nextRole === "Employee" ? paths.myProfile : paths.dashboard);
  }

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
        aria-label="Close navigation"
      >
        <Icon name="close" />
      </button>
      <nav aria-label="Main">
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
            <span>{item.label}</span>
            {badgeFor(item.href) > 0 && (
              <b aria-label={`${badgeFor(item.href)} awaiting response`}>
                {badgeFor(item.href)}
              </b>
            )}
          </Link>
        ))}
      </nav>
      <div className="role-switcher">
        <span id="role-label" className="role-switcher-label">
          Demo · view as
        </span>
        <Select
          className="select-dark"
          labelledBy="role-label"
          value={role}
          onChange={changeRole}
          options={ROLE_OPTIONS}
        />
        <small>
          {role === user.role
            ? ROLE_ACCESS[role]
            : `Previewing · you're signed in as ${user.role === "Lead" ? "Team Lead" : user.role}`}
        </small>
      </div>
      <div className="sidebar-user">
        <div className="avatar avatar-mint avatar-small">{user.initials}</div>
        <div>
          <strong>{user.name}</strong>
          <span>{user.title}</span>
        </div>
        <form action={logoutAction}>
          <button className="logout-button" type="submit">
            Log out
          </button>
        </form>
      </div>
    </aside>
  );
}
