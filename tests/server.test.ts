import { expect, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { handler } from "../src/server";
import { openStore } from "../src/store";

const app = () => {
  const h = handler(openStore());
  return {
    get: (path: string) => h(new Request(`http://x${path}`)),
    post: (path: string, form: Record<string, string> = {}) => h(new Request(`http://x${path}`, { method: "POST", body: new URLSearchParams(form) })),
  };
};
const coffee = { date: "2026-12-01", description: "Coffee", category: "food", amount: "3.50" };

test("an added expense is listed with the total", async () => {
  const { get, post } = app();
  expect((await post("/expenses", coffee)).status).toBe(303);
  expect(await (await get("/api/expenses")).json()).toEqual([{ id: 1, date: "2026-12-01", description: "Coffee", category: "food", cents: 350 }]);
  expect(await (await get("/")).text()).toContain('Total</th><th class="n">3.50 €');
});

test("amounts default to euros and can be switched on the page", async () => {
  const { get, post } = app();
  await post("/expenses", coffee);
  expect(await (await get("/")).text()).toContain('<option selected>EUR</option>');
  expect((await post("/settings/currency", { currency: "USD" })).status).toBe(303);
  const html = await (await get("/")).text();
  expect(html).toContain('<option selected>USD</option>');
  expect(html.indexOf("<select")).toBeGreaterThan(html.indexOf("Download CSV"));
  expect(html).toContain('class="n">3.50 $</td>');
  expect(html).toContain('Total</th><th class="n">3.50 $');
  await post("/settings/currency", { currency: "GBP" });
  expect(await (await get("/")).text()).toContain('<option selected>GBP</option>');
});

test("the chosen currency survives a restart", async () => {
  const file = join(mkdtempSync(join(tmpdir(), "pocketbook-")), "test.db");
  const first = handler(openStore(file));
  await first(new Request("http://x/settings/currency", { method: "POST", body: new URLSearchParams({ currency: "USD" }) }));
  const restarted = handler(openStore(file));
  expect(await (await restarted(new Request("http://x/"))).text()).toContain('<option selected>USD</option>');
});

test("an unknown currency is refused", async () => {
  const { get, post } = app();
  expect((await post("/settings/currency", { currency: "XXX" })).status).toBe(400);
  expect(await (await get("/")).text()).toContain('<option selected>EUR</option>');
});

test("a bad amount is refused", async () => {
  const { post } = app();
  expect((await post("/expenses", { ...coffee, amount: "free" })).status).toBe(400);
});

test("a deleted expense is gone", async () => {
  const { get, post } = app();
  await post("/expenses", coffee);
  await post("/expenses/1/delete");
  expect(await (await get("/api/expenses")).json()).toEqual([]);
});

test("expenses can be exported as semicolon-delimited CSV", async () => {
  const { get, post } = app();
  expect(await (await get("/expenses.csv")).text()).toBe("date;description;category;amount\n");

  await post("/expenses", coffee);
  await post("/expenses", { date: "2026-12-02", description: "Lunch; dinner", category: "food;drink", amount: "12.5" });
  await post("/expenses", { date: "2026-12-03", description: 'Coffee "large"', category: "food", amount: "4" });
  await post("/expenses", { date: "2026-12-04", description: "Bread, butter\nmilk", category: "groceries", amount: "5.25" });

  const res = await get("/expenses.csv");
  expect(res.status).toBe(200);
  expect(res.headers.get("content-type")).toBe("text/csv; charset=utf-8");
  expect(res.headers.get("content-disposition")).toBe('attachment; filename="expenses.csv"');
  expect(await res.text()).toBe(
    'date;description;category;amount\n2026-12-04;"Bread, butter\nmilk";groceries;5.25\n2026-12-03;"Coffee ""large""";food;4.00\n2026-12-02;"Lunch; dinner";"food;drink";12.50\n2026-12-01;Coffee;food;3.50\n',
  );
  expect(await (await get("/")).text()).toContain('<a href="/expenses.csv">Download CSV</a>');
});

test("a category with no cents gets an empty bar, not NaN", async () => {
  const { get, post } = app();
  await post("/expenses", { ...coffee, amount: "0.001" });
  const html = await (await get("/")).text();
  expect(html).toContain('<td class="bar"><span style="width: 0%"></span></td>');
  expect(html).not.toContain("NaN");
});

test("category totals follow the list, largest first", async () => {
  const { get, post } = app();
  await post("/expenses", coffee);
  await post("/expenses", { ...coffee, amount: "6.75" });
  await post("/expenses", { ...coffee, category: "bus & rail", amount: "9" });
  await post("/settings/currency", { currency: "USD" });

  const html = await (await get("/")).text();
  const summary = html.split("</table>")[1];
  expect(summary).toContain("<caption>Totals by category</caption>");
  expect(summary).toContain(
    '<tbody><tr><td>food</td><td class="n">10.25 $</td><td class="bar"><span style="width: 100%"></span></td></tr>\n<tr><td>bus &amp; rail</td><td class="n">9.00 $</td><td class="bar"><span style="width: 88%"></span></td></tr></tbody>',
  );
});
