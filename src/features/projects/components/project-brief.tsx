"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { paths } from "@/config/paths";
import { useProjects } from "@/stores/projects-store";
import { useRole } from "@/stores/role-store";
import type { ActionResult } from "@/types/action-result";
import type { Project } from "@/types/models";
import { formatDate } from "@/utils/format-date";
import { canChangeProject } from "@/utils/project-access";
import { useLocale } from "@/stores/locale-store";

export function ProjectBrief({
  projectId,
  loaded,
  documentCount = 0,
}: {
  projectId: number;
  /** Files attached to the project, for the Documents button. */
  documentCount?: number;
  /** The server's copy, for a project the list doesn't have yet. */
  loaded?: Project;
}) {
  const { t, locale } = useLocale();
  const router = useRouter();
  const { projects, selectProject, endProject, deleteProject } = useProjects();
  const { role } = useRole();
  const [confirming, setConfirming] = useState<"end" | "delete" | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleted, setDeleted] = useState(false);
  // Shown in the confirmation that failed.
  const [problem, setProblem] = useState<string | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const project =
    projects.find((item) => item.id === projectId) ??
    (deleted ? undefined : loaded);

  if (!project) {
    return (
      <div className="card empty-state">
        <div className="empty-icon">
          <Icon name="briefcase" />
        </div>
        <h2>{t("brief.notFound")}</h2>
        <p>{t("brief.notFoundBody")}</p>
        <Link className="button secondary" href={paths.projects}>
          {t("brief.back")}
        </Link>
      </div>
    );
  }

  const canManage = canChangeProject(role, project);

  function ask(what: "end" | "delete" | null) {
    setProblem(null);
    setConfirming(what);
  }

  async function confirm(what: "end" | "delete") {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    let result: ActionResult<unknown>;
    try {
      result = await (what === "end" ? endProject : deleteProject)(projectId);
    } catch {
      result = {
        ok: false,
        status: null,
        message: t("err.offline"),
      };
    }
    setBusy(false);
    if (!result.ok) {
      if (what === "delete" && result.status === 409) {
        // Someone was invited at some point, so ending is the way out.
        setConfirming("end");
        setProblem(t("brief.cantDelete"));
        return;
      }
      setProblem(result.message);
      return;
    }
    setConfirming(null);
    if (what === "delete") {
      setDeleted(true);
      router.push(paths.projects);
      return;
    }
    // The buttons that had focus are gone; land on the title, whose status
    // now reads Completed.
    titleRef.current?.focus();
  }

  return (
    <section className="card project-hero">
      <div className="project-hero-head">
        <div className="project-icon">
          <Icon name="briefcase" />
        </div>
        <div>
          <div className="profile-name-line">
            <h1 ref={titleRef} tabIndex={-1}>
              {project.name}
            </h1>
            <span className={`status ${project.status.toLowerCase()}`}>
              {t(`status.${project.status}`)}
            </span>
          </div>
          <p>
            {project.client} · {project.role}
          </p>
          <div className="employee-meta">
            {project.endedAt && (
              <span>
                <Icon name="calendar" size={14} />
                {t("common.ended", {
                  date: formatDate(project.endedAt, locale),
                })}
              </span>
            )}
            <span>
              <Icon name="users" size={14} />
              {t(
                project.teamSize === 1
                  ? "common.people.one"
                  : "common.people.other",
                { count: project.teamSize },
              )}
            </span>
            <span>
              <Icon name="target" size={14} />
              {t("priority.label", {
                priority: t(`priority.${project.priority}`),
              })}
            </span>
          </div>
        </div>
        <div className="project-hero-actions">
          <Link
            className="button secondary"
            href={paths.projectDocuments(project.id)}
          >
            <Icon name="file" size={16} />
            {t("docs.open")}
            {documentCount > 0 && (
              <span className="document-count">{documentCount}</span>
            )}
          </Link>
          {canManage && (
            <>
              <Link
                className="button secondary"
                href={paths.matching}
                onClick={() => selectProject(project.id)}
              >
                {t("brief.compare")}
              </Link>
              <Link
                className="button secondary"
                href={paths.editProject(project.id)}
              >
                {t("brief.edit")}
              </Link>
              <button
                className="button danger"
                onClick={() => ask("delete")}
                disabled={confirming !== null}
              >
                {t("brief.delete")}
              </button>
              <button
                className="button danger"
                onClick={() => ask("end")}
                disabled={confirming !== null}
              >
                {t("brief.end")}
              </button>
            </>
          )}
        </div>
      </div>
      {canManage && confirming && (
        <div
          className="end-confirm"
          role="alertdialog"
          aria-labelledby="confirm-title"
          aria-describedby="confirm-body"
        >
          <div>
            <strong id="confirm-title">
              {t(confirming === "end" ? "brief.endAsk" : "brief.deleteAsk", {
                name: project.name,
              })}
            </strong>
            <p id="confirm-body">
              {confirming === "end"
                ? t("brief.endBody")
                : t("brief.deleteBody")}
            </p>
            {problem && (
              <p className="field-error" role="alert">
                {problem}
              </p>
            )}
          </div>
          <div className="end-confirm-actions">
            <button
              // Focus moves here each time a different question is asked.
              key={confirming}
              className="button secondary"
              onClick={() => ask(null)}
              disabled={busy}
              autoFocus
            >
              {confirming === "end"
                ? t("brief.keepRunning")
                : t("brief.keepProject")}
            </button>
            <button
              className="button danger-solid"
              onClick={() => confirm(confirming)}
              disabled={busy}
              aria-busy={busy}
            >
              {confirming === "end"
                ? busy
                  ? t("brief.ending")
                  : t("brief.end")
                : busy
                  ? t("brief.deleting")
                  : t("brief.deleteProject")}
            </button>
          </div>
        </div>
      )}
      {project.description && (
        <div className="project-description">
          <p>{project.description}</p>
        </div>
      )}
    </section>
  );
}
