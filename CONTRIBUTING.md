Questions? Open an issue first.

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
- `src/store.ts` — SQLite schema (`expenses`, `settings`) and database queries.
- `src/page.ts` — Server-rendered HTML page, category totals, and month navigation.
- `src/money.ts` — Amount parsing (stored as integer cents), supported currencies, and formatting.
- `src/math.ts` — Number helper functions.
- `tests/server.test.ts` — Integration tests for routes, HTML output, CSV export, and persistence.
- `tests/math.test.ts` — Unit tests for `src/math.ts`.
