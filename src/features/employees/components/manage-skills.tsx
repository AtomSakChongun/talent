"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { Toast } from "@/components/ui/toast";
import { paths } from "@/config/paths";
import { useAssignments } from "@/stores/assignments-store";
import { useEmployees } from "@/stores/employees-store";
import { useSkillRequests } from "@/stores/skill-requests-store";
import { useRole } from "@/stores/role-store";
import { useSkills } from "@/stores/skills-store";
import {
  SKILL_LEVELS,
  type Employee,
  type EmployeeSkill,
  type SkillLevel,
} from "@/types/models";
import type { ManagedSkill, ProficiencyOption } from "../types";
import { addSkillAction } from "../actions/add-skill";
import {
  saveSkillChangesAction,
  type SkillChange,
} from "../actions/save-skills";
import { AddSkillForm } from "./add-skill-form";
import { EmployeeNotFound } from "./employee-not-found";
import { DEFAULT_SKILL_CATEGORIES } from "../utils/skill-categories";
import { SkillRecommendations } from "./skill-recommendations";
import { ManagedSkillCard } from "./managed-skill-card";
import { RequestLevelsPanel } from "./request-levels-panel";
import { ReviewRequestsPanel } from "./review-requests-panel";

const ALL_CATEGORIES = "All categories";

export function ManageSkills({
  employeeId,
  categories,
  proficiencies,
}: {
  employeeId: number;
  /** From /dropdowns/skillcategories; null falls back to the built-in list. */
  categories: string[] | null;
  /** From /dropdowns/proficiencies; null falls back to the built-in levels. */
  proficiencies: ProficiencyOption[] | null;
}) {
  const { employeeById, notice, clearNotice } = useEmployees();
  const employee = employeeById(employeeId);
  if (!employee) return <EmployeeNotFound />;
  return (
    <>
      {/* Keyed so the draft resets when the person changes. */}
      <SkillsEditor
        key={employee.id}
        employee={employee}
        categories={categories?.length ? categories : DEFAULT_SKILL_CATEGORIES}
        levels={
          proficiencies?.length
            ? proficiencies.map(({ value }) => value)
            : SKILL_LEVELS
        }
      />
      <Toast
        message={notice?.employeeId === employee.id ? notice.text : null}
        tone={notice?.tone}
        onDismiss={clearNotice}
      />
    </>
  );
}

function SkillsEditor({
  employee,
  categories,
  levels,
}: {
  employee: Employee;
  categories: string[];
  /** Proficiency choices, lowest first. */
  levels: SkillLevel[];
}) {
  const { role } = useRole();
  const { skillsOf, saveSkills } = useSkills();
  const { setNotice, employeeById } = useEmployees();
  const { currentEmployeeId } = useAssignments();
  const skillRequests = useSkillRequests();
  // Matches the backend's rules for PUT /skillmatrix and /skill-requests:
  // anyone may lower their own level, but raising or verifying your own
  // skill takes someone above you. A lead's own skills go to a manager, and
  // a lead answers only for their own team.
  const isOwn = currentEmployeeId === employee.id;
  const leadsThisPerson =
    role === "Lead" && !isOwn && employee.teamLeadId === currentEmployeeId;
  const needsApproval = role === "Employee" || (role === "Lead" && isOwn);
  const canReview = (role === "Manager" && !isOwn) || leadsThisPerson;
  // A lead is on their own team, so their requests go to a manager.
  const lead =
    employee.teamLeadId !== null && employee.teamLeadId !== employee.id
      ? employeeById(employee.teamLeadId)
      : undefined;
  const savedLevelOf = (name: string) =>
    skillsOf(employee.id).find((skill) => skill.name === name)?.level;
  // Edits are a draft until saved; the store is what every other screen reads.
  const toDraft = (list: EmployeeSkill[]): ManagedSkill[] =>
    list.map((skill, index) => ({ ...skill, id: index + 1 }));
  const stored = skillsOf(employee.id);
  const [skills, setSkills] = useState<ManagedSkill[]>(() => toDraft(stored));
  const canVerify = role === "Manager" || leadsThisPerson;
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(ALL_CATEGORIES);
  // One panel above the list at a time: adding a skill or asking for raises.
  const [panel, setPanel] = useState<"add" | "request" | null>(null);
  const [dirty, setDirty] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  // Opening the page fetches the latest levels and requests, since a lead
  // may have answered a request since the app loaded.
  const router = useRouter();
  useEffect(() => {
    router.refresh();
  }, [router]);

  // When the stored skills change (a refresh, an approval), show them —
  // unless there are unsaved edits, which win until saved or discarded.
  const [draftSource, setDraftSource] = useState(stored);
  if (stored !== draftSource) {
    setDraftSource(stored);
    if (!dirty) setSkills(toDraft(stored));
  }

  function change(next: (current: ManagedSkill[]) => ManagedSkill[]) {
    setSkills(next);
    setDirty(true);
    setJustSaved(false);
  }

  const pending = skillRequests.requests.filter(
    (request) =>
      request.employeeId === employee.id && request.status === "Pending",
  );
  const reviewerLabel = lead?.name ?? "a manager";

  // Diff the draft against what's saved and send only what changed.
  // Skills not on the server yet (no matrixId) have nothing to update.
  function changesToSave(): SkillChange[] {
    const changes: SkillChange[] = [];
    for (const saved of stored) {
      if (saved.matrixId === undefined) continue;
      const draft = skills.find((skill) => skill.matrixId === saved.matrixId);
      if (!draft) {
        changes.push({
          kind: "remove",
          matrixId: saved.matrixId,
          name: saved.name,
        });
        continue;
      }
      const level = draft.level !== saved.level ? draft.level : undefined;
      const verified =
        draft.verified !== saved.verified ? draft.verified : undefined;
      if (level !== undefined || verified !== undefined) {
        changes.push({
          kind: "update",
          matrixId: saved.matrixId,
          name: saved.name,
          level,
          verified,
        });
      }
    }
    return changes;
  }

  async function save() {
    setSaving(true);
    const result = await saveSkillChangesAction(changesToSave());
    setSaving(false);
    if (result.ok) {
      // Levels here can only go down for employees (raises are requests),
      // so the backend took the draft as it is.
      saveSkills(
        employee.id,
        skills.map((skill): EmployeeSkill => ({
          matrixId: skill.matrixId,
          name: skill.name,
          category: skill.category,
          level: skill.level,
          verified: skill.verified,
          goal: skill.goal,
        })),
      );
      setDirty(false);
      setJustSaved(true);
      // Removing a skill also drops its level requests on the server.
      router.refresh();
      return;
    }
    setNotice({
      employeeId: employee.id,
      text: result.message,
      tone: "error",
    });
    if (result.partial) {
      // Some changes did save: drop the draft and show what the server has.
      setDirty(false);
      router.refresh();
    }
  }

  // Each ticked skill is its own request; one refusal doesn't stop the rest.
  async function sendRequests(items: { skill: string; to: SkillLevel }[]) {
    const results = await Promise.all(
      items.map((item) =>
        skillRequests.requestRaise(employee.id, item.skill, item.to),
      ),
    );
    const failed = results.flatMap((result, index) =>
      result.ok ? [] : [`${items[index].skill}: ${result.message}`],
    );
    const sent = items.length - failed.length;
    if (sent) {
      setNotice({
        employeeId: employee.id,
        text: `${sent === 1 ? "Your request was" : `${sent} requests were`} sent to ${reviewerLabel}.`,
      });
    }
    return failed.length ? failed.join(" ") : null;
  }

  async function answerRequests(ids: number[], approve: boolean) {
    const failed: string[] = [];
    for (const id of ids) {
      const message = await review(id, approve);
      if (message) failed.push(message);
    }
    return failed.length ? failed.join(" ") : null;
  }

  // A lead or manager answering a request on this page also updates the
  // draft, so the card shows the new level without unsaved changes.
  async function review(requestId: number, approve: boolean) {
    const request = skillRequests.requests.find(
      (item) => item.id === requestId,
    );
    if (!request) return null;
    const result = approve
      ? await skillRequests.approve(requestId)
      : await skillRequests.decline(requestId);
    if (!result.ok) return `${request.skill}: ${result.message}`;
    if (approve) {
      setSkills((current) =>
        current.map((skill) =>
          skill.name === request.skill
            ? { ...skill, level: request.to }
            : skill,
        ),
      );
    }
    return null;
  }

  async function cancelRequest(requestId: number) {
    const result = await skillRequests.cancel(requestId);
    if (!result.ok)
      setNotice({
        employeeId: employee.id,
        text: result.message,
        tone: "error",
      });
  }

  // Saved to the backend right away (POST /skillmatrix), so the new skill
  // also goes straight into the store; other unsaved edits stay a draft.
  async function addSkill(name: string, category: string) {
    if (skills.some((skill) => skill.name.toLowerCase() === name.toLowerCase()))
      return `${name} is already on this profile.`;
    const result = await addSkillAction(employee.id, name, category);
    if (!result.ok) return result.message;
    const added: EmployeeSkill = {
      matrixId: result.matrixId,
      name,
      category,
      level: levels[0],
      verified: false,
      goal: false,
    };
    saveSkills(employee.id, [...skillsOf(employee.id), added]);
    setSkills((current) => [...current, { ...added, id: Date.now() }]);
    setJustSaved(false);
    setPanel(null);
    return null;
  }

  function updateSkill(id: number, updates: Partial<ManagedSkill>) {
    change((current) =>
      current.map((skill) =>
        skill.id === id ? { ...skill, ...updates } : skill,
      ),
    );
  }

  function removeSkill(id: number) {
    change((current) => current.filter((skill) => skill.id !== id));
  }

  const visibleSkills = skills.filter(
    (skill) =>
      (categoryFilter === ALL_CATEGORIES ||
        skill.category === categoryFilter) &&
      `${skill.name} ${skill.category}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const categoryCount = new Set(skills.map((skill) => skill.category)).size;
  const verifiedCount = skills.filter((skill) => skill.verified).length;
  const filtering = query.trim() !== "" || categoryFilter !== ALL_CATEGORIES;

  // Skills in demand add straight away; a refusal shows as a toast since
  // there's no form to hold the message.
  async function addRecommended(name: string, category: string) {
    const failed = await addSkill(name, category);
    if (failed)
      setNotice({ employeeId: employee.id, text: failed, tone: "error" });
  }

  return (
    <>
      <BackLink
        href={
          role === "Employee" ? paths.myProfile : paths.employee(employee.id)
        }
        label="Back to profile"
      />
      <PageHeader
        title="Manage skills"
        description={`Update ${employee.name}'s skills and how well they know each one. Smart Matching ranks people by these.`}
        action={
          <div className="save-area">
            <span
              className={`save-state ${dirty ? "unsaved" : ""}`}
              role="status"
            >
              {saving
                ? "Saving…"
                : dirty
                  ? "Unsaved changes"
                  : justSaved
                    ? "All changes saved"
                    : ""}
            </span>
            <button
              className="button primary"
              onClick={save}
              disabled={!dirty || saving}
            >
              <Icon name="check" />
              Save changes
            </button>
          </div>
        }
      />

      <div className="skills-overview-grid">
        <div className="card skills-overview-card">
          <div>
            <small>Total skills</small>
            <strong>{skills.length}</strong>
            <p>
              Across {categoryCount}{" "}
              {categoryCount === 1 ? "category" : "categories"}
            </p>
          </div>
        </div>
        <div className="card skills-overview-card">
          <div>
            <small>Verified skills</small>
            <strong>{verifiedCount}</strong>
            <p>Confirmed by a team lead</p>
          </div>
        </div>
      </div>

      <div className="manage-skills-layout">
        <section className="skills-cards" aria-label="Skills">
          <div className="toolbar card skills-toolbar">
            <label className="search-box">
              <Icon name="search" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search skills or categories..."
                aria-label="Search skills"
              />
            </label>
            <Select
              label="Skill category"
              value={categoryFilter}
              onChange={setCategoryFilter}
              options={[
                ALL_CATEGORIES,
                // Keep categories already on the profile filterable even if
                // the backend no longer lists them.
                ...new Set([
                  ...categories,
                  ...skills.map((skill) => skill.category).filter(Boolean),
                ]),
              ].map((item) => ({ value: item, label: item }))}
            />
            <button
              type="button"
              className="button secondary"
              onClick={() => setPanel("add")}
              aria-pressed={panel === "add"}
            >
              <Icon name="plus" />
              Add skill
            </button>
            {needsApproval && (
              <button
                type="button"
                className="button secondary"
                onClick={() => setPanel("request")}
                aria-pressed={panel === "request"}
              >
                <Icon name="trend" />
                Request a higher level
                {pending.length > 0 && (
                  <span
                    className="button-count"
                    aria-label={`${pending.length} waiting`}
                  >
                    {pending.length}
                  </span>
                )}
              </button>
            )}
          </div>

          {canReview && pending.length > 0 && (
            <ReviewRequestsPanel
              personName={employee.firstName}
              requests={pending}
              onAnswer={answerRequests}
            />
          )}

          {panel === "add" && (
            <AddSkillForm
              categories={categories}
              onAdd={addSkill}
              onClose={() => setPanel(null)}
            />
          )}
          {panel === "request" && needsApproval && (
            <RequestLevelsPanel
              skills={skillsOf(employee.id)}
              levels={levels}
              pending={pending}
              reviewerLabel={reviewerLabel}
              onSend={sendRequests}
              onCancel={cancelRequest}
              onClose={() => setPanel(null)}
            />
          )}

          {/* Asking for raises is its own task: the list steps aside. */}
          {panel === "request" ? null : skills.length === 0 ? (
            <div className="card skills-panel-empty">
              <p>
                No skills yet. Use <strong>Add skill</strong>, or add one of the
                skills open projects need.
              </p>
            </div>
          ) : visibleSkills.length === 0 ? (
            <div className="card skills-panel-empty">
              <p>No skills match your search.</p>
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  setQuery("");
                  setCategoryFilter(ALL_CATEGORIES);
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <ul className="skill-management-list">
                {visibleSkills.map((skill) => (
                  <ManagedSkillCard
                    key={skill.id}
                    skill={skill}
                    canVerify={canVerify}
                    levels={levels}
                    savedLevel={savedLevelOf(skill.name)}
                    request={skillRequests.pendingFor(employee.id, skill.name)}
                    needsApproval={needsApproval}
                    reviewerLabel={reviewerLabel}
                    onUpdate={(updates) => updateSkill(skill.id, updates)}
                    onRemove={() => removeSkill(skill.id)}
                  />
                ))}
              </ul>
              {filtering && (
                <p className="skills-panel-count" role="status">
                  Showing {visibleSkills.length} of {skills.length}
                </p>
              )}
            </>
          )}
        </section>

        <SkillRecommendations
          skillNames={skills.map((skill) => skill.name)}
          onAdd={addRecommended}
        />
      </div>
    </>
  );
}
