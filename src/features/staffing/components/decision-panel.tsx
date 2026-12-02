"use client";

import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { SoonButton } from "@/components/ui/soon-button";
import type { Employee, Project } from "@/types/models";
import { useLocale } from "@/stores/locale-store";

export function DecisionPanel({
  project,
  accepted,
  pending,
  confirmed,
  sending,
  onFinalize,
}: {
  project: Project;
  accepted: Employee[];
  pending: Employee[];
  confirmed: Employee[];
  /** A request is on its way. */
  sending: boolean;
  onFinalize: () => void;
}) {
  const { t } = useLocale();
  const filled = accepted.length + pending.length + confirmed.length;
  const openSeats = Math.max(0, project.teamSize - filled);
  const sent = accepted.length + pending.length > 0;

  return (
    <aside className="card decision-panel">
      <span className="status matching">{t("decision.summary")}</span>
      <h2>{project.name}</h2>
      <p>{project.client}</p>
      <div className="decision-meta">
        <div>
          <span>{t("decision.needed")}</span>
          <strong>
            {t(
              project.teamSize === 1
                ? "common.people.one"
                : "common.people.other",
              { count: project.teamSize },
            )}
          </strong>
        </div>
        <div>
          <span>{t("decision.accepted")}</span>
          <strong className="green-text">
            {t("decision.of", {
              count: accepted.length,
              total: project.teamSize,
            })}
          </strong>
        </div>
        {pending.length > 0 && (
          <div>
            <span>{t("sent.Pending")}</span>
            <strong>{pending.length}</strong>
          </div>
        )}
        <div>
          <span>{t("decision.ready")}</span>
          <strong>{confirmed.length}</strong>
        </div>
      </div>
      <div
        className="team-stack"
        aria-label={t("decision.seats", {
          count: filled,
          total: project.teamSize,
        })}
      >
        {accepted.map((employee) => (
          <Avatar employee={employee} small key={employee.id} />
        ))}
        {[...pending, ...confirmed].map((employee) => (
          <span className="seat-pending" key={employee.id}>
            <Avatar employee={employee} small />
          </span>
        ))}
        {Array.from({ length: openSeats }).map((_, index) => (
          <div className="avatar avatar-small empty-avatar" key={index}>
            +
          </div>
        ))}
      </div>
      <div className="decision-note">
        <Icon name="bell" />
        <p>
          <strong>{t("decision.next")}</strong>
          <span>{sent ? t("decision.nextSent") : t("decision.nextDraft")}</span>
        </p>
      </div>
      <button
        className="button primary full"
        disabled={!confirmed.length || sending}
        aria-busy={sending}
        onClick={onFinalize}
      >
        {sending
          ? t("common.sending")
          : !confirmed.length
            ? t("decision.finalizeNone")
            : t(
                confirmed.length === 1
                  ? "decision.finalize.one"
                  : "decision.finalize.other",
                { count: confirmed.length },
              )}
      </button>
      <SoonButton className="button text-only full">
        {t("decision.later")}
      </SoonButton>
    </aside>
  );
}
