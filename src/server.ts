import { addMonths, isDate, isMonth, todayIso } from "./months";
import { currencies, formatAmount, parseAmount } from "./money";
import { page, reportPage } from "./page";
import { monthReport, type Report } from "./report";
import { openStore, type Expense, type Store } from "./store";

const seeOther = (location = "/") => new Response(null, { status: 303, headers: { location } });
const parseMonth = (v: string | null) => (v && /^\d{4}-(0[1-9]|1[0-2])$/.test(v) ? v : undefined);
const csvCell = (value: string) => (/[;,"\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value);
const expensesCsv = (expenses: Expense[]) =>
  ["date;description;category;amount", ...expenses.map((e) => [e.date, e.description, e.category, formatAmount(e.cents)].map(csvCell).join(";"))].join("\n") + "\n";
const html = (body: string) => new Response(body, { headers: { "content-type": "text/html; charset=utf-8" } });
const json = (body: unknown, status = 200) => Response.json(body, { status });

class BadInput extends Error {}

const parseOrBad = (text: string) => {
  try {
    return parseAmount(text);
  } catch (e) {
    throw new BadInput((e as Error).message);
  }
};

// Form or JSON body as trimmed strings.
const fields = async (req: Request): Promise<Record<string, string>> => {
  let raw: Record<string, unknown>;
  if (req.headers.get("content-type")?.includes("application/json")) {
    try {
      raw = (await req.json()) as Record<string, unknown>;
    } catch {
      throw new BadInput("Body must be JSON");
    }
  } else {
    raw = Object.fromEntries((await req.formData()).entries());
  }
  return Object.fromEntries(Object.entries(raw ?? {}).map(([k, v]) => [k, String(v ?? "").trim()]));
};

const recurringFrom = (f: Record<string, string>) => {
  if (!f.description || !f.category) throw new BadInput("Missing field");
  if (!isDate(f.date ?? "")) throw new BadInput("Date must be YYYY-MM-DD");
  return { description: f.description, category: f.category, start_date: f.date, cents: parseOrBad(f.amount ?? "") };
};

// An empty amount or 0 clears the budget.
const budgetFrom = (f: Record<string, string>) => {
  if (!f.category) throw new BadInput("Missing field");
  if (f.amount === undefined) throw new BadInput("Missing field");
  return { category: f.category, cents: f.amount === "" || Number(f.amount) === 0 ? 0 : parseOrBad(f.amount) };
};

const reportFor = (store: Store, month: string): Report =>
  monthReport(month, store.spendByCategory(month), store.spendByCategory(addMonths(month, -1)), store.listBudgets());

// Builds the request handler over a store; `now` supplies the clock for "today".
export const handler = (store: Store, now: () => Date = () => new Date()) => async (req: Request) => {
  const url = new URL(req.url);
  const { pathname } = url;
  const month = parseMonth(url.searchParams.get("m"));
  const edit = pathname.match(/^\/expenses\/(\d+)\/edit$/);
  const isGet = req.method === "GET";
  const today = todayIso(now());
  if (isGet) store.materialize(today);
  const api = pathname.startsWith("/api/");
  try {
    if (isGet && (pathname === "/" || edit)) {
      const expenses = store.list(month);
      const expense = edit ? expenses.find((e) => e.id === Number(edit[1])) : undefined;
      if (edit && !expense) return new Response("Not found", { status: 404 });
      const thisMonth = today.slice(0, 7);
      const plan = { thisMonth, over: reportFor(store, thisMonth).rows.filter((r) => r.overCents > 0), recurring: store.listRecurring() };
      return html(page(expenses, store.total(month), store.currency(), month, expense, plan));
    }
    if (req.method === "POST" && pathname === "/settings/currency") {
      const code = String((await req.formData()).get("currency") ?? "");
      if (!(currencies as readonly string[]).includes(code)) return new Response("Unknown currency", { status: 400 });
      store.setCurrency(code);
      return seeOther();
    }
    if (isGet && pathname === "/api/expenses") return json(store.list(month));
    if (isGet && pathname === "/expenses.csv") {
      return new Response(expensesCsv(store.list()), {
        headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="expenses.csv"' },
      });
    }
    if (req.method === "POST" && (pathname === "/expenses" || edit)) {
      const f = await req.formData();
      const text = (k: string) => String(f.get(k) ?? "").trim();
      if (!text("date") || !text("description") || !text("category")) return new Response("Missing field", { status: 400 });
      if (!isDate(text("date"))) return new Response("Date must be YYYY-MM-DD", { status: 400 });
      try {
        const expense = { date: text("date"), description: text("description"), category: text("category"), cents: parseAmount(text("amount")) };
        if (edit) {
          if (!store.update(Number(edit[1]), expense)) return new Response("Not found", { status: 404 });
        } else {
          store.add(expense);
        }
      } catch (e) {
        return new Response((e as Error).message, { status: 400 });
      }
      return seeOther();
    }
    const del = pathname.match(/^\/expenses\/(\d+)\/delete$/);
    if (req.method === "POST" && del) {
      store.remove(Number(del[1]));
      return seeOther();
    }

    // Budgets, recurring expenses and reports
    const report = pathname.match(/^\/(?:api\/)?reports\/([^/]+)$/);
    if (isGet && report) {
      if (!isMonth(report[1])) return api ? json({ error: "Month must be YYYY-MM" }, 400) : new Response("Not found", { status: 404 });
      const r = reportFor(store, report[1]);
      return api ? json(r) : html(reportPage(r, store.currency()));
    }
    if (isGet && pathname === "/api/budgets") return json(store.listBudgets());
    if (isGet && pathname === "/api/recurring") return json(store.listRecurring());
    if (req.method === "POST" && (pathname === "/budgets" || pathname === "/api/budgets")) {
      const f = await fields(req);
      const b = budgetFrom(f);
      store.setBudget(b.category, b.cents);
      if (!api) return seeOther(isMonth(f.month ?? "") ? `/reports/${f.month}` : "/");
      return json(b);
    }
    if (req.method === "POST" && pathname === "/recurring") {
      store.addRecurring(recurringFrom(await fields(req)));
      return seeOther();
    }
    if (req.method === "POST" && pathname === "/api/recurring") return json(store.addRecurring(recurringFrom(await fields(req))), 201);
    const recurringDel = pathname.match(/^\/(?:api\/)?recurring\/(\d+)(?:\/delete)?$/);
    if (recurringDel && ((req.method === "POST" && !api) || (req.method === "DELETE" && api))) {
      if (!store.removeRecurring(Number(recurringDel[1]))) return api ? json({ error: "Not found" }, 404) : new Response("Not found", { status: 404 });
      return api ? new Response(null, { status: 204 }) : seeOther();
    }
  } catch (e) {
    if (e instanceof BadInput) return api ? json({ error: e.message }, 400) : new Response(e.message, { status: 400 });
    throw e;
  }
  return api ? json({ error: "Not found" }, 404) : new Response("Not found", { status: 404 });
};

if (import.meta.main) {
  const store = openStore(process.env.DB ?? "pocketbook.db");
  store.materialize(todayIso(new Date()));
  const server = Bun.serve({ port: Number(process.env.PORT ?? 3000), fetch: handler(store) });
  console.log(`Pocketbook on ${server.url}`);
}
