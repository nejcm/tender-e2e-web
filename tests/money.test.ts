import { expect, test } from "bun:test";
import { formatAmount, formatMoney, parseAmount } from "../src/money";

test("amounts with a dot decimal and comma thousands separators", () => {
  expect(parseAmount("1,250.00")).toBe(125000);
  expect(parseAmount("1,250")).toBe(125000);
  expect(parseAmount("12.5")).toBe(1250);
  expect(parseAmount("3.50")).toBe(350);
});

test("amounts with a comma decimal and dot thousands separators", () => {
  expect(parseAmount("1.250,00")).toBe(125000);
  expect(parseAmount("1.250")).toBe(125000);
  expect(parseAmount("12,5")).toBe(1250);
  expect(parseAmount("3,50")).toBe(350);
});

test("plain amounts", () => {
  expect(parseAmount("1250")).toBe(125000);
  expect(parseAmount("1250,50")).toBe(125050);
  expect(parseAmount("0.99")).toBe(99);
});

test("a leading zero is not a thousands separator", () => {
  expect(parseAmount("0.001")).toBe(0);
  expect(parseAmount("0.123")).toBe(12);
});

test("text that is not a clean amount is refused", () => {
  for (const text of ["", "free", "1 250", "1,25,00", "1.25,00", "1,000.00,00", "12abc", "0", "0.00", "-5", "1.5.5"]) {
    expect(() => parseAmount(text)).toThrow("Amount must be a positive number");
  }
});

test("cents below a full unit keep two decimals and money gets a thousands separator", () => {
  expect(formatAmount(5)).toBe("0.05");
  expect(formatAmount(0)).toBe("0.00");
  expect(formatMoney(125000, "USD")).toBe("1,250.00 $");
  expect(formatMoney(5, "GBP")).toBe("0.05 £");
});
