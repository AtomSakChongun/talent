import assert from "node:assert/strict";
import { test } from "node:test";
import { isLocale, translate } from "./i18n";

test("translate fills params and picks the language", () => {
  assert.equal(translate("en", "nav.awaiting", { count: 2 }), "2 awaiting response");
  assert.equal(translate("th", "nav.awaiting", { count: 2 }), "รอตอบกลับ 2 รายการ");
});

test("translate leaves a placeholder visible when its param is missing", () => {
  assert.equal(translate("en", "load.title"), "Couldn’t load {what}.");
});

test("isLocale only accepts known languages", () => {
  assert.ok(isLocale("th"));
  assert.ok(!isLocale("fr"));
  assert.ok(!isLocale(undefined));
});
