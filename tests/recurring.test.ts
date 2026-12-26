import { expect, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openStore } from "../src/store";

const rent = { description: "Rent", category: "home", cents: 90000 };
const dates = (store: ReturnType<typeof openStore>) => store.list().map((e) => e.date);

test("a recurring expense adds each due month once, on its day", () => {
  const store = openStore();
  store.addRecurring({ ...rent, start_date: "2026-01-05" });
  store.materialize("2026-03-10");
  expect(dates(store)).toEqual(["2026-03-05", "2026-02-05", "2026-01-05"]);
  store.materialize("2026-03-10");
  expect(dates(store)).toHaveLength(3);
  store.materialize("2026-04-05");
  expect(dates(store)[0]).toBe("2026-04-05");
  expect(dates(store)).toHaveLength(4);
});

test("a deleted generated expense is not added again", () => {
  const store = openStore();
  store.addRecurring({ ...rent, start_date: "2026-01-05" });
  store.materialize("2026-02-10");
  store.remove(store.list()[0].id);
  store.materialize("2026-03-10");
  expect(dates(store)).toEqual(["2026-03-05", "2026-01-05"]);
});

test("a day missing from a short month falls on its last day", () => {
  const store = openStore();
  store.addRecurring({ ...rent, start_date: "2026-01-31" });
  store.materialize("2026-03-01");
  expect(dates(store)).toEqual(["2026-02-28", "2026-01-31"]);
});

test("nothing is added before the start date or after the item is stopped", () => {
  const store = openStore();
  const future = store.addRecurring({ ...rent, start_date: "2027-01-01" });
  store.materialize("2026-12-23");
  expect(dates(store)).toEqual([]);
  expect(store.removeRecurring(future.id)).toBe(true);
  expect(store.removeRecurring(future.id)).toBe(false);
  store.materialize("2027-03-01");
  expect(dates(store)).toEqual([]);
});

test("a recurring expense missed while the server was off is added on the next start", () => {
  const file = join(mkdtempSync(join(tmpdir(), "pocketbook-")), "test.db");
  openStore(file).addRecurring({ ...rent, start_date: "2026-01-05" });
  const restarted = openStore(file);
  restarted.materialize("2026-03-06");
  expect(dates(restarted)).toEqual(["2026-03-05", "2026-02-05", "2026-01-05"]);
});

test("budgets are set, replaced and cleared with 0", () => {
  const store = openStore();
  store.setBudget("food", 1000);
  store.setBudget("food", 1200);
  store.setBudget("home", 90000);
  expect(store.listBudgets()).toEqual([
    { category: "food", cents: 1200 },
    { category: "home", cents: 90000 },
  ]);
  store.setBudget("food", 0);
  expect(store.listBudgets()).toEqual([{ category: "home", cents: 90000 }]);
});

test("clearing a budget that was never set changes nothing", () => {
  const store = openStore();
  store.setBudget("food", 0);
  expect(store.listBudgets()).toEqual([]);
  store.setBudget("home", 90000);
  store.setBudget("food", 0);
  expect(store.listBudgets()).toEqual([{ category: "home", cents: 90000 }]);
});
