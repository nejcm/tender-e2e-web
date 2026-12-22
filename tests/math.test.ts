import { expect, test } from "bun:test";
import { add, divide, multiply, roundB, subtract } from "../src/math";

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

test("roundB breaks ties toward the even integer", () => {
  expect(roundB(2.5)).toBe(2);
  expect(roundB(3.5)).toBe(4);
  expect(roundB(-2.5)).toBe(-2);
  expect(roundB(-3.5)).toBe(-4);
  expect(roundB(-0.5)).toBe(-0);
});

test("roundB rounds non-ties to the nearest integer", () => {
  expect(roundB(0.49999999999999994)).toBe(0);
  expect(roundB(0.5000000000000001)).toBe(1);
  expect(roundB(-1.6)).toBe(-2);
  expect(roundB(3)).toBe(3);
});
