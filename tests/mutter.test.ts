import { expect, test } from "bun:test";
import { mutter } from "../src/mutter";

test("mutter lowercases and appends ellipsis", () => {
  expect(mutter("Hello World")).toBe("hello world...");
  expect(mutter("SHOUTING")).toBe("shouting...");
});

test("mutter handles already lowercase and empty strings", () => {
  expect(mutter("quiet")).toBe("quiet...");
  expect(mutter("")).toBe("...");
});

test("mutter handles Unicode and existing punctuation", () => {
  expect(mutter("ÉCLAIR!")).toBe("éclair!...");
  expect(mutter("Wait...")).toBe("wait......");
});
