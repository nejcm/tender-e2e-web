# Pocketbook

Small expense tracker: Bun, SQLite, server-rendered HTML, no dependencies. (Throwaway repo for end-to-end tests of tender.)

CI: .github/workflows/ci.yml runs the tests on every pull request and on every push to `main`.

- Run: `bun src/server.ts` (`PORT`, default 3000; `DB`, default `pocketbook.db`)
- Test: `bun test`
- Needs Bun 1.3.2 or newer.

`src/money.ts` parses and formats amounts (stored in cents), `src/store.ts` is the SQLite store, `src/server.ts` the routes, `src/page.ts` the HTML page. `src/math.ts` holds number helpers.

Soak check (200 `GET /` requests): average response time 0.07 ms. It is a rough check, not a benchmark.

## Budgets, recurring expenses and reports

- Budgets: one monthly amount per category, for every month. The main page warns, with the amount over, for categories over budget this month. `0` clears a budget.
- Recurring expenses: a description, category, amount and start date. The item is added on the same day of each month from the start date; in a shorter month it lands on the last day. Missed months are added when the server starts and on each page or API read, once each. Stopping an item keeps the expenses already added. Stop one at any time. Past entries stay.
- Reports: `/reports/YYYY-MM` shows the month's total and per-category spend, compared with the month before and with budgets. Reports are read-only.
- Dates are `YYYY-MM-DD`. "Today" is the server's local date. Any other format is refused.

JSON API (all under `/api`):

- `GET /api/expenses`, `GET /api/budgets`, `GET /api/recurring`, `GET /api/reports/YYYY-MM`
- `POST /api/budgets` with `{"category", "amount"}` (`"0"` clears)
- `POST /api/recurring` with `{"description", "category", "date", "amount"}` (returns 201)
- `DELETE /api/recurring/:id` (204)

Amounts are sent as text (`"12.50"`); responses carry cents.

All amounts are in one currency; there is no conversion. Pick one and keep to it.
