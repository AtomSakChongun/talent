"use client";

import { useState } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { Toast } from "@/components/ui/toast";
import { paths } from "@/config/paths";
import { useEmployees } from "@/stores/employees-store";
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
import { AddSkillForm } from "./add-skill-form";
import { EmployeeNotFound } from "./employee-not-found";
import { DEFAULT_SKILL_CATEGORIES } from "../utils/skill-categories";
import { SkillRecommendations } from "./skill-recommendations";
import { ManagedSkillCard } from "./managed-skill-card";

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
  const { setNotice } = useEmployees();
  // Edits are a draft until saved; the store is what every other screen reads.
  const [skills, setSkills] = useState<ManagedSkill[]>(() =>
    skillsOf(employee.id).map((skill, index) => ({ ...skill, id: index + 1 })),
  );
  const canVerify = role !== "Employee";
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(ALL_CATEGORIES);
  const [showAdd, setShowAdd] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  function change(next: (current: ManagedSkill[]) => ManagedSkill[]) {
    setSkills(next);
    setDirty(true);
    setJustSaved(false);
  }

  function save() {
    saveSkills(
      employee.id,
      skills.map((skill): EmployeeSkill => ({
        name: skill.name,
        category: skill.category,
        level: skill.level,
        verified: skill.verified,
        goal: skill.goal,
      })),
    );
    setDirty(false);
    setJustSaved(true);
  }

  // Saved to the backend right away (POST /skillmatrix), so the new skill
  // also goes straight into the store; other unsaved edits stay a draft.
  async function addSkill(name: string, category: string) {
    if (skills.some((skill) => skill.name.toLowerCase() === name.toLowerCase()))
      return `${name} is already on this profile.`;
    const result = await addSkillAction(employee.id, name, category);
    if (!result.ok) return result.message;
    const added: EmployeeSkill = {
      name,
      category,
      level: levels[0],
      verified: false,
      goal: false,
    };
    saveSkills(employee.id, [...skillsOf(employee.id), added]);
    setSkills((current) => [...current, { ...added, id: Date.now() }]);
    setJustSaved(false);
    setShowAdd(false);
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
    if (failed) setNotice({ employeeId: employee.id, text: failed });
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
              {dirty ? "Unsaved changes" : justSaved ? "All changes saved" : ""}
            </span>
            <button className="button primary" onClick={save} disabled={!dirty}>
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
              onClick={() => setShowAdd(true)}
              disabled={showAdd}
            >
              <Icon name="plus" />
              Add skill
            </button>
          </div>

          {showAdd && (
            <AddSkillForm
              categories={categories}
              onAdd={addSkill}
              onClose={() => setShowAdd(false)}
            />
          )}

          {skills.length === 0 ? (
            <div className="card skills-panel-empty">
              <p>
                No skills yet. Use <strong>Add skill</strong>, or add one of
                the skills open projects need.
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
