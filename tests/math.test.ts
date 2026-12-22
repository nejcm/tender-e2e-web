import { expect, test } from "bun:test";
import { add, clamp, divide, multiply, subtract } from "../src/math";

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

test("clamp", () => {
  expect(clamp(5, 0, 10)).toBe(5);
  expect(clamp(-5, 0, 10)).toBe(0);
  expect(clamp(15, 0, 10)).toBe(10);
  expect(clamp(0, 0, 10)).toBe(0);
  expect(clamp(10, 0, 10)).toBe(10);
  expect(clamp(-15, -10, -5)).toBe(-10);
});
