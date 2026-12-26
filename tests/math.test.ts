import { expect, test } from "bun:test";
import { add, divide, multiply, roundHalfEven, square, subtract } from "../src/math";

test("add", () => expect(add(2, 3)).toBe(5));
test("multiply", () => expect(multiply(2, 3)).toBe(6));
test("subtract", () => expect(subtract(5, 3)).toBe(2));
test("square", () => expect(square(-4)).toBe(16));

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

test("roundHalfEven rounds non-ties to the nearest integer", () => {
  expect(roundHalfEven(2.4)).toBe(2);
  expect(roundHalfEven(2.6)).toBe(3);
  expect(roundHalfEven(-2.6)).toBe(-3);
  expect(roundHalfEven(2.0000001)).toBe(2);
});

test("roundHalfEven sends exact halves to the even integer", () => {
  expect(roundHalfEven(0.5)).toBe(0);
  expect(roundHalfEven(1.5)).toBe(2);
  expect(roundHalfEven(2.5)).toBe(2);
  expect(roundHalfEven(3.5)).toBe(4);
  expect(roundHalfEven(-2.5)).toBe(-2);
  expect(roundHalfEven(-3.5)).toBe(-4);
});

test("roundHalfEven keeps integers and zero", () => {
  expect(roundHalfEven(0)).toBe(0);
  expect(roundHalfEven(7)).toBe(7);
  expect(roundHalfEven(-7)).toBe(-7);
});
