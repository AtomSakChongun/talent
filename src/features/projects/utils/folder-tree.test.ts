import assert from "node:assert/strict";
import { test } from "node:test";
import { folderAndDescendants, folderPath, nameTaken } from "./folder-tree";

const folders = [
  { id: 1, name: "Contracts", parentId: null },
  { id: 2, name: "2026", parentId: 1 },
  { id: 3, name: "Q1", parentId: 2 },
  { id: 4, name: "Designs", parentId: null },
];

test("folderAndDescendants collects nested folders only", () => {
  assert.deepEqual([...folderAndDescendants(folders, 1)].sort(), [1, 2, 3]);
  assert.deepEqual([...folderAndDescendants(folders, 4)], [4]);
});

test("folderPath walks from the top level down", () => {
  assert.deepEqual(
    folderPath(folders, 3).map((f) => f.name),
    ["Contracts", "2026", "Q1"],
  );
  assert.deepEqual(folderPath(folders, null), []);
});

test("nameTaken compares siblings only, ignoring case", () => {
  assert.equal(nameTaken(folders, null, " contracts "), true);
  assert.equal(nameTaken(folders, 1, "Contracts"), false);
  assert.equal(nameTaken(folders, null, "Contracts", 1), false);
});
