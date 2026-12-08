import assert from "node:assert/strict";
import { test } from "node:test";
import { toDocumentPatch } from "./document-response";

test("toDocumentPatch sends only the keys that change", () => {
  assert.deepEqual(toDocumentPatch({ name: "Spec" }), { name: "Spec" });
  // A rename must not move the file: no folder_id key at all.
  assert.equal("folder_id" in toDocumentPatch({ name: "Spec" }), false);
  assert.equal(
    "folder_id" in toDocumentPatch({ name: "Spec", folderId: undefined }),
    false,
  );
});

test("toDocumentPatch keeps folder_id: null, which moves to the top level", () => {
  const body = toDocumentPatch({ folderId: null });
  assert.deepEqual(body, { folder_id: null });
  assert.equal(JSON.stringify(body), '{"folder_id":null}');
  assert.deepEqual(toDocumentPatch({ category: "contract", folderId: 3 }), {
    category: "contract",
    folder_id: 3,
  });
});
