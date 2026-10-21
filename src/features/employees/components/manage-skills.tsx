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
import type { Employee, EmployeeSkill } from "@/types/models";
import type { ManagedSkill } from "../types";
import { AddSkillForm } from "./add-skill-form";
import { EmployeeNotFound } from "./employee-not-found";
import { ManagedSkillCard } from "./managed-skill-card";
import { SkillRecommendations } from "./skill-recommendations";

export function ManageSkills({ employeeId }: { employeeId: number }) {
  const { employeeById, notice, clearNotice } = useEmployees();
  const employee = employeeById(employeeId);
  if (!employee) return <EmployeeNotFound />;
  return (
    <>
      {/* Keyed so the draft resets when the person changes. */}
      <SkillsEditor key={employee.id} employee={employee} />
      <Toast
        message={notice?.employeeId === employee.id ? notice.text : null}
        onDismiss={clearNotice}
      />
    </>
  );
}

function SkillsEditor({ employee }: { employee: Employee }) {
  const { role } = useRole();
  const { skillsOf, saveSkills } = useSkills();
  // Edits are a draft until saved; the store is what every other screen reads.
  const [skills, setSkills] = useState<ManagedSkill[]>(() =>
    skillsOf(employee.id).map((skill, index) => ({ ...skill, id: index + 1 })),
  );
  const canVerify = role !== "Employee";
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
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

  function addSkill(name: string, category: string) {
    if (skills.some((skill) => skill.name.toLowerCase() === name.toLowerCase()))
      return;
    change((current) => [
      ...current,
      {
        id: Date.now(),
        name,
        category,
        level: "Beginner",
        verified: false,
        goal: true,
      },
    ]);
    setShowAdd(false);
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
      (categoryFilter === "All categories" ||
        skill.category === categoryFilter) &&
      `${skill.name} ${skill.category}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const categoryCount = new Set(skills.map((skill) => skill.category)).size;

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
        description={`Update ${employee.name}'s expertise, proficiency levels, and development priorities.`}
        action={
          <div className="save-area">
            <span className="save-state" role="status">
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
          <span className="metric-symbol green">
            <Icon name="target" />
          </span>
          <div>
            <small>Total skills</small>
            <strong>{skills.length}</strong>
            <p>Across {categoryCount} categories</p>
          </div>
        </div>
        <div className="card skills-overview-card">
          <span className="metric-symbol blue">
            <Icon name="check" />
          </span>
          <div>
            <small>Verified skills</small>
            <strong>{skills.filter((skill) => skill.verified).length}</strong>
            <p>Confirmed by a team lead</p>
          </div>
        </div>
        <div className="card skills-overview-card">
          <span className="metric-symbol violet">
            <Icon name="trend" />
          </span>
          <div>
            <small>Development goals</small>
            <strong>{skills.filter((skill) => skill.goal).length}</strong>
            <p>Skills currently in progress</p>
          </div>
        </div>
      </div>

      <div className="manage-skills-layout">
        <section>
          <div className="toolbar card skills-toolbar">
            <label className="search-box">
              <Icon name="search" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search skills or categories..."
              />
            </label>
            <Select
              label="Skill category"
              value={categoryFilter}
              onChange={setCategoryFilter}
              options={["All categories", "Engineering", "Design", "Cloud"].map(
                (item) => ({ value: item, label: item }),
              )}
            />
            <button
              className="button secondary"
              onClick={() => setShowAdd(true)}
            >
              <Icon name="plus" />
              Add skill
            </button>
          </div>

          {showAdd && (
            <AddSkillForm onAdd={addSkill} onClose={() => setShowAdd(false)} />
          )}

          {skills.length === 0 && !showAdd && (
            <p className="section-empty">
              No skills yet. Use <strong>Add skill</strong>, or pick from the
              skills open projects need. Smart Matching ranks people by these.
            </p>
          )}
          <div className="skill-management-list">
            {visibleSkills.map((skill) => (
              <ManagedSkillCard
                key={skill.id}
                skill={skill}
                canVerify={canVerify}
                onUpdate={(updates) => updateSkill(skill.id, updates)}
                onRemove={() => removeSkill(skill.id)}
              />
            ))}
          </div>
        </section>

        <SkillRecommendations
          skillNames={skills.map((skill) => skill.name)}
          onAdd={addSkill}
        />
      </div>
    </>
  );
}
