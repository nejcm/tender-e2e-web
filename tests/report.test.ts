import { expect, test } from "bun:test";
import { monthReport } from "../src/report";

test("a month report compares with the month before and with budgets", () => {
  const r = monthReport(
    "2026-03",
    [
      { category: "food", cents: 1000 },
      { category: "home", cents: 90000 },
    ],
    [
      { category: "food", cents: 800 },
      { category: "travel", cents: 500 },
    ],
    [
      { category: "food", cents: 900 },
      { category: "fun", cents: 300 },
    ],
  );
  expect(r).toEqual({
    month: "2026-03",
    previousMonth: "2026-02",
    cents: 91000,
    previousCents: 1300,
    budgetCents: 1200,
    rows: [
      { category: "home", cents: 90000, previousCents: 0, budgetCents: null, overCents: 0 },
      { category: "food", cents: 1000, previousCents: 800, budgetCents: 900, overCents: 100 },
      { category: "fun", cents: 0, previousCents: 0, budgetCents: 300, overCents: 0 },
      { category: "travel", cents: 0, previousCents: 500, budgetCents: null, overCents: 0 },
    ],
  });
});

test("the previous month of January is December of the year before", () => {
  const r = monthReport("2026-01", [], [], []);
  expect(r.previousMonth).toBe("2025-12");
  expect(r.budgetCents).toBeNull();
  expect(r.rows).toEqual([]);
});

test("categories with equal spend are listed by name", () => {
  const r = monthReport("2026-03", [{ category: "home", cents: 500 }, { category: "food", cents: 500 }], [], []);
  expect(r.rows.map((x) => x.category)).toEqual(["food", "home"]);
  expect(r.rows.map((x) => x.overCents)).toEqual([0, 0]);
});
