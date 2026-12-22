import { expect, test } from "bun:test";
import { farewell } from "../src/farewell";

test("farewell", () => {
  expect(farewell("Alice")).toBe("Bye, Alice");
  expect(farewell("Bob Smith")).toBe("Bye, Bob Smith");
  expect(farewell("")).toBe("Bye, ");
});
