export const parseAmount = (text: string) => {
  const n = parseFloat(text);
  if (!Number.isFinite(n) || n <= 0) throw new Error("Amount must be a positive number");
  return Math.round(n * 100);
};

export const formatAmount = (cents: number) => (cents / 100).toFixed(2);
