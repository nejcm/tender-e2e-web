import { expect, test } from "bun:test";
import { add, divide, isEven, multiply, square, subtract } from "../src/math";

test("add", () => expect(add(2, 3)).toBe(5));
test("multiply", () => expect(multiply(2, 3)).toBe(6));
test("subtract", () => expect(subtract(5, 3)).toBe(2));
test("square", () => expect(square(-4)).toBe(16));
test("isEven", () => {
  expect(isEven(4)).toBe(true);
  expect(isEven(-2)).toBe(true);
  expect(isEven(0)).toBe(true);
  expect(isEven(3)).toBe(false);
  expect(isEven(-7)).toBe(false);
});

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
