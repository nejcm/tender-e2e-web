import { expect, test } from "bun:test";
import { add, average, divide, multiply, subtract, sum } from "../src/math";

test("add", () => expect(add(2, 3)).toBe(5));
test("multiply", () => expect(multiply(2, 3)).toBe(6));
test("subtract", () => expect(subtract(5, 3)).toBe(2));

test("divide", () => {
  expect(divide(6, 3)).toBe(2);
  expect(divide(1, 2)).toBe(0.5);
  expect(divide(0, 5)).toBe(0);
});

test("divide throws on division by zero", () => {
  expect(() => divide(1, 0)).toThrow("Division by zero");
  expect(() => divide(0, 0)).toThrow("Division by zero");
  expect(() => divide(1, -0)).toThrow("Division by zero");
});

test("sum", () => {
  expect(sum([-1, 2, 3])).toBe(4);
  expect(sum([])).toBe(0);
});

test("average", () => {
  expect(average([-1, 2, 3, 6])).toBe(2.5);
  expect(average([])).toBe(0);
});
