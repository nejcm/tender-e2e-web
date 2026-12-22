import { expect, test } from "bun:test";
import { slugify, uniqueSlug } from "../src/slug";

test("slugify lowercases and joins word runs with one dash", () => {
  expect(slugify("Hello World")).toBe("hello-world");
  expect(slugify("a   b -- c")).toBe("a-b-c");
});

test("slugify trims dashes at the ends", () => {
  expect(slugify("  --Hi!!  ")).toBe("hi");
});

test("slugify keeps digits", () => {
  expect(slugify("Item 42")).toBe("item-42");
});

test("slugify returns empty string when nothing is left", () => {
  expect(slugify("!!!")).toBe("");
  expect(slugify("")).toBe("");
});

test("slugify leaves a clean slug unchanged", () => {
  expect(slugify("already-clean")).toBe("already-clean");
});

test("uniqueSlug returns the base when it is free", () => {
  expect(uniqueSlug("Hello World", new Set())).toBe("hello-world");
});

test("uniqueSlug appends -2 when the base is taken", () => {
  expect(uniqueSlug("Hello World", new Set(["hello-world"]))).toBe("hello-world-2");
});

test("uniqueSlug skips taken suffixes", () => {
  const taken = new Set(["hello-world", "hello-world-2", "hello-world-3"]);
  expect(uniqueSlug("Hello World", taken)).toBe("hello-world-4");
});

test("uniqueSlug checks the slugified input against taken", () => {
  expect(uniqueSlug("  Hi!  ", new Set(["hi"]))).toBe("hi-2");
});

test("uniqueSlug fills the first free suffix after a gap", () => {
  expect(uniqueSlug("hello", new Set(["hello", "hello-2", "hello-4"]))).toBe("hello-3");
});
