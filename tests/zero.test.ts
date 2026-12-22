import { expect, test } from "bun:test";
import { isZero } from "../src/zero";

test("isZero is true for zero", () => {
  expect(isZero(0)).toBe(true);
  expect(isZero(-0)).toBe(true);
});

test("isZero is false for other numbers", () => {
  expect(isZero(1)).toBe(false);
  expect(isZero(-1)).toBe(false);
  expect(isZero(Number.MIN_VALUE)).toBe(false);
  expect(isZero(NaN)).toBe(false);
});
