import { expect, test } from "bun:test";
import { sum } from "../src/chunk";

test("sum", () => {
  expect(sum([1, 2, 3])).toBe(6);
  expect(sum([5])).toBe(5);
  expect(sum([1, -1, 0.5])).toBe(0.5);
});

test("sum of empty array is 0", () => expect(sum([])).toBe(0));
