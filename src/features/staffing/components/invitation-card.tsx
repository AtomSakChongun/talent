"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { ProjectChips } from "@/components/ui/project-chips";
import { Tag } from "@/components/ui/tag";
import { paths } from "@/config/paths";
import { formatDate } from "@/utils/format-date";
import type { AssignmentAnswer, Project } from "@/types/models";
import type { Invitation } from "../types";

export function InvitationCard({
  invite,
  currentProjects,
  onRespond,
}: {
  invite: Invitation;
  currentProjects: Project[];
  /** Resolves true once the answer is saved. */
  onRespond: (answer: AssignmentAnswer, reason?: string) => Promise<boolean>;
}) {
  const { project, assignment } = invite;
  const decision =
    assignment.status === "Pending"
      ? undefined
      : (assignment.status.toLowerCase() as "accepted" | "declined");
  const accepted = decision === "accepted";
  const otherProjects = currentProjects.filter(
    (item) => item.id !== project.id,
  );
  // Answers can change until the project ends.
  const canChange = project.status !== "Completed";
  const [saving, setSaving] = useState(false);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const reasonId = useId();

  // The buttons unmount after a response, so move focus to what replaced
  // them instead of dropping it to the page.
  const responseRef = useRef<HTMLElement>(null);
  const responded = useRef(false);
  useEffect(() => {
    if (!responded.current) return;
    responseRef.current
      ?.querySelector<HTMLElement>("[data-autofocus]")
      ?.focus();
  }, [decision, declining]);
  async function respond(answer: AssignmentAnswer, note?: string) {
    if (saving) return;
    setSaving(true);
    responded.current = true;
    const saved = await onRespond(answer, note);
    setSaving(false);
    if (saved) setDeclining(false);
  }

  return (
    <article className={`card invitation-card ${decision ?? ""}`}>
      <div className="invitation-main">
        <div className="invitation-title">
          <div className="project-icon">
            <Icon name="briefcase" />
          </div>
          <div>
            <div>
              <h2>
                <Link href={paths.project(project.id)}>{project.name}</Link>
              </h2>
              {decision ? (
                <span className={`decision-status ${decision}`}>
                  <Icon name={accepted ? "check" : "close"} size={12} />
                  {accepted ? "Accepted" : "Declined"}
                </span>
              ) : (
                <span className="status matching">New invitation</span>
              )}
            </div>
            <p>
              {project.client} · {project.role}
            </p>
          </div>
        </div>
        <div className="invitation-message">
          <Avatar employee={assignment.requestedBy} small />
          <p>
            <strong>Invited by {assignment.requestedBy.name}</strong>
            <span>{assignment.message}</span>
          </p>
        </div>
        <div className="invitation-details">
          <div>
            <span>
              <Icon name="users" size={15} />
              Team
            </span>
            <strong>{project.teamSize} people</strong>
          </div>
        </div>
        <div className="invitation-skills">
          <span>Skills requested</span>
          <div className="tags">
            {project.skills.map((skill) => (
              <Tag key={skill}>{skill}</Tag>
            ))}
          </div>
        </div>
      </div>
      <aside className="invitation-decision" ref={responseRef}>
        <span className="requested-date">
          Requested {formatDate(assignment.requestedAt)}
        </span>
        <div className="workload-impact">
          <span>You’re currently on</span>
          <ProjectChips
            projects={otherProjects}
            empty="No other projects right now"
          />
          <small>
            {otherProjects.length
              ? "Joining adds this project alongside your current work."
              : "You’re free to take this on."}
          </small>
        </div>
        {decision ? (
          <div
            className={`response-confirmation ${decision}`}
            tabIndex={-1}
            data-autofocus
          >
            <Icon name={accepted ? "check" : "close"} />
            <div>
              <strong>
                {accepted
                  ? "You’re joining this project"
                  : "Invitation declined"}
              </strong>
              <span>
                {accepted
                  ? "The team lead has been notified."
                  : assignment.declineReason
                    ? `Your reason: “${assignment.declineReason}”`
                    : "The team lead will find another candidate."}
              </span>
            </div>
            {canChange && (
              <button
                disabled={saving}
                onClick={() => {
                  setReason(assignment.declineReason ?? "");
                  respond("Pending");
                }}
              >
                Change response
              </button>
            )}
          </div>
        ) : declining ? (
          <form
            className="decline-form"
            onSubmit={(event) => {
              event.preventDefault();
              respond("Declined", reason);
            }}
          >
            <label htmlFor={reasonId}>
              Reason for declining <span>(optional)</span>
            </label>
            <textarea
              id={reasonId}
              data-autofocus
              rows={3}
              maxLength={200}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="e.g. Fully booked until the current release ships"
            />
            <button
              className="button secondary full"
              type="submit"
              disabled={saving}
              aria-busy={saving}
            >
              {saving ? "Declining…" : "Decline invitation"}
            </button>
            <button
              className="button text-only full"
              type="button"
              disabled={saving}
              onClick={() => setDeclining(false)}
            >
              Cancel
            </button>
          </form>
        ) : (
          <div className="response-actions">
            <button
              className="button primary full"
              onClick={() => respond("Accepted")}
              disabled={saving}
              aria-busy={saving}
              data-autofocus
            >
              <Icon name="check" />
              {saving ? "Saving…" : "Accept assignment"}
            </button>
            <button
              className="button secondary full"
              disabled={saving}
              onClick={() => {
                responded.current = true;
                setDeclining(true);
              }}
            >
              Decline
            </button>
          </div>
        )}
      </aside>
    </article>
  );
}
