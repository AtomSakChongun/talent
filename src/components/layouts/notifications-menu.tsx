"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import {
  useAssignments,
  type AppNotification,
} from "@/stores/assignments-store";
import { useLocale } from "@/stores/locale-store";
import { useProjects } from "@/stores/projects-store";
import { useRole } from "@/stores/role-store";
import { useSkillRequests } from "@/stores/skill-requests-store";
import { formatDate } from "@/utils/format-date";

export function NotificationsMenu() {
  const { role } = useRole();
  const { t } = useLocale();
  const { selectProject } = useProjects();
  const { getNotifications, isRead, markRead, currentEmployeeId } =
    useAssignments();
  const skillRequests = useSkillRequests();
  const [open, setOpen] = useState(false);
  // Keys that were unread when the panel opened, so they stay highlighted
  // while the user reads them.
  const [freshKeys, setFreshKeys] = useState<string[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Assignment updates and skill-level requests, newest first.
  const notifications: AppNotification[] = [
    ...getNotifications(role),
    ...skillRequests.getNotifications(role, currentEmployeeId),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const unread = notifications.filter((item) => !isRead(item.key));

  useEffect(() => {
    if (!open) return;
    function close(event: MouseEvent | KeyboardEvent) {
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Escape") return;
        buttonRef.current?.focus();
      } else if (menuRef.current?.contains(event.target as Node)) {
        return;
      }
      setOpen(false);
    }
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  function toggle() {
    // Opening the list counts as reading what's in it.
    if (!open) {
      setFreshKeys(unread.map((item) => item.key));
      markRead(notifications.map((item) => item.key));
    }
    setOpen(!open);
  }

  return (
    <div className="notifications" ref={menuRef}>
      <button
        ref={buttonRef}
        className="icon-button notification"
        aria-label={
          unread.length
            ? t("notifications.unread", { count: unread.length })
            : t("notifications.title")
        }
        aria-expanded={open}
        aria-controls="notifications-panel"
        onClick={toggle}
      >
        <Icon name="bell" />
        {unread.length > 0 && <i />}
      </button>
      {open && (
        <div
          className="notifications-panel"
          id="notifications-panel"
          role="region"
          aria-label={t("notifications.title")}
        >
          <h2>{t("notifications.title")}</h2>
          {notifications.length ? (
            <ul>
              {notifications.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className={freshKeys.includes(item.key) ? "unread" : ""}
                    onClick={() => {
                      if (item.projectId !== undefined)
                        selectProject(item.projectId);
                      setOpen(false);
                    }}
                  >
                    <span>{item.text}</span>
                    <small>{formatDate(item.at)}</small>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="notifications-empty">{t("notifications.empty")}</p>
          )}
        </div>
      )}
    </div>
  );
}
