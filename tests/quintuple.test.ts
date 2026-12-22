import { expect, test } from "bun:test";
import { quintuple } from "../src/quintuple";

test("quintuple", () => {
  expect(quintuple(2)).toBe(10);
  expect(quintuple(0)).toBe(0);
  expect(quintuple(-3)).toBe(-15);
  expect(quintuple(1.5)).toBe(7.5);
});
