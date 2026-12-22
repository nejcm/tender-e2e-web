import { expect, test } from "bun:test";
import { isEven } from "../src/even";

test("isEven is true for even numbers", () => {
  expect(isEven(0)).toBe(true);
  expect(isEven(4)).toBe(true);
  expect(isEven(-2)).toBe(true);
});

test("isEven is false for odd numbers", () => {
  expect(isEven(3)).toBe(false);
  expect(isEven(-3)).toBe(false);
});

test("isEven is false for non-integers", () => {
  expect(isEven(2.5)).toBe(false);
  expect(isEven(NaN)).toBe(false);
  expect(isEven(Infinity)).toBe(false);
});
