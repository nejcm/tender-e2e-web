import { addMonths } from "./months";
import type { Budget, Spend } from "./store";

export type ReportRow = { category: string; cents: number; previousCents: number; budgetCents: number | null; overCents: number };
export type Report = { month: string; previousMonth: string; cents: number; previousCents: number; budgetCents: number | null; rows: ReportRow[] };

// Builds a month's report: totals, and per-category rows sorted by spend (ties by name) with the previous month and budgets.
export const monthReport = (month: string, current: Spend[], previous: Spend[], budgets: Budget[]): Report => {
  const sum = (xs: Spend[]) => xs.reduce((n, x) => n + x.cents, 0);
  const of = (xs: Spend[], category: string) => xs.find((x) => x.category === category)?.cents ?? 0;
  const categories = [...new Set([...current, ...previous, ...budgets].map((x) => x.category))];
  const rows = categories
    .map((category) => {
      const cents = of(current, category);
      const budgetCents = budgets.find((b) => b.category === category)?.cents ?? null;
      return { category, cents, previousCents: of(previous, category), budgetCents, overCents: budgetCents === null ? 0 : Math.max(0, cents - budgetCents) };
    })
    .sort((a, b) => b.cents - a.cents || a.category.localeCompare(b.category));
  return {
    month,
    previousMonth: addMonths(month, -1),
    cents: sum(current),
    previousCents: sum(previous),
    budgetCents: budgets.length ? sum(budgets) : null,
    rows,
  };
};
