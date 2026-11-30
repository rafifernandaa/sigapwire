import assert from "node:assert/strict";
import test from "node:test";
import { clampStringListToBudget } from "../src/lib/firestoreBounds.ts";

test("caps more than 20 short items to maxItems (20)", () => {
  const items = Array.from({ length: 30 }, (_, i) => `Gap item ${i + 1}`);
  const bounded = clampStringListToBudget(items, 20, 4000);

  assert.equal(bounded.length, 20);
  assert.equal(bounded[0], "Gap item 1");
  assert.equal(bounded[19], "Gap item 20");
  assert.ok(bounded.join(" ").length <= 4000);
});

test("enforces 4000-char joined budget on 20 items of 300 chars each", () => {
  const items = Array.from({ length: 20 }, (_, i) =>
    `[${i}] ` + "x".repeat(300 - `[${i}] `.length),
  );
  const bounded = clampStringListToBudget(items, 20, 4000);

  assert.ok(bounded.length < 20);
  assert.ok(bounded.join(" ").length <= 4000);
  assert.ok(bounded.at(-1)?.endsWith("...") || bounded.join(" ").length >= 3960);
});

test("trims and drops empty or whitespace-only entries and handles undefined", () => {
  assert.deepEqual(clampStringListToBudget(undefined, 20, 4000), []);

  const cleaned = clampStringListToBudget(
    ["  first item  ", "", "   ", "\t\n", "second item "],
    20,
    4000,
  );
  assert.deepEqual(cleaned, ["first item", "second item"]);
});

test("returns trimmed list unchanged when already within item and char budgets", () => {
  const items = [
    "Water tanker dispatch pending for Sukamaju.",
    "Structural bridge inspection requested from PUPR.",
  ];
  const bounded = clampStringListToBudget(items, 20, 4000);

  assert.deepEqual(bounded, items);
});
