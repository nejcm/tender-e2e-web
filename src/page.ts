import { currencies, formatMoney } from "./money";
import type { Expense } from "./store";

const row = (e: Expense, currency: string) =>
  `<tr><td>${e.date}</td><td>${e.description}</td><td>${e.category}</td><td class="n">${formatMoney(e.cents, currency)}</td>
<td><form method="post" action="/expenses/${e.id}/delete"><button>Delete</button></form></td></tr>`;

export const page = (expenses: Expense[], total: number, currency: string) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pocketbook</title>
<style>
body { font: 16px/1.5 system-ui; max-width: 48rem; margin: 2rem auto; padding: 0 1rem }
table { width: 100%; border-collapse: collapse }
td, th { padding: .4rem; border-bottom: 1px solid #ddd; text-align: left }
.n { text-align: right; font-variant-numeric: tabular-nums }
</style>
</head>
<body>
<h1>Pocketbook</h1>
<form method="post" action="/settings/currency">
<label>Currency <select name="currency">${currencies.map((c) => `<option${c === currency ? " selected" : ""}>${c}</option>`).join("")}</select></label>
<button>Save</button>
</form>
<form method="post" action="/expenses">
<input name="date" type="date" required aria-label="Date">
<input name="description" required placeholder="Description" aria-label="Description">
<input name="category" required placeholder="Category" aria-label="Category">
<input name="amount" required placeholder="0.00" aria-label="Amount">
<button>Add</button>
</form>
<table>
<thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="n">Amount</th><th></th></tr></thead>
<tbody>${expenses.map((e) => row(e, currency)).join("\n")}</tbody>
<tfoot><tr><th colspan="3">Total</th><th class="n">${formatMoney(total, currency)}</th><th></th></tr></tfoot>
</table>
<p><a href="/expenses.csv">Download CSV</a></p>
</body>
</html>`;
