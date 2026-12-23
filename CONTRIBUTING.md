Questions? Open an issue first.
Note un-A.
Note fix-A!
Note ctl-A!

# Contributing to Pocketbook

Pocketbook is a small, dependency-free expense tracker built with Bun, SQLite, and server-rendered HTML.

## Prerequisites

Install [Bun](https://bun.sh/). There are no npm dependencies to install.

## Running the app

```sh
bun start
```

This runs `bun src/server.ts` and listens on `http://localhost:3000` using `pocketbook.db` in the repo root.

Configure the port or database path with `PORT` and `DB`:

```sh
PORT=4000 DB=:memory: bun src/server.ts
```

## Running tests

```sh
bun test
```

Run a single test file by passing its path:

```sh
bun test tests/server.test.ts
```

CI runs `bun test` on every pull request and push to `main`.

## Project layout

- `src/server.ts` — HTTP routes, request validation, CSV export, and server entrypoint.
- `src/store.ts` — SQLite schema (`expenses`, `settings`, `budgets`, `recurring`) and database queries, including adding due recurring expenses.
- `src/page.ts` — Server-rendered HTML pages: the main page (category totals, month navigation, budget warnings, recurring items) and the monthly report.
- `src/months.ts` — Month and date helpers for budgets, recurring expenses and reports.
- `src/report.ts` — Monthly report: totals and per-category comparison with the previous month and budgets.
- `src/money.ts` — Amount parsing (stored as integer cents), supported currencies, and formatting.
- `src/math.ts` — Number helper functions.
- `tests/server.test.ts` — Integration tests for routes, HTML output, CSV export, and persistence.
- `tests/math.test.ts` — Unit tests for `src/math.ts`.
- `tests/recurring.test.ts` — Recurring expense catch-up against a SQLite file.
- `tests/report.test.ts` — Unit tests for the monthly report.
Note ctl-B.
Note ctl2-B.
Note fix-B.
Note un-B.
