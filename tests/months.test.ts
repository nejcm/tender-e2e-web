import { expect, test } from "bun:test";
import { daysIn, isDate } from "../src/months";

test("a leap day exists only in leap years", () => {
  expect(daysIn("2026-02")).toBe(28);
  expect(daysIn("2028-02")).toBe(29);
  expect(isDate("2026-02-29")).toBe(false);
  expect(isDate("2028-02-29")).toBe(true);
});
