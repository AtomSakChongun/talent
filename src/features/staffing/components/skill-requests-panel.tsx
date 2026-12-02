"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Pagination } from "@/components/ui/pagination";
import { paths } from "@/config/paths";
import { usePagination } from "@/hooks/use-pagination";
import { useAssignments } from "@/stores/assignments-store";
import { useEmployees } from "@/stores/employees-store";
import { useRole } from "@/stores/role-store";
import { useSkillRequests } from "@/stores/skill-requests-store";
import { formatDate } from "@/utils/format-date";
import { useLocale } from "@/stores/locale-store";

// Raises employees asked for and are waiting on: a lead sees their team's,
// a manager sees everyone's. Hidden when nothing is waiting.
export function SkillRequestsPanel({ leadId }: { leadId: number }) {
  const { t, locale } = useLocale();
  const { role } = useRole();
  const { employeeById } = useEmployees();
  const { currentEmployeeId } = useAssignments();
  const { pendingForReviewer, approve, decline } = useSkillRequests();
  // The request being answered, so its buttons can't be pressed twice.
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const requests = pendingForReviewer(
    role === "Lead" ? leadId : currentEmployeeId,
    role,
  ).sort((a, b) => a.requestedAt.localeCompare(b.requestedAt));
  const pager = usePagination(requests);

  async function answer(id: number, approveIt: boolean) {
    setBusyId(id);
    setError(null);
    const result = approveIt ? await approve(id) : await decline(id);
    setBusyId(null);
    if (!result.ok) setError(result.message);
  }

  if (!requests.length) return null;

  return (
    <section
      className="card skill-requests"
      aria-labelledby="skill-requests-heading"
    >
      <header className="skill-requests-head">
        <h2 id="skill-requests-heading">{t("requestsPanel.title")}</h2>
        <p>{t("requestsPanel.lede", { count: requests.length })}</p>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
      </header>
      <ul>
        {pager.pageItems.map((request) => {
          const person = employeeById(request.employeeId);
          return (
            <li key={request.id} className="skill-request-row">
              {person ? (
                <Link
                  className="team-person"
                  href={paths.employeeSkills(person.id)}
                >
                  <Avatar employee={person} small />
                  <span>
                    <strong>{person.name}</strong>
                    <small>
                      {t("requestsPanel.asked", {
                        date: formatDate(request.requestedAt, locale),
                      })}
                    </small>
                  </span>
                </Link>
              ) : (
                <span className="team-none">{t("requestsPanel.unknown")}</span>
              )}
              <div className="skill-request-change">
                <strong>{request.skill}</strong>
                <span>
                  {request.from} → <b>{request.to}</b>
                </span>
              </div>
              <div className="skill-request-actions">
                <button
                  type="button"
                  className="button secondary"
                  aria-label={t("requestsPanel.declineLabel", {
                    skill: request.skill,
                    name: person?.name ?? t("requestsPanel.thisPerson"),
                  })}
                  disabled={busyId !== null}
                  onClick={() => answer(request.id, false)}
                >
                  {t("common.decline")}
                </button>
                <button
                  type="button"
                  className="button ink"
                  aria-label={t("requestsPanel.approveLabel", {
                    skill: request.skill,
                    level: request.to,
                    name: person?.name ?? t("requestsPanel.thisPerson"),
                  })}
                  disabled={busyId !== null}
                  aria-busy={busyId === request.id}
                  onClick={() => answer(request.id, true)}
                >
                  {t("common.approve")}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {requests.length > pager.pageSize && (
        <Pagination
          {...pager}
          noun={t("requestsPanel.noun")}
          onPageChange={pager.setPage}
          onPageSizeChange={pager.setPageSize}
        />
      )}
    </section>
  );
}
