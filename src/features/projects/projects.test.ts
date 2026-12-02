import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, parseErrorBody } from "@/lib/api-error";
import { translate } from "@/lib/i18n";
import { isStale, toFailure } from "@/utils/action-failure";
import { canChangeProject, canManageProjects } from "@/utils/project-access";
import {
  toProject,
  toProjectBody,
  type ProjectResponse,
} from "./api/project-response";
import { toFormErrors, validateProject } from "./utils/validate-project";

const row: ProjectResponse = {
  id: 12,
  name: "Customer Portal",
  client: "Internal",
  description: "",
  skills: ["React", "TypeScript"],
  job_position_id: 3,
  job_position: "Frontend Engineer",
  team_size: 4,
  priority: "high",
  status: "matching",
  owner_id: 7,
  accepted_count: 1,
  pending_count: 2,
  ended_at: null,
  created_at: "2026-11-24T03:00:00Z",
  updated_at: "2026-11-24T03:00:00Z",
};

const input = {
  name: " Portal ",
  client: "",
  description: "",
  skills: ["React "],
  jobPositionId: 3,
  teamSize: 4,
  priority: "High" as const,
};

const failure = (status: number, body: unknown) =>
  toFailure(
    new ApiError(status, "x", parseErrorBody(body)),
    "action.saveProject",
    (key, params) => translate("en", key, params),
  );

test("a project from the backend becomes the app's project", () => {
  assert.deepEqual(toProject(row), {
    id: 12,
    name: "Customer Portal",
    client: "Internal",
    description: "",
    skills: ["React", "TypeScript"],
    teamSize: 4,
    role: "Frontend Engineer",
    jobPositionId: 3,
    status: "Matching",
    priority: "High",
    ownerId: 7,
    acceptedCount: 1,
    pendingCount: 2,
    endedAt: undefined,
  });
  const ended = toProject({
    ...row,
    status: "completed",
    ended_at: "2026-11-25T01:00:00Z",
  });
  assert.equal(ended.status, "Completed");
  assert.equal(ended.endedAt, "2026-11-25T01:00:00Z");
});

test("the body has every input field and nothing the backend decides", () => {
  const extra = { ...input, status: "Staffed", ownerId: 1, endedAt: "x" };
  assert.deepEqual(toProjectBody(extra), {
    name: "Portal",
    client: "",
    description: "",
    skills: ["React"],
    job_position_id: 3,
    team_size: 4,
    priority: "high",
  });
});

test("error text prefers detail, then error", () => {
  assert.equal(parseErrorBody({ detail: "a", error: "b" }).detail, "a");
  assert.equal(parseErrorBody({ error: "b" }).detail, "b");
  assert.deepEqual(parseErrorBody("oops"), {});
});

test("fields are read on 400 and 422 alike and land on the form", () => {
  const body = {
    error: "Validation failed",
    fields: { team_size: "too small", job_position_id: "not found" },
  };
  for (const status of [400, 422]) {
    assert.deepEqual(toFormErrors(failure(status, body).fields), {
      teamSize: "too small",
      jobPositionId: "not found",
    });
  }
});

test("409 explains itself and asks for a reload; 422 doesn't reload", () => {
  const conflict = failure(409, { detail: "already completed" });
  assert.match(conflict.message, /already completed/);
  assert.ok(isStale(conflict));
  assert.ok(isStale(failure(404, {})));
  assert.ok(!isStale(failure(422, {})));
});

test("401, 403, 500 and a network failure each say what to do", () => {
  assert.match(failure(401, { error: "Missing token" }).message, /Sign in/);
  assert.match(failure(403, { detail: "no" }).message, /permission/);
  assert.match(failure(500, {}).message, /Try again/);
  const offline = toFailure(
    new TypeError("fetch failed"),
    "action.saveProject",
    (key) => translate("th", key),
  );
  assert.match(offline.message, /เซิร์ฟเวอร์/);
  assert.equal(offline.status, null);
});

test("the form catches what the backend would refuse", () => {
  assert.deepEqual(validateProject({ ...input, name: "Portal" }), {});
  const errors = validateProject({
    ...input,
    name: "x".repeat(151),
    skills: ["React", "react "],
    jobPositionId: null,
    teamSize: 1.5,
  });
  assert.deepEqual(Object.keys(errors).sort(), [
    "jobPositionId",
    "name",
    "skills",
    "teamSize",
  ]);
  assert.ok(validateProject({ ...input, skills: [] }).skills);
});

test("project buttons follow role and status", () => {
  assert.ok(!canManageProjects("Employee"));
  for (const role of ["Lead", "Manager"] as const) {
    assert.ok(canManageProjects(role));
    assert.ok(canChangeProject(role, { status: "Staffed" }));
    assert.ok(!canChangeProject(role, { status: "Completed" }));
  }
  assert.ok(!canChangeProject("Employee", { status: "Matching" }));
});
