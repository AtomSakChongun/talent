import assert from "node:assert/strict";
import { test } from "node:test";
import { previewKind } from "./preview-kind";

test("previewKind picks a viewer by extension first, then MIME type", () => {
  assert.equal(previewKind("Contract.PDF", ""), "pdf");
  assert.equal(previewKind("Spec.docx", "application/octet-stream"), "word");
  assert.equal(previewKind("budget.xlsx", ""), "sheet");
  assert.equal(previewKind("people.csv", "text/csv"), "sheet");
  assert.equal(previewKind("logo.png", "image/png"), "image");
  assert.equal(previewKind("demo.mp4", "video/mp4"), "video");
  assert.equal(previewKind("notes.md", ""), "text");
  assert.equal(previewKind("deck.pptx", ""), "none");
  assert.equal(previewKind("old.doc", "application/msword"), "none");
  assert.equal(previewKind("README", ""), "none");
});
