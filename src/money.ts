const dotDecimal = /^(?:[1-9]\d{0,2}(?:,\d{3})+|\d+)(?:\.\d{1,2})?$|^0\.\d+$/;
const commaDecimal = /^(?:[1-9]\d{0,2}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/;

// Parses a positive amount in either decimal style into integer cents; throws otherwise.
export const parseAmount = (text: string) => {
  let normalized: string;
  if (dotDecimal.test(text)) normalized = text.replaceAll(",", "");
  else if (commaDecimal.test(text)) normalized = text.replaceAll(".", "").replace(",", ".");
  else throw new Error("Amount must be a positive number");
  const n = Number(normalized);
  if (n <= 0) throw new Error("Amount must be a positive number");
  return Math.round(n * 100);
};

// Formats integer cents as a plain two-decimal amount, such as "12.50".
export const formatAmount = (cents: number) => (cents / 100).toFixed(2);

export const currencies = ["EUR", "USD", "GBP"] as const;
export const defaultCurrency = "EUR";

// Formats integer cents with a thousands separator and the currency symbol, such as "1,250.00 €".
export const formatMoney = (cents: number, currency: string) => {
  const symbol = new Intl.NumberFormat("en", { style: "currency", currency }).formatToParts(0).find((p) => p.type === "currency")?.value ?? currency;
  return `${new Intl.NumberFormat("en", { minimumFractionDigits: 2 }).format(cents / 100)} ${symbol}`;
};
