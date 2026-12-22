import { expect, test } from "bun:test";
import { triple } from "../src/triple";

test("triple", () => {
  expect(triple(3)).toBe(9);
  expect(triple(0)).toBe(0);
  expect(triple(-2)).toBe(-6);
  expect(triple(1.5)).toBe(4.5);
});
