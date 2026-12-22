const dotDecimal = /^(?:[1-9]\d{0,2}(?:,\d{3})+|\d+)(?:\.\d{1,2})?$|^0\.\d+$/;
const commaDecimal = /^(?:[1-9]\d{0,2}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/;

export const parseAmount = (text: string) => {
  let normalized: string;
  if (dotDecimal.test(text)) normalized = text.replaceAll(",", "");
  else if (commaDecimal.test(text)) normalized = text.replaceAll(".", "").replace(",", ".");
  else throw new Error("Amount must be a positive number");
  const n = Number(normalized);
  if (n <= 0) throw new Error("Amount must be a positive number");
  return Math.round(n * 100);
};

export const formatAmount = (cents: number) => (cents / 100).toFixed(2);

export const currencies = ["EUR", "USD", "GBP"] as const;
export const defaultCurrency = "EUR";

export const formatMoney = (cents: number, currency: string) => {
  const symbol = new Intl.NumberFormat("en", { style: "currency", currency }).formatToParts(0).find((p) => p.type === "currency")?.value ?? currency;
  return `${new Intl.NumberFormat("en", { minimumFractionDigits: 2 }).format(cents / 100)} ${symbol}`;
};
