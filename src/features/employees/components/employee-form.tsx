"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Select } from "@/components/ui/select";
import { COMPANY_EMAIL_DOMAIN, isCompanyEmail } from "@/config/auth";
import {
  avatarColorFor,
  initialsOf,
  nextEmployeeId,
  useEmployees,
  type EmployeeInput,
} from "@/stores/employees-store";
import { EMPLOYEE_LEVELS, type Employee } from "@/types/models";
import type { ProfileAccess } from "../utils/profile-access";

const MAX_EXPERIENCE = 50;

type Values = Omit<EmployeeInput, "experience"> & { experience: string };
type FieldName = "name" | "email" | "role" | "experience";
type Errors = Partial<Record<FieldName, string>>;

// Order matters: focus goes to the first field with a problem.
const FIELD_IDS: Record<FieldName, string> = {
  name: "employee-name",
  email: "employee-email",
  role: "employee-role",
  experience: "employee-experience",
};

// Shared by Add employee and Edit profile. People editing their own profile
// see level, team lead and email but can't change them.
export function EmployeeForm({
  employee,
  access,
  submitLabel,
  note,
  cancelHref,
  numbered = false,
  onSubmit,
}: {
  employee?: Employee;
  access: ProfileAccess;
  submitLabel: string;
  note: string;
  cancelHref: string;
  /** Number the sections, for the create flow. */
  numbered?: boolean;
  onSubmit: (input: EmployeeInput) => void;
}) {
  const { employees, employeeById } = useEmployees();
  const leads = employees.filter((person) => person.teamLeadId === person.id);
  const initial: Values = {
    name: employee?.name ?? "",
    email: employee?.email ?? "",
    role: employee?.role ?? "",
    level: employee?.level ?? "Mid-level",
    experience: String(employee?.experience ?? 0),
    teamLeadId: employee?.teamLeadId ?? leads[0]?.id ?? 0,
    goal: employee?.goal ?? "",
  };
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const full = access === "full";
  const dirty = (Object.keys(initial) as (keyof Values)[]).some(
    (key) => String(values[key]).trim() !== String(initial[key]).trim(),
  );
  const roleChoices = [...new Set(employees.map((person) => person.role))];
  const lead = employeeById(values.teamLeadId);
  const color =
    employee?.color ?? avatarColorFor(nextEmployeeId(employees));

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setConfirmDiscard(false);
    if (key in errors) setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function validate(): Errors {
    const next: Errors = {};
    const email = values.email.trim().toLowerCase();
    if (!values.name.trim()) next.name = "Enter their full name.";
    if (full) {
      const owner = employees.find(
        (person) => person.email === email && person.id !== employee?.id,
      );
      if (!email) next.email = "Enter their work email.";
      else if (!isCompanyEmail(email))
        next.email = `Use a @${COMPANY_EMAIL_DOMAIN} email.`;
      else if (owner) next.email = `${owner.name} already uses this email.`;
    }
    if (!values.role.trim()) next.role = "Enter a job title.";
    const years = Number(values.experience);
    if (
      values.experience.trim() === "" ||
      !Number.isInteger(years) ||
      years < 0 ||
      years > MAX_EXPERIENCE
    ) {
      next.experience = `Enter whole years from 0 to ${MAX_EXPERIENCE}.`;
    }
    return next;
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    const first = (Object.keys(FIELD_IDS) as FieldName[]).find(
      (field) => found[field],
    );
    if (first) {
      document.getElementById(FIELD_IDS[first])?.focus();
      return;
    }
    onSubmit({
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      role: values.role.trim(),
      level: values.level,
      experience: Number(values.experience),
      teamLeadId: values.teamLeadId,
      goal: values.goal.trim(),
    });
  }

  function changeExperience(delta: number) {
    const years = Number(values.experience) || 0;
    set(
      "experience",
      String(Math.min(MAX_EXPERIENCE, Math.max(0, years + delta))),
    );
  }

  const errorProps = (field: FieldName) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `${FIELD_IDS[field]}-error` : undefined,
  });
  const errorText = (field: FieldName) =>
    errors[field] && (
      <p className="field-error" id={`${FIELD_IDS[field]}-error`}>
        {errors[field]}
      </p>
    );

  return (
    <form className="project-form-layout" onSubmit={submit} noValidate>
      <div className="form-main">
        <FormSection
          step={numbered ? 1 : undefined}
          title="Who they are"
          description="How they show up in talent search and on project teams."
        >
          <div className="field-grid">
            <div className="field wide">
              <label htmlFor={FIELD_IDS.name}>Full name</label>
              <input
                id={FIELD_IDS.name}
                value={values.name}
                onChange={(event) => set("name", event.target.value)}
                autoComplete="off"
                placeholder="e.g. Somchai Rattanakul"
                {...errorProps("name")}
              />
              {errorText("name")}
            </div>
            {full ? (
              <div className="field">
                <label htmlFor={FIELD_IDS.email}>Work email</label>
                <input
                  id={FIELD_IDS.email}
                  type="email"
                  inputMode="email"
                  autoComplete="off"
                  value={values.email}
                  onChange={(event) => set("email", event.target.value)}
                  placeholder={`name@${COMPANY_EMAIL_DOMAIN}`}
                  {...errorProps("email")}
                />
                {errorText("email")}
              </div>
            ) : (
              <ReadOnlyField label="Work email" value={values.email} />
            )}
            <div className="field">
              <label htmlFor={FIELD_IDS.role}>Job title</label>
              <input
                id={FIELD_IDS.role}
                list="employee-role-choices"
                value={values.role}
                onChange={(event) => set("role", event.target.value)}
                placeholder="e.g. Frontend Engineer"
                {...errorProps("role")}
              />
              <datalist id="employee-role-choices">
                {roleChoices.map((role) => (
                  <option key={role} value={role} />
                ))}
              </datalist>
              {errorText("role")}
            </div>
          </div>
        </FormSection>

        <FormSection
          step={numbered ? 2 : undefined}
          title="Where they fit"
          description="Experience counts toward match scores; the team lead decides whose team view they appear in."
        >
          <div className="field-grid">
            {full ? (
              <div className="field">
                <span id="employee-level-label">Level</span>
                <Select
                  labelledBy="employee-level-label"
                  value={values.level}
                  onChange={(level) => set("level", level)}
                  options={EMPLOYEE_LEVELS.map((level) => ({
                    value: level,
                    label: level,
                  }))}
                />
              </div>
            ) : (
              <ReadOnlyField label="Level" value={values.level} />
            )}
            <div className="field">
              <label htmlFor={FIELD_IDS.experience}>Years of experience</label>
              <div
                className={`number-input ${errors.experience ? "invalid" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => changeExperience(-1)}
                  aria-label="One year less"
                >
                  −
                </button>
                <input
                  id={FIELD_IDS.experience}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={MAX_EXPERIENCE}
                  value={values.experience}
                  onChange={(event) => set("experience", event.target.value)}
                  {...errorProps("experience")}
                />
                <button
                  type="button"
                  onClick={() => changeExperience(1)}
                  aria-label="One year more"
                >
                  +
                </button>
              </div>
              {errorText("experience")}
            </div>
            {full ? (
              <div className="field wide">
                <span id="employee-lead-label">Team lead</span>
                <Select
                  labelledBy="employee-lead-label"
                  value={values.teamLeadId}
                  onChange={(id) => set("teamLeadId", id)}
                  options={leads.map((person) => ({
                    value: person.id,
                    label:
                      person.id === employee?.id
                        ? `${person.name} (leads their own team)`
                        : person.name,
                  }))}
                />
              </div>
            ) : (
              <ReadOnlyField
                label="Team lead"
                value={lead?.name ?? "No team lead"}
                wide
              />
            )}
            <div className="field wide">
              <label htmlFor="employee-goal">Development goal</label>
              <textarea
                id="employee-goal"
                rows={3}
                value={values.goal}
                onChange={(event) => set("goal", event.target.value)}
                placeholder="What do they want to grow into? e.g. Lead a mobile team"
              />
            </div>
          </div>
        </FormSection>
      </div>

      <aside className="form-side">
        <div className="card summary-card employee-preview-card">
          <div className="employee-preview">
            <Avatar
              employee={{ initials: initialsOf(values.name), color }}
            />
            <strong>{values.name.trim() || "New employee"}</strong>
            <span>{values.role.trim() || "Job title"}</span>
          </div>
          <dl className="employee-preview-facts">
            <div>
              <dt>Level</dt>
              <dd>{values.level}</dd>
            </div>
            <div>
              <dt>Experience</dt>
              <dd>
                {values.experience || 0}{" "}
                {Number(values.experience) === 1 ? "year" : "years"}
              </dd>
            </div>
            <div>
              <dt>Team lead</dt>
              <dd>{lead?.name ?? "None"}</dd>
            </div>
          </dl>
          <button
            className="button primary full"
            type="submit"
            disabled={Boolean(employee) && !dirty}
          >
            {submitLabel}
          </button>
          {confirmDiscard ? (
            <div className="discard-confirm" role="alert">
              <p>Discard your changes?</p>
              <div>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => setConfirmDiscard(false)}
                >
                  Keep editing
                </button>
                <Link className="button danger" href={cancelHref}>
                  Discard
                </Link>
              </div>
            </div>
          ) : dirty ? (
            <button
              type="button"
              className="button secondary full"
              onClick={() => setConfirmDiscard(true)}
            >
              Cancel
            </button>
          ) : (
            <Link className="button secondary full" href={cancelHref}>
              Cancel
            </Link>
          )}
          <small>{note}</small>
        </div>
      </aside>
    </form>
  );
}

function FormSection({
  step,
  title,
  description,
  children,
}: {
  step?: number;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="card form-section">
      <div className="form-step">
        {step && <span>{step}</span>}
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function ReadOnlyField({
  label,
  value,
  wide = false,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div className={`field ${wide ? "wide" : ""}`}>
      <span>{label}</span>
      <p className="field-static">
        {value}
        <small>Set by your manager</small>
      </p>
    </div>
  );
}
