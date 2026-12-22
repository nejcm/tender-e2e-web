import { expect, test } from "bun:test";
import { isTen } from "../src/ten";

test("isTen", () => {
  expect(isTen(10)).toBe(true);
  expect(isTen(10.0)).toBe(true);
  expect(isTen(0)).toBe(false);
  expect(isTen(9)).toBe(false);
  expect(isTen(11)).toBe(false);
  expect(isTen(-10)).toBe(false);
  expect(isTen(10.5)).toBe(false);
  expect(isTen(Number.NaN)).toBe(false);
  expect(isTen(Number.POSITIVE_INFINITY)).toBe(false);
});
