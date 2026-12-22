export const parseAmount = (text: string) => {
  const n = parseFloat(text);
  if (!Number.isFinite(n) || n <= 0) throw new Error("Amount must be a positive number");
  return Math.round(n * 100);
};

export const formatAmount = (cents: number) => (cents / 100).toFixed(2);

export const currencies = ["EUR", "USD", "GBP"] as const;
export const defaultCurrency = "EUR";

export const formatMoney = (cents: number, currency: string) => {
  const symbol = new Intl.NumberFormat("en", { style: "currency", currency }).formatToParts(0).find((p) => p.type === "currency")?.value ?? currency;
  return `${new Intl.NumberFormat("en", { minimumFractionDigits: 2 }).format(cents / 100)} ${symbol}`;
};
