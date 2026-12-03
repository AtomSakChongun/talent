import assert from "node:assert/strict";
import { test } from "node:test";
import { resumePeriod } from "./utils/resume-period";

test("resume period", () => {
  assert.equal(
    resumePeriod("2025-01-10T00:00:00Z", "2026-12-02T00:00:00Z", "en", "NOW"),
    "Jan 2025 – Dec 2026",
  );
  assert.equal(
    resumePeriod("2025-01-10T00:00:00Z", null, "en", "Present"),
    "Jan 2025 – Present",
  );
  assert.equal(
    resumePeriod(null, "2026-12-02T00:00:00Z", "en", "NOW"),
    "Dec 2026",
  );
  assert.equal(
    resumePeriod(null, "2026-12-02T00:00:00Z", "th", "ปัจจุบัน"),
    "ธ.ค. 2569",
  );
});
