import { expect, test } from "bun:test";
import { quadruple } from "../src/quadruple";

test("quadruple multiplies by four", () => {
  expect(quadruple(2)).toBe(8);
  expect(quadruple(0)).toBe(0);
  expect(quadruple(-3)).toBe(-12);
});

test("quadruple handles fractions", () => {
  expect(quadruple(0.25)).toBe(1);
});
