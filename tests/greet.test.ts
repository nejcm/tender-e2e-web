import { expect, test } from "bun:test";
import { greet } from "../src/greet";

test("greet", () => {
  expect(greet("Alice")).toBe("Welcome, Alice!");
  expect(greet("world")).toBe("Welcome, world!");
  expect(greet("")).toBe("Welcome, !");
});
