import { addMonths } from "./months";
import { currencies, formatAmount, formatMoney } from "./money";
import type { Report, ReportRow } from "./report";
import type { Expense, Recurring } from "./store";

const row = (e: Expense, currency: string) =>
  `<tr><td>${Bun.escapeHTML(e.date)}</td><td>${Bun.escapeHTML(e.description)}</td><td>${Bun.escapeHTML(e.category)}</td><td class="n">${formatMoney(e.cents, currency)}</td>
<td><a href="/expenses/${e.id}/edit">Edit</a> <form method="post" action="/expenses/${e.id}/delete"><button>Delete</button></form></td></tr>`;

const recurringRow = (r: Recurring, currency: string) =>
  `<tr><td>${Bun.escapeHTML(r.start_date)}</td><td>${Bun.escapeHTML(r.description)}</td><td>${Bun.escapeHTML(r.category)}</td><td class="n">${formatMoney(r.cents, currency)}</td><td><form method="post" action="/recurring/${r.id}/delete"><button>Stop</button></form></td></tr>`;

const categoryRows = (expenses: Expense[], currency: string) => {
  const totals = new Map<string, number>();
  for (const { category, cents } of expenses) {
    totals.set(category, (totals.get(category) ?? 0) + cents);
  }
  const largest = Math.max(1, ...totals.values());
  return [...totals]
    .sort((a, b) => b[1] - a[1])
    .map(([category, cents]) => `<tr><td>${Bun.escapeHTML(category)}</td><td class="n">${formatMoney(cents, currency)}</td><td class="bar"><span style="width: ${Math.round((cents / largest) * 100)}%"></span></td></tr>`)
    .join("\n");
};

const monthNav = (month?: string) =>
  month
    ? `<nav><a href="/?m=${addMonths(month, -1)}">Previous</a> ${month} <a href="/?m=${addMonths(month, 1)}">Next</a> <a href="/">All</a></nav>\n`
    : "";

const warning = (over: ReportRow[], thisMonth: string, currency: string) =>
  over.length === 0
    ? ""
    : `<section class="warn"><p>Over budget in ${thisMonth}:</p><ul>${over
        .map((r) => `<li>${Bun.escapeHTML(r.category)}: ${formatMoney(r.overCents, currency)} over (spent ${formatMoney(r.cents, currency)} of ${formatMoney(r.budgetCents ?? 0, currency)})</li>`)
        .join("")}</ul></section>\n`;

// The main page: the expense list for a month (or all months), category totals, budget warnings and recurring items.
export const page = (
  expenses: Expense[],
  total: number,
  currency: string,
  month?: string,
  edit?: Expense,
  plan: { thisMonth: string; over: ReportRow[]; recurring: Recurring[] },
) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pocketbook</title>
<style>
body { font: 16px/1.5 system-ui; max-width: 48rem; margin: 2rem auto; padding: 0 1rem }
table { width: 100%; border-collapse: collapse }
td, th { padding: .4rem; border-bottom: 1px solid #ddd; text-align: left }
td form { display: inline }
.n { text-align: right; font-variant-numeric: tabular-nums }
.bar { width: 50% }
.bar span { display: block; height: .8em; background: #4a90d9 }
.warn { color: #a40 }
</style>
</head>
<body>
<h1>Pocketbook</h1>
${warning(plan.over, plan.thisMonth, currency)}<form method="post" action="${edit ? `/expenses/${edit.id}/edit` : "/expenses"}">
<input name="date" type="date" required aria-label="Date" value="${Bun.escapeHTML(edit?.date ?? "")}">
<input name="description" required placeholder="Description" aria-label="Description" value="${Bun.escapeHTML(edit?.description ?? "")}">
<input name="category" required placeholder="Category" aria-label="Category" value="${Bun.escapeHTML(edit?.category ?? "")}">
<input name="amount" required placeholder="0.00" aria-label="Amount" value="${edit ? formatAmount(edit.cents) : ""}">
${edit ? '<button>Save</button> <a href="/">Cancel</a>' : "<button>Add</button>"}
</form>
${monthNav(month)}<table>
<thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="n">Amount</th><th></th></tr></thead>
<tbody>${expenses.map((e) => row(e, currency)).join("\n")}</tbody>
<tfoot><tr><th colspan="3">Total</th><th class="n">${formatMoney(total, currency)}</th><th>(${expenses.length} ${expenses.length === 1 ? "expense" : "expenses"})</th></tr></tfoot>
</table>
<table>
<caption>Totals by category</caption>
<thead><tr><th>Category</th><th class="n">Total</th><th></th></tr></thead>
<tbody>${categoryRows(expenses, currency)}</tbody>
</table>
<p><a href="/expenses.csv">Download CSV</a> · <a href="/reports/${plan.thisMonth}">Report for ${plan.thisMonth}</a></p>
<h2>Recurring</h2>
<form method="post" action="/recurring">
<input name="date" type="date" required aria-label="Start date">
<input name="description" required placeholder="Description" aria-label="Description">
<input name="category" required placeholder="Category" aria-label="Category">
<input name="amount" required placeholder="0.00" aria-label="Amount">
<button>Add recurring</button>
</form>
<table>
<thead><tr><th>Starts</th><th>Description</th><th>Category</th><th class="n">Amount</th><th></th></tr></thead>
<tbody>${plan.recurring.map((r) => recurringRow(r, currency)).join("\n")}</tbody>
</table>
<form method="post" action="/settings/currency">
<label>Currency <select name="currency">${currencies.map((c) => `<option${c === currency ? " selected" : ""}>${c}</option>`).join("")}</select></label>
<button>Save</button>
</form>
</body>
</html>`;

// The monthly report page: per-category spend, previous month and budget, with links to neighbouring months.
export const reportPage = (r: Report, currency: string) => {
  const money = (cents: number | null) => (cents === null ? "" : formatMoney(cents, currency));
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pocketbook report ${r.month}</title>
<style>
body { font: 16px/1.5 system-ui; max-width: 48rem; margin: 2rem auto; padding: 0 1rem }
table { width: 100%; border-collapse: collapse }
td, th { padding: .4rem; border-bottom: 1px solid #ddd; text-align: left }
td form { display: inline }
.n { text-align: right; font-variant-numeric: tabular-nums }
.warn { color: #a40 }
</style>
</head>
<body>
<h1>Report ${r.month}</h1>
<p><a href="/">Pocketbook</a> · <a href="/reports/${r.previousMonth}">Previous: ${r.previousMonth}</a> · <a href="/reports/${addMonths(r.month, 1)}">Next: ${addMonths(r.month, 1)}</a></p>
<table>
<thead><tr><th>Category</th><th class="n">Spent</th><th class="n">${r.previousMonth}</th><th class="n">Budget</th><th>Over budget</th></tr></thead>
<tbody>${r.rows
    .map(
      (x) =>
        `<tr><td>${Bun.escapeHTML(x.category)}</td><td class="n">${money(x.cents)}</td><td class="n">${money(x.previousCents)}</td><td class="n">${money(x.budgetCents)}</td><td class="warn">${x.overCents > 0 ? money(x.overCents) : ""}</td></tr>`,
    )
    .join("\n")}</tbody>
<tfoot><tr><th>Total</th><th class="n">${money(r.cents)}</th><th class="n">${money(r.previousCents)}</th><th class="n">${money(r.budgetCents)}</th><th></th></tr></tfoot>
</table>
<h2>Budget</h2>
<form method="post" action="/budgets">
<input type="hidden" name="month" value="${r.month}">
<input name="category" required placeholder="Category" aria-label="Category">
<input name="amount" required placeholder="0.00 (0 clears)" aria-label="Monthly budget">
<button>Set budget</button>
</form>
</body>
</html>`;
};
