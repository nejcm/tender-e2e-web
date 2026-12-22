import { expect, test } from "bun:test";
import { isOdd } from "../src/odd";

test("isOdd", () => {
  expect(isOdd(1)).toBe(true);
  expect(isOdd(3)).toBe(true);
  expect(isOdd(-3)).toBe(true);
  expect(isOdd(0)).toBe(false);
  expect(isOdd(2)).toBe(false);
  expect(isOdd(-4)).toBe(false);
});
