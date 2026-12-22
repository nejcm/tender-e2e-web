import { expect, test } from "bun:test";
import { trimSpaces } from "../src/strings";

test("trimSpaces trims ASCII spaces", () => expect(trimSpaces("  a b  ")).toBe("a b"));
test("trimSpaces trims Unicode space separators", () => {
  expect(trimSpaces("\u00A0\u2003a\u3000")).toBe("a");
  expect(trimSpaces("\u202Fé\u00A0")).toBe("é");
  expect(trimSpaces("\u2028é\u2029")).toBe("é");
});
test("trimSpaces keeps non-space whitespace", () => expect(trimSpaces("\ta\n")).toBe("\ta\n"));
test("trimSpaces keeps inner spaces", () => expect(trimSpaces(" a\u00A0b ")).toBe("a\u00A0b"));
