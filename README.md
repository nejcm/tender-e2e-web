# Pocketbook

Small expense tracker: Bun, SQLite, server-rendered HTML, no dependencies. (Throwaway repo for end-to-end tests of tender.)

- Run: `bun src/server.ts` (`PORT`, default 3000; `DB`, default `pocketbook.db`)
- Test: `bun test`

`src/money.ts` parses and formats amounts (stored in cents), `src/store.ts` is the SQLite store, `src/server.ts` the routes, `src/page.ts` the HTML page. `src/math.ts` holds number helpers.

Soak check (200 `GET /` requests): average response time 0.07 ms.
