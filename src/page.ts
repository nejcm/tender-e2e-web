import { currencies, formatAmount, formatMoney } from "./money";
import type { Expense } from "./store";

const row = (e: Expense, currency: string) =>
  `<tr><td>${Bun.escapeHTML(e.date)}</td><td>${Bun.escapeHTML(e.description)}</td><td>${Bun.escapeHTML(e.category)}</td><td class="n">${formatMoney(e.cents, currency)}</td>
<td><a href="/expenses/${e.id}/edit">Edit</a> <form method="post" action="/expenses/${e.id}/delete"><button>Delete</button></form></td></tr>`;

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

const shiftMonth = (month: string, delta: number) => {
  const [y, m] = month.split("-").map(Number);
  const total = y * 12 + (m - 1) + delta;
  const ny = Math.floor(total / 12);
  const nm = (((total % 12) + 12) % 12) + 1;
  return `${String(ny).padStart(4, "0")}-${String(nm).padStart(2, "0")}`;
};

const monthNav = (month?: string) =>
  month
    ? `<nav><a href="/?m=${shiftMonth(month, -1)}">Previous</a> ${month} <a href="/?m=${shiftMonth(month, 1)}">Next</a> <a href="/">All</a></nav>\n`
    : "";

export const page = (expenses: Expense[], total: number, currency: string, month?: string, edit?: Expense) => `<!doctype html>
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
</style>
</head>
<body>
<h1>Pocketbook</h1>
<form method="post" action="${edit ? `/expenses/${edit.id}/edit` : "/expenses"}">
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
<p><a href="/expenses.csv">Download CSV</a></p>
<form method="post" action="/settings/currency">
<label>Currency <select name="currency">${currencies.map((c) => `<option${c === currency ? " selected" : ""}>${c}</option>`).join("")}</select></label>
<button>Save</button>
</form>
</body>
</html>`;
