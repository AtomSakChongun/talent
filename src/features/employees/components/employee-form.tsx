"use client";

import Link from "next/link";
import {
  useState,
  type FocusEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { Avatar } from "@/components/ui/avatar";
import { Combobox } from "@/components/ui/combobox";
import { Select } from "@/components/ui/select";
import {
  COMPANY_EMAIL_DOMAIN,
  isCompanyEmail,
  MIN_PASSWORD_LENGTH,
} from "@/config/auth";
import {
  nextEmployeeId,
  useEmployees,
  type EmployeeInput,
} from "@/stores/employees-store";
import {
  EMPLOYEE_LEVELS,
  EMPLOYMENT_TYPES,
  USER_ROLES,
  type Employee,
  type EmployeeLevel,
  type UserRole,
} from "@/types/models";
import { avatarColorFor } from "@/utils/avatar-color";
import { jobTitleOf } from "@/utils/job-title";
import { fullName, initialsOf } from "@/utils/person-name";
import type {
  AccessRoleOption,
  EmployeeFormField,
  JobPositionOption,
  LevelOption,
  TeamLeadOption,
} from "../types";
import { MAX_EXPERIENCE } from "../utils/limits";
import type { ProfileAccess } from "../utils/profile-access";
import { useLocale } from "@/stores/locale-store";

// Level starts empty on Add employee so it has to be chosen on purpose.
type Values = Omit<
  EmployeeInput,
  "experience" | "level" | "employeeCode" | "employment"
> & {
  experience: string;
  level: EmployeeLevel | "";
  employeeCode: string;
  employment: string;
};
type FieldName = EmployeeFormField;

/** A save the server refused; `field` puts the message next to that input. */
export type SubmitError = { message: string; field?: FieldName };
type Errors = Partial<Record<FieldName, string>>;

// Order matters: focus goes to the first field with a problem.
const FIELD_IDS: Record<FieldName, string> = {
  firstName: "employee-first-name",
  lastName: "employee-last-name",
  email: "employee-email",
  employeeCode: "employee-code",
  role: "employee-role",
  password: "employee-password",
  accessRole: "employee-access-role",
  level: "employee-level",
  employment: "employee-employment",
  experience: "employee-experience",
  teamLeadId: "employee-team-lead",
};

// Shared by Add employee and Edit profile. People editing their own profile
// see level, team lead and email but can't change them.
// Keep an existing value selectable even when the backend no longer lists it,
// so editing someone doesn't silently blank or change their choice.
function withCurrent<T extends string | number>(
  options: { value: T; label: string }[],
  current: { value: T; label: string } | undefined,
) {
  return current && !options.some((option) => option.value === current.value)
    ? [...options, current]
    : options;
}

export function EmployeeForm({
  employee,
  access,
  submitLabel,
  note,
  cancelHref,
  numbered = false,
  withPassword = false,
  teamLeads,
  accessRoles,
  levels,
  jobPositions,
  employmentTypes,
  onSubmit,
}: {
  employee?: Employee;
  access: ProfileAccess;
  submitLabel: string;
  note: string;
  cancelHref: string;
  /** Number the sections, for the create flow. */
  numbered?: boolean;
  /**
   * Team lead choices from the backend. Null means they failed to load;
   * leave it out to pick from people in the directory.
   */
  teamLeads?: TeamLeadOption[] | null;
  /**
   * Access role choices from the backend. Null or left out
   * falls back to the app's built-in roles.
   */
  accessRoles?: AccessRoleOption[] | null;
  /**
   * Level choices from the backend. Null or left out falls
   * back to the app's built-in levels.
   */
  levels?: LevelOption[] | null;
  /**
   * Job position choices from the backend. Null or left out falls back to
   * the titles people in the directory already have.
   */
  jobPositions?: JobPositionOption[] | null;
  /** Employment type choices from the backend; falls back to a built-in list. */
  employmentTypes?: JobPositionOption[] | null;
  /** Ask for a temporary password (Add employee: the backend needs one). */
  withPassword?: boolean;
  /**
   * Save the form. Resolve with a SubmitError to keep the form open and show
   * why; anything else counts as saved.
   */
  onSubmit: (
    input: EmployeeInput,
    password: string,
  ) => void | Promise<SubmitError | null | void>;
}) {
  const { t } = useLocale();
  const { employees, employeeById } = useEmployees();
  const levelOptions = withCurrent(
    levels && levels.length
      ? levels.map(({ value, label }) => ({ value, label }))
      : EMPLOYEE_LEVELS.map((level) => ({ value: level, label: level })),
    employee && { value: employee.level, label: employee.level },
  );
  const accessRoleOptions = withCurrent(
    accessRoles && accessRoles.length
      ? accessRoles.map(({ value }) => ({ value, label: t(`role.${value}`) }))
      : USER_ROLES.map((role) => ({ value: role, label: t(`role.${role}`) })),
    employee && {
      value: employee.accessRole,
      label: t(`role.${employee.accessRole}`),
    },
  );
  const accessRoleLabel = (role: UserRole) =>
    accessRoleOptions.find((option) => option.value === role)?.label ??
    t(`role.${role}`);
  // Team leads this person could report to (never themselves).
  const currentLead =
    employee?.accessRole === "Employee" && employee.teamLeadId !== null
      ? employeeById(employee.teamLeadId)
      : undefined;
  const leads: TeamLeadOption[] =
    teamLeads === undefined
      ? employees.filter(
          (person) =>
            person.accessRole === "Lead" && person.id !== employee?.id,
        )
      : teamLeads === null
        ? []
        : withCurrent(
            teamLeads
              .filter((lead) => lead.id !== employee?.id)
              .map((lead) => ({ value: lead.id, label: lead.name })),
            currentLead && { value: currentLead.id, label: currentLead.name },
          ).map(({ value, label }) => ({ id: value, name: label }));
  const leadsFailed = teamLeads === null;
  const initial: Values = {
    firstName: employee?.firstName ?? "",
    lastName: employee?.lastName ?? "",
    email: employee?.email ?? "",
    employeeCode: employee?.employeeCode ?? "",
    employment: employee?.employment ?? "",
    role: employee?.role ?? "",
    level: employee?.level ?? "",
    accessRole: employee?.accessRole ?? "Employee",
    experience: String(employee?.experience ?? 0),
    // New people pick a team lead; someone who isn't on a team yet starts
    // with the first one.
    teamLeadId: !employee
      ? null
      : employee.accessRole === "Employee"
        ? employee.teamLeadId
        : (leads[0]?.id ?? null),
    goal: employee?.goal ?? "",
  };
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const full = access === "full";
  const dirty = (Object.keys(initial) as (keyof Values)[]).some(
    (key) => String(values[key]).trim() !== String(initial[key]).trim(),
  );
  const positionOptions = withCurrent(
    jobPositions && jobPositions.length
      ? jobPositions.map(({ name }) => ({ value: name, label: name }))
      : [...new Set(employees.map((person) => person.role))]
          .filter((role) => role.trim())
          .map((role) => ({ value: role, label: role })),
    employee?.role ? { value: employee.role, label: employee.role } : undefined,
  );
  const lead =
    values.teamLeadId === null
      ? undefined
      : (leads.find((person) => person.id === values.teamLeadId) ??
        employeeById(values.teamLeadId));
  // People who would lose their team lead if this lead changed role.
  const reports = employee
    ? employees.filter(
        (person) =>
          person.teamLeadId === employee.id && person.id !== employee.id,
      )
    : [];
  const color = employee?.color ?? avatarColorFor(nextEmployeeId(employees));

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setConfirmDiscard(false);
    if (key in errors)
      setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function validate(): Errors {
    const next: Errors = {};
    const email = values.email.trim().toLowerCase();
    if (!values.firstName.trim()) next.firstName = t("form.err.firstName");
    if (!values.lastName.trim()) next.lastName = t("form.err.lastName");
    if (full) {
      const owner = employees.find(
        (person) => person.email === email && person.id !== employee?.id,
      );
      if (!email) next.email = t("form.err.email");
      else if (!isCompanyEmail(email))
        next.email = t("form.err.emailDomain", {
          domain: COMPANY_EMAIL_DOMAIN,
        });
      else if (owner)
        next.email = t("form.err.emailTaken", { name: owner.name });
    }
    if (full) {
      const code = values.employeeCode.trim().toLowerCase();
      const owner = employees.find(
        (person) =>
          person.employeeCode?.trim().toLowerCase() === code &&
          person.id !== employee?.id,
      );
      if (!code) next.employeeCode = t("form.err.code");
      else if (owner)
        next.employeeCode = t("form.err.codeTaken", { name: owner.name });
      if (!values.employment) next.employment = t("form.err.employment");
    }
    if (full && !values.role.trim()) next.role = t("form.err.role");
    if (full && !values.level) next.level = t("form.err.level");
    if (full && values.accessRole === "Employee") {
      if (!leads.length)
        next.teamLeadId = leadsFailed
          ? t("form.err.leadsFailed")
          : t("form.err.noLeads");
      else if (
        values.teamLeadId === null ||
        !leads.some((person) => person.id === values.teamLeadId)
      )
        next.teamLeadId = t("form.err.lead");
    }
    if (withPassword && password.length < MIN_PASSWORD_LENGTH) {
      next.password = password
        ? t("form.err.passwordShort", { count: MIN_PASSWORD_LENGTH })
        : t("form.err.password");
    }
    if (
      employee?.accessRole === "Lead" &&
      values.accessRole !== "Lead" &&
      reports.length
    ) {
      next.accessRole = t("form.err.moveReports", {
        names: reports.map((person) => person.name).join(", "),
      });
    }
    const years = Number(values.experience);
    if (
      values.experience.trim() === "" ||
      !Number.isInteger(years) ||
      years < 0 ||
      years > MAX_EXPERIENCE
    ) {
      next.experience = t("form.err.experience", { max: MAX_EXPERIENCE });
    }
    return next;
  }

  // Check a field once someone leaves it, so mistakes show up right away.
  // Moving into the field's own dropdown list doesn't count as leaving.
  function checkOnBlur(field: FieldName) {
    return (event: FocusEvent<HTMLElement>) => {
      if (event.currentTarget.contains(event.relatedTarget as Node | null))
        return;
      const message = validate()[field];
      setErrors((current) => ({ ...current, [field]: message }));
    };
  }

  // A Select's id sits on its wrapper; focus the trigger inside it.
  function focusField(field: FieldName) {
    const target = document.getElementById(FIELD_IDS[field]);
    (target?.matches("input, textarea")
      ? target
      : target?.querySelector<HTMLElement>("button")
    )?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    setFormError(null);
    const found = validate();
    setErrors(found);
    const first = (Object.keys(FIELD_IDS) as FieldName[]).find(
      (field) => found[field],
    );
    if (first) {
      focusField(first);
      return;
    }
    setSaving(true);
    const failed = await onSubmit(
      {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim().toLowerCase(),
        employeeCode: values.employeeCode.trim(),
        employment: values.employment,
        role: values.role.trim(),
        // validate() made sure a level was chosen.
        level: values.level as EmployeeLevel,
        accessRole: values.accessRole,
        experience: Number(values.experience),
        teamLeadId: values.teamLeadId,
        goal: values.goal.trim(),
      },
      password,
    );
    setSaving(false);
    if (!failed) return;
    // A read-only field (e.g. Team Lead on your own profile) can't show an error.
    if (failed.field && document.getElementById(FIELD_IDS[failed.field])) {
      setErrors({ [failed.field]: failed.message });
      focusField(failed.field);
    } else {
      setFormError(failed.message);
    }
  }

  // Someone moving back to Employee needs a team lead other than themselves.
  function changeAccessRole(accessRole: UserRole) {
    set("accessRole", accessRole);
    const ownTeam =
      values.teamLeadId === null || values.teamLeadId === employee?.id;
    // A new person keeps the team lead field empty until someone picks one.
    if (employee && accessRole === "Employee" && ownTeam) {
      set("teamLeadId", leads[0]?.id ?? null);
    }
  }

  function changeExperience(delta: number) {
    const years = Number(values.experience) || 0;
    set(
      "experience",
      String(Math.min(MAX_EXPERIENCE, Math.max(0, years + delta))),
    );
  }

  const errorProps = (field: FieldName) => ({
    "aria-required": true,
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
          title={t("form.who")}
          description={t("form.whoLede")}
        >
          <div className="field-grid">
            <div className="field" onBlur={checkOnBlur("firstName")}>
              <label htmlFor={FIELD_IDS.firstName}>
                {t("form.firstName")}
                <Required />
              </label>
              <input
                id={FIELD_IDS.firstName}
                value={values.firstName}
                onChange={(event) => set("firstName", event.target.value)}
                autoComplete="off"
                placeholder={t("form.firstNamePh")}
                {...errorProps("firstName")}
              />
              {errorText("firstName")}
            </div>
            <div className="field" onBlur={checkOnBlur("lastName")}>
              <label htmlFor={FIELD_IDS.lastName}>
                {t("form.lastName")}
                <Required />
              </label>
              <input
                id={FIELD_IDS.lastName}
                value={values.lastName}
                onChange={(event) => set("lastName", event.target.value)}
                autoComplete="off"
                placeholder={t("form.lastNamePh")}
                {...errorProps("lastName")}
              />
              {errorText("lastName")}
            </div>
            {full ? (
              <div className="field" onBlur={checkOnBlur("email")}>
                <label htmlFor={FIELD_IDS.email}>
                  {t("form.email")}
                  <Required />
                </label>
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
              <ReadOnlyField label={t("form.email")} value={values.email} />
            )}
            {full ? (
              <div className="field" onBlur={checkOnBlur("employeeCode")}>
                <label htmlFor={FIELD_IDS.employeeCode}>
                  {t("profileSide.employeeId")}
                  <Required />
                </label>
                <input
                  id={FIELD_IDS.employeeCode}
                  value={values.employeeCode}
                  onChange={(event) => set("employeeCode", event.target.value)}
                  autoComplete="off"
                  placeholder={t("form.codePh")}
                  {...errorProps("employeeCode")}
                />
                {errorText("employeeCode")}
              </div>
            ) : (
              <ReadOnlyField
                label={t("profileSide.employeeId")}
                value={values.employeeCode || t("common.notSet")}
              />
            )}
            {full ? (
              <div className="field" onBlur={checkOnBlur("role")}>
                <label htmlFor={FIELD_IDS.role}>
                  {t("form.position")}
                  <Required />
                </label>
                <Combobox
                  id={FIELD_IDS.role}
                  value={values.role}
                  onChange={(role) => set("role", role)}
                  options={positionOptions}
                  placeholder={t("form.positionPh")}
                  emptyText={t("form.positionEmpty")}
                  invalid={Boolean(errors.role)}
                  describedBy={errorProps("role")["aria-describedby"]}
                />
                {errorText("role")}
              </div>
            ) : (
              <ReadOnlyField
                label={t("form.position")}
                value={jobTitleOf(values.role)}
              />
            )}
            {withPassword && (
              <div className="field" onBlur={checkOnBlur("password")}>
                <label htmlFor={FIELD_IDS.password}>
                  {t("form.password")}
                  <Required />
                </label>
                <input
                  id={FIELD_IDS.password}
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (errors.password)
                      setErrors((current) => ({
                        ...current,
                        password: undefined,
                      }));
                  }}
                  {...errorProps("password")}
                />
                {errors.password ? (
                  errorText("password")
                ) : (
                  <p className="field-hint">
                    {t("form.passwordHint", { count: MIN_PASSWORD_LENGTH })}
                  </p>
                )}
              </div>
            )}
          </div>
        </FormSection>

        <FormSection
          step={numbered ? 2 : undefined}
          title={t("form.fit")}
          description={t("form.fitLede")}
        >
          <div className="field-grid">
            {full ? (
              <div className="field" id={FIELD_IDS.accessRole}>
                <span id="employee-access-label">
                  {t("form.accessRole")}
                  <Required />
                </span>
                <Select
                  labelledBy="employee-access-label"
                  value={values.accessRole}
                  onChange={changeAccessRole}
                  options={accessRoleOptions}
                  invalid={Boolean(errors.accessRole)}
                  describedBy={errorProps("accessRole")["aria-describedby"]}
                />
                {errors.accessRole ? (
                  errorText("accessRole")
                ) : (
                  <p className="field-hint">
                    {t(`form.hint.${values.accessRole}`)}
                  </p>
                )}
              </div>
            ) : (
              <ReadOnlyField
                label={t("form.accessRole")}
                value={accessRoleLabel(values.accessRole)}
              />
            )}
            {full ? (
              <div
                className="field"
                id={FIELD_IDS.level}
                onBlur={checkOnBlur("level")}
              >
                <span id="employee-level-label">
                  {t("form.level")}
                  <Required />
                </span>
                <Select<EmployeeLevel | "">
                  labelledBy="employee-level-label"
                  value={values.level}
                  onChange={(level) => set("level", level)}
                  options={levelOptions}
                  placeholder={t("form.levelPh")}
                  invalid={Boolean(errors.level)}
                  describedBy={errorProps("level")["aria-describedby"]}
                />
                {errorText("level")}
              </div>
            ) : (
              <ReadOnlyField label={t("form.level")} value={values.level} />
            )}
            {full ? (
              <div
                className="field"
                id={FIELD_IDS.employment}
                onBlur={checkOnBlur("employment")}
              >
                <span id="employee-employment-label">
                  {t("profileSide.employment")}
                  <Required />
                </span>
                <Select<string>
                  labelledBy="employee-employment-label"
                  value={values.employment}
                  onChange={(employment) => set("employment", employment)}
                  options={withCurrent(
                    (employmentTypes?.length
                      ? employmentTypes.map(({ name }) => name)
                      : EMPLOYMENT_TYPES
                    ).map((type) => ({ value: type as string, label: type })),
                    employee?.employment
                      ? {
                          value: employee.employment,
                          label: employee.employment,
                        }
                      : undefined,
                  )}
                  placeholder={t("form.employmentPh")}
                  invalid={Boolean(errors.employment)}
                  describedBy={errorProps("employment")["aria-describedby"]}
                />
                {errorText("employment")}
              </div>
            ) : (
              <ReadOnlyField
                label={t("profileSide.employment")}
                value={values.employment || t("common.notSet")}
              />
            )}
            <div className="field" onBlur={checkOnBlur("experience")}>
              <label htmlFor={FIELD_IDS.experience}>
                {t("form.experience")}
                <Required />
              </label>
              <div
                className={`number-input ${errors.experience ? "invalid" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => changeExperience(-1)}
                  aria-label={t("form.yearLess")}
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
                  aria-label={t("form.yearMore")}
                >
                  +
                </button>
              </div>
              {errorText("experience")}
            </div>
            {values.accessRole !== "Employee" ? (
              <div className="field">
                <span>{t("form.teamLead")}</span>
                <p className="field-static">
                  {values.accessRole === "Lead"
                    ? t("profile.leadsOwnTeam")
                    : t("form.managersOversee")}
                </p>
              </div>
            ) : full && !leads.length ? (
              <div className="field" id={FIELD_IDS.teamLeadId}>
                <span>
                  {t("form.teamLead")}
                  <Required />
                </span>
                <p className="field-static" role="alert">
                  {leadsFailed
                    ? t("form.err.leadsFailed")
                    : t("form.err.noLeads")}
                </p>
              </div>
            ) : full ? (
              <div
                className="field"
                id={FIELD_IDS.teamLeadId}
                onBlur={checkOnBlur("teamLeadId")}
              >
                <span id="employee-lead-label">
                  {t("form.teamLead")}
                  <Required />
                </span>
                <Select<number>
                  labelledBy="employee-lead-label"
                  value={values.teamLeadId ?? 0}
                  onChange={(id) => set("teamLeadId", id)}
                  options={leads.map((person) => ({
                    value: person.id,
                    label: person.name,
                  }))}
                  placeholder={t("form.leadPh")}
                  invalid={Boolean(errors.teamLeadId)}
                  describedBy={errorProps("teamLeadId")["aria-describedby"]}
                />
                {errorText("teamLeadId")}
              </div>
            ) : (
              <ReadOnlyField
                label={t("form.teamLead")}
                value={lead?.name ?? t("form.noLead")}
              />
            )}
            <div className="field wide">
              <label htmlFor="employee-goal">
                {t("form.description")}
                <span className="optional-mark">{t("form.optional")}</span>
              </label>
              <textarea
                id="employee-goal"
                rows={3}
                value={values.goal}
                onChange={(event) => set("goal", event.target.value)}
                placeholder={t("form.goalPh")}
              />
            </div>
          </div>
        </FormSection>
      </div>

      <aside className="form-side">
        <div className="card summary-card employee-preview-card">
          <div className="employee-preview">
            <Avatar
              employee={{
                initials: initialsOf(values.firstName, values.lastName),
                color,
              }}
            />
            <strong>
              {fullName(values.firstName, values.lastName) ||
                t("form.newEmployee")}
            </strong>
            <span>{values.role.trim() || t("form.position")}</span>
          </div>
          <dl className="employee-preview-facts">
            <div>
              <dt>{t("form.level")}</dt>
              <dd>{values.level || t("common.notSet")}</dd>
            </div>
            <div>
              <dt>{t("common.experience")}</dt>
              <dd>
                {t(
                  Number(values.experience) === 1
                    ? "common.year"
                    : "common.years",
                  { count: values.experience || 0 },
                )}
              </dd>
            </div>
            <div>
              <dt>{t("form.access")}</dt>
              <dd>{accessRoleLabel(values.accessRole)}</dd>
            </div>
            <div>
              <dt>{t("form.teamLead")}</dt>
              <dd>
                {values.accessRole === "Lead"
                  ? t("form.self")
                  : values.accessRole === "Manager"
                    ? t("form.none")
                    : (lead?.name ?? t("common.notSet"))}
              </dd>
            </div>
          </dl>
          {formError && (
            <p className="field-error" role="alert">
              {formError}
            </p>
          )}
          <button
            className="button primary full"
            type="submit"
            disabled={saving || (Boolean(employee) && !dirty)}
            aria-busy={saving}
          >
            {saving ? t("common.saving") : submitLabel}
          </button>
          {confirmDiscard ? (
            <div className="discard-confirm" role="alert">
              <p>{t("form.discardAsk")}</p>
              <div>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => setConfirmDiscard(false)}
                >
                  {t("form.keepEditing")}
                </button>
                <Link className="button danger" href={cancelHref}>
                  {t("form.discard")}
                </Link>
              </div>
            </div>
          ) : dirty ? (
            <button
              type="button"
              className="button secondary full"
              onClick={() => setConfirmDiscard(true)}
            >
              {t("common.cancel")}
            </button>
          ) : (
            <Link className="button secondary full" href={cancelHref}>
              {t("common.cancel")}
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
      <p className="field-static">{value}</p>
    </div>
  );
}

// Marks a field that must be filled in. Screen readers get aria-required on
// the input instead, so the star itself is hidden from them.
function Required() {
  return (
    <span className="required-mark" aria-hidden="true">
      *
    </span>
  );
}
