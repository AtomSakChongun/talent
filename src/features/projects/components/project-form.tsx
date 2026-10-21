"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";
import type { Project, ProjectPriority } from "@/types/models";

const ROLE_CHOICES = [
  "Frontend Engineer",
  "Backend Engineer",
  "Full Stack Engineer",
  "Product Designer",
  "Mobile Engineer",
];

export function ProjectForm({
  onSubmit,
}: {
  onSubmit: (project: Project) => void;
}) {
  const [skills, setSkills] = useState(["React", "TypeScript"]);
  const [skillInput, setSkillInput] = useState("");
  const [skillsError, setSkillsError] = useState(false);
  const [form, setForm] = useState({
    name: "",
    client: "",
    description: "",
    role: "Frontend Engineer",
    teamSize: "4",
    priority: "High" as ProjectPriority,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (skills.length === 0) {
      setSkillsError(true);
      document.getElementById("project-skill-input")?.focus();
      return;
    }
    if (!form.name) return;
    onSubmit({
      id: Date.now(),
      name: form.name,
      client: form.client || "Internal",
      description: form.description,
      skills,
      teamSize: Number(form.teamSize),
      role: form.role,
      status: "Matching",
      priority: form.priority,
    });
  }

  function addSkill() {
    const next = skillInput.trim();
    if (next && !skills.includes(next)) {
      setSkills([...skills, next]);
      setSkillsError(false);
    }
    setSkillInput("");
  }

  function changeTeamSize(delta: number) {
    setForm({
      ...form,
      teamSize: String(Math.max(1, Number(form.teamSize) + delta)),
    });
  }

  return (
    <form className="project-form-layout" onSubmit={submit}>
      <div className="form-main">
        <section className="card form-section">
          <div className="form-step">
            <span>1</span>
            <div>
              <h2>Project details</h2>
              <p>Give your team context about the work.</p>
            </div>
          </div>
          <div className="field-grid">
            <label className="field wide">
              <span>Project name</span>
              <input
                required
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="e.g. Acme Customer Portal"
              />
            </label>
            <label className="field">
              <span>Client or department</span>
              <input
                value={form.client}
                onChange={(event) =>
                  setForm({ ...form, client: event.target.value })
                }
                placeholder="e.g. Acme Inc."
              />
            </label>
            <div className="field">
              <span id="project-role-label">Primary role</span>
              <Select
                labelledBy="project-role-label"
                value={form.role}
                onChange={(role) => setForm({ ...form, role })}
                options={ROLE_CHOICES.map((role) => ({
                  value: role,
                  label: role,
                }))}
              />
            </div>
            <label className="field wide">
              <span>Project summary</span>
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                placeholder="What will the team build, and what outcomes matter?"
                rows={3}
              />
            </label>
          </div>
        </section>

        <section className="card form-section">
          <div className="form-step">
            <span>2</span>
            <div>
              <h2>Skills & team</h2>
              <p>Add the must-have expertise for this project.</p>
            </div>
          </div>
          <div className="field">
            <label htmlFor="project-skill-input">Required skills</label>
            <div className={`skill-input-wrap ${skillsError ? "invalid" : ""}`}>
              <div className="tags">
                {skills.map((skill) => (
                  <span className="tag removable" key={skill}>
                    {skill}
                    <button
                      type="button"
                      aria-label={`Remove ${skill}`}
                      onClick={() =>
                        setSkills((current) =>
                          current.filter((item) => item !== skill),
                        )
                      }
                    >
                      <Icon name="close" size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <input
                id="project-skill-input"
                aria-invalid={skillsError}
                aria-describedby={
                  skillsError ? "project-skill-error" : undefined
                }
                value={skillInput}
                onChange={(event) => setSkillInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Type a skill and press Enter"
              />
            </div>
            {skillsError && (
              <p className="field-error" id="project-skill-error" role="alert">
                Add at least one required skill so we can match people to this
                project.
              </p>
            )}
          </div>
          <div className="field-grid compact">
            <div className="field">
              <label htmlFor="project-team-size">Team size</label>
              <div className="number-input">
                <button
                  type="button"
                  onClick={() => changeTeamSize(-1)}
                  aria-label="Decrease team size"
                >
                  −
                </button>
                <input
                  id="project-team-size"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={form.teamSize}
                  onChange={(event) =>
                    setForm({ ...form, teamSize: event.target.value })
                  }
                />
                <button
                  type="button"
                  onClick={() => changeTeamSize(1)}
                  aria-label="Increase team size"
                >
                  +
                </button>
              </div>
            </div>
            <div className="field">
              <span id="project-priority-label">Priority</span>
              <Select
                labelledBy="project-priority-label"
                value={form.priority}
                onChange={(priority) => setForm({ ...form, priority })}
                options={[
                  { value: "High", label: "High priority" },
                  { value: "Medium", label: "Medium priority" },
                  { value: "Low", label: "Low priority" },
                ]}
              />
            </div>
          </div>
        </section>
      </div>

      <aside className="form-side">
        <div className="card summary-card">
          <div className="summary-icon">
            <Icon name="sparkles" size={23} />
          </div>
          <h2>Ready to find your team?</h2>
          <p>
            We’ll score every employee against your requirements and explain why
            they’re a strong match.
          </p>
          <div className="summary-list">
            {[
              "Skill compatibility",
              "Relevant experience",
              "Current projects",
              "Primary role",
            ].map((item) => (
              <span key={item}>
                <Icon name="check" />
                {item}
              </span>
            ))}
          </div>
          <button className="button primary full" type="submit">
            Save & find matches <Icon name="arrow" />
          </button>
          <small>
            No end date needed: the project runs until a team lead ends it.
          </small>
        </div>
      </aside>
    </form>
  );
}
