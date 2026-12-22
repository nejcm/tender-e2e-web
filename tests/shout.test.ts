import { expect, test } from "bun:test";
import { shout } from "../src/shout";

test("shout uppercases text and appends !", () => {
  expect(shout("hello")).toBe("HELLO!");
  expect(shout("Hello World")).toBe("HELLO WORLD!");
});

test("shout handles empty string, punctuation, and Unicode", () => {
  expect(shout("")).toBe("!");
  expect(shout("HI!")).toBe("HI!!");
  expect(shout("café 123")).toBe("CAFÉ 123!");
});
