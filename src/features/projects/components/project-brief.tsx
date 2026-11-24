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

export function ProjectBrief({
  projectId,
  loaded,
}: {
  projectId: number;
  /** The server's copy, for a project the list doesn't have yet. */
  loaded?: Project;
}) {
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
        <h2>Project not found</h2>
        <p>It may have been deleted, or the link is wrong.</p>
        <Link className="button secondary" href={paths.projects}>
          Back to projects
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
        message: "Can’t reach the server. Try again shortly.",
      };
    }
    setBusy(false);
    if (!result.ok) {
      if (what === "delete" && result.status === 409) {
        // Someone was invited at some point, so ending is the way out.
        setConfirming("end");
        setProblem(
          "People have been invited to this project, so it can’t be deleted. You can end it instead.",
        );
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
              {project.status}
            </span>
          </div>
          <p>
            {project.client} · {project.role}
          </p>
          <div className="employee-meta">
            {project.endedAt && (
              <span>
                <Icon name="calendar" size={14} />
                Ended {formatDate(project.endedAt)}
              </span>
            )}
            <span>
              <Icon name="users" size={14} />
              {project.teamSize} people
            </span>
            <span>
              <Icon name="target" size={14} />
              {project.priority} priority
            </span>
          </div>
        </div>
        {canManage && (
          <div className="project-hero-actions">
            <Link
              className="button secondary"
              href={paths.matching}
              onClick={() => selectProject(project.id)}
            >
              Compare all candidates
            </Link>
            <Link
              className="button secondary"
              href={paths.editProject(project.id)}
            >
              Edit
            </Link>
            <button
              className="button danger"
              onClick={() => ask("delete")}
              disabled={confirming !== null}
            >
              Delete
            </button>
            <button
              className="button danger"
              onClick={() => ask("end")}
              disabled={confirming !== null}
            >
              End project
            </button>
          </div>
        )}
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
              {confirming === "end" ? "End" : "Delete"} {project.name}?
            </strong>
            <p id="confirm-body">
              {confirming === "end"
                ? "Everyone on the team keeps it in their project history, and invitations nobody has answered are withdrawn. This can’t be undone."
                : "Only a project nobody was ever invited to can be deleted. This can’t be undone."}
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
              {confirming === "end" ? "Keep running" : "Keep project"}
            </button>
            <button
              className="button danger-solid"
              onClick={() => confirm(confirming)}
              disabled={busy}
              aria-busy={busy}
            >
              {confirming === "end"
                ? busy
                  ? "Ending…"
                  : "End project"
                : busy
                  ? "Deleting…"
                  : "Delete project"}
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
