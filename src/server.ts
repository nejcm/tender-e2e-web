import { currencies, formatAmount, parseAmount } from "./money";
import { page } from "./page";
import { openStore, type Expense, type Store } from "./store";

const seeOther = () => new Response(null, { status: 303, headers: { location: "/" } });
const parseMonth = (v: string | null) => (v && /^\d{4}-(0[1-9]|1[0-2])$/.test(v) ? v : undefined);
const csvCell = (value: string) => (/[;,"\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value);
const expensesCsv = (expenses: Expense[]) =>
  ["date;description;category;amount", ...expenses.map((e) => [e.date, e.description, e.category, formatAmount(e.cents)].map(csvCell).join(";"))].join("\n") + "\n";

export const handler = (store: Store) => async (req: Request) => {
  const url = new URL(req.url);
  const { pathname } = url;
  const month = parseMonth(url.searchParams.get("m"));
  const edit = pathname.match(/^\/expenses\/(\d+)\/edit$/);
  if (req.method === "GET" && (pathname === "/" || edit)) {
    const expenses = store.list(month);
    const expense = edit ? expenses.find((e) => e.id === Number(edit[1])) : undefined;
    if (edit && !expense) return new Response("Not found", { status: 404 });
    return new Response(page(expenses, store.total(month), store.currency(), month, expense), { headers: { "content-type": "text/html; charset=utf-8" } });
  }
  if (req.method === "POST" && pathname === "/settings/currency") {
    const code = String((await req.formData()).get("currency") ?? "");
    if (!(currencies as readonly string[]).includes(code)) return new Response("Unknown currency", { status: 400 });
    store.setCurrency(code);
    return seeOther();
  }
  if (req.method === "GET" && pathname === "/api/expenses") return Response.json(store.list(month));
  if (req.method === "GET" && pathname === "/expenses.csv") {
    return new Response(expensesCsv(store.list()), {
      headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="expenses.csv"' },
    });
  }
  if (req.method === "POST" && (pathname === "/expenses" || edit)) {
    const f = await req.formData();
    const text = (k: string) => String(f.get(k) ?? "").trim();
    if (!text("date") || !text("description") || !text("category")) return new Response("Missing field", { status: 400 });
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
  return new Response("Not found", { status: 404 });
};

if (import.meta.main) {
  const server = Bun.serve({ port: Number(process.env.PORT ?? 3000), fetch: handler(openStore(process.env.DB ?? "pocketbook.db")) });
  console.log(`Pocketbook on ${server.url}`);
}
