"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { paths } from "@/config/paths";
import { useAssignments } from "@/stores/assignments-store";
import { useProjects } from "@/stores/projects-store";
import { useRole } from "@/stores/role-store";
import { formatDate } from "@/utils/format-date";

export function ProjectBrief({ projectId }: { projectId: number }) {
  const { projects, selectProject } = useProjects();
  const { endProject } = useAssignments();
  const { role } = useRole();
  const [confirmingEnd, setConfirmingEnd] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const project = projects.find((item) => item.id === projectId);

  if (!project) {
    return (
      <div className="card empty-state">
        <div className="empty-icon">
          <Icon name="briefcase" />
        </div>
        <h2>Project not found</h2>
        <p>
          It may have been created in another session. Projects are kept in
          memory until a backend is connected.
        </p>
        <Link className="button secondary" href={paths.projects}>
          Back to projects
        </Link>
      </div>
    );
  }

  const canManage = role !== "Employee" && project.status !== "Completed";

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
            <button
              className="button danger"
              onClick={() => setConfirmingEnd(true)}
              disabled={confirmingEnd}
            >
              End project
            </button>
          </div>
        )}
      </div>
      {canManage && confirmingEnd && (
        <div
          className="end-confirm"
          role="alertdialog"
          aria-labelledby="end-title"
          aria-describedby="end-body"
        >
          <div>
            <strong id="end-title">End {project.name}?</strong>
            <p id="end-body">
              Everyone on the team keeps it in their project history, and
              invitations nobody has answered are withdrawn. This can’t be
              undone.
            </p>
          </div>
          <div className="end-confirm-actions">
            <button
              className="button secondary"
              onClick={() => setConfirmingEnd(false)}
              autoFocus
            >
              Keep running
            </button>
            <button
              className="button danger-solid"
              onClick={() => {
                endProject(project.id);
                setConfirmingEnd(false);
                // The buttons that had focus are gone; land on the title,
                // whose status now reads Completed.
                titleRef.current?.focus();
              }}
            >
              End project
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
