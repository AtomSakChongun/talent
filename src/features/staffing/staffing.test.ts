import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  Assignment,
  AssignmentStatus,
  Employee,
  Project,
} from "@/types/models";
import { currentAssignment } from "@/utils/current-assignment";
import { formatDate } from "@/utils/format-date";
import {
  toAnswerBody,
  toAssignment,
  toInviteBody,
} from "./api/assignment-response";
import { getMatch } from "./utils/get-match";
import { inviteFailureText } from "./utils/invite-failure";

const row = {
  id: 40,
  project_id: 12,
  user_id: 5,
  status: "declined" as const,
  message: "Hi",
  match_score: null,
  requested_by: { id: 7, first_name: "Daniel", last_name: "Kim" },
  requested_at: "2026-11-24T03:00:00Z",
  responded_at: "2026-11-24T04:00:00Z",
  decline_reason: "Busy",
  completed_at: null,
};

test("an assignment from the backend becomes the app's assignment", () => {
  const item = toAssignment(row);
  assert.equal(item.status, "Declined");
  assert.equal(item.employeeId, 5);
  assert.equal(item.requestedBy.name, "Daniel Kim");
  assert.equal(item.requestedBy.initials, "DK");
  assert.equal(item.declineReason, "Busy");
  assert.equal(item.completedAt, undefined);
});

test("match scores are whole numbers from 0 to 98", () => {
  const scores = [87.6, 120, -3].map((matchScore) => ({
    employeeId: 1,
    message: "",
    matchScore,
  }));
  assert.deepEqual(
    toInviteBody(scores).invites.map((invite) => invite.match_score),
    [88, 98, 0],
  );
});

test("a perfect match earns 100 points, shown as 98", () => {
  const { parts, score } = getMatch(
    { skills: ["React"], role: "Frontend Developer", experience: 12 } as Employee,
    { skills: ["React"], role: "Frontend Developer" } as Project,
  );
  assert.deepEqual(parts, { skills: 60, capacity: 20, experience: 10, role: 10 });
  assert.equal(score, 98);
});

test("a reason is only sent with a decline", () => {
  assert.deepEqual(toAnswerBody("Declined", " Busy "), {
    status: "declined",
    decline_reason: "Busy",
  });
  assert.equal(toAnswerBody("Declined", " ").decline_reason, null);
  assert.equal(toAnswerBody("Accepted", "Busy").decline_reason, null);
  assert.equal(toAnswerBody("Pending").status, "pending");
});

test("invite errors name the person by the order they were sent", () => {
  const people = [
    { id: 5, name: "Ann" },
    { id: 9, name: "Bob" },
  ];
  assert.equal(
    inviteFailureText(
      {
        ok: false,
        status: 422,
        message: "x",
        fields: { "invites[1].user_id": "a manager cannot be invited" },
      },
      people,
    ),
    "No one was invited. Bob: a manager cannot be invited.",
  );
  assert.match(
    inviteFailureText(
      { ok: false, status: 409, message: "user_id 5: already invited" },
      people,
    ),
    /^Ann: already/,
  );
});

test("the open assignment counts, otherwise the newest", () => {
  const make = (id: number, status: AssignmentStatus): Assignment => ({
    ...toAssignment(row),
    id,
    status,
    requestedAt: `2026-11-0${id}T00:00:00Z`,
  });
  const pick = (...items: Assignment[]) => currentAssignment(items, 12, 5)?.id;
  assert.equal(pick(make(1, "Declined"), make(2, "Pending")), 2);
  assert.equal(pick(make(1, "Accepted"), make(2, "Declined")), 1);
  assert.equal(pick(make(1, "Declined"), make(2, "Declined")), 2);
  assert.equal(pick(), undefined);
});

test("UTC timestamps are shown as local dates", () => {
  assert.equal(formatDate("2026-11-24T20:00:00Z"), "Nov 25, 2026");
  assert.equal(formatDate("2026-11-24"), "Nov 24, 2026");
  assert.equal(formatDate("2026-12-02", "th"), "2 ธ.ค. 2569");
});
