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
  expect(await (await get("/")).text()).toContain('Total</th><th class="n">0.00 €</th><th>(0 expenses)</th>');
  expect((await post("/expenses", coffee)).status).toBe(303);
  expect(await (await get("/api/expenses")).json()).toEqual([{ id: 1, date: "2026-12-01", description: "Coffee", category: "food", cents: 350 }]);
  expect(await (await get("/")).text()).toContain('Total</th><th class="n">3.50 €</th><th>(1 expense)</th>');
  expect((await post("/expenses", { ...coffee, description: "Tea", amount: "2.00" })).status).toBe(303);
  expect(await (await get("/")).text()).toContain('Total</th><th class="n">5.50 €</th><th>(2 expenses)</th>');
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

test("expenses can be filtered by month with previous/next links", async () => {
  const { get, post } = app();
  await post("/expenses", { date: "2025-03-15", description: "Mar 2025", category: "misc", amount: "7.00" });
  await post("/expenses", { date: "2026-02-28", description: "Feb", category: "misc", amount: "10.00" });
  await post("/expenses", { date: "2026-03-01", description: "Mar A", category: "food", amount: "4.50" });
  await post("/expenses", { date: "2026-03-31", description: "Mar B", category: "food", amount: "5.50" });
  await post("/expenses", { date: "2026-04-01", description: "Apr", category: "misc", amount: "20.00" });

  const marHtml = await (await get("/?m=2026-03")).text();
  expect(marHtml).toContain("Mar A");
  expect(marHtml).toContain("Mar B");
  expect(marHtml).not.toContain("Mar 2025");
  expect(marHtml).not.toContain("Feb");
  expect(marHtml).not.toContain("Apr");
  expect(marHtml).toContain('Total</th><th class="n">10.00');
  expect(marHtml).toContain('<a href="/?m=2026-02">Previous</a>');
  expect(marHtml).toContain('<a href="/?m=2026-04">Next</a>');
  expect(marHtml).toContain('<a href="/">All</a>');

  const marApi = await (await get("/api/expenses?m=2026-03")).json();
  expect(marApi.map((e: { description: string }) => e.description)).toEqual(["Mar B", "Mar A"]);

  // Year boundaries
  const janHtml = await (await get("/?m=2026-01")).text();
  expect(janHtml).toContain('<a href="/?m=2025-12">Previous</a>');
  expect(janHtml).toContain('<a href="/?m=2026-02">Next</a>');
  expect(janHtml).toContain('Total</th><th class="n">0.00');

  const decHtml = await (await get("/?m=2026-12")).text();
  expect(decHtml).toContain('<a href="/?m=2026-11">Previous</a>');
  expect(decHtml).toContain('<a href="/?m=2027-01">Next</a>');

  // No month or invalid month shows everything
  for (const path of ["/", "/?m=", "/?m=2026-13", "/?m=invalid"]) {
    const html = await (await get(path)).text();
    expect(html).toContain("Mar 2025");
    expect(html).toContain("Mar A");
    expect(html).toContain("Apr");
    expect(html).toContain('Total</th><th class="n">47.00');
    expect(html).not.toContain("<nav>");
  }
});

test("month filter works with a few hundred rows", async () => {
  const store = openStore();
  const h = handler(store);
  const months = ["2026-01", "2026-02", "2026-03", "2026-04"];
  for (let i = 0; i < 300; i++) {
    const month = months[i % months.length];
    const day = String((i % 28) + 1).padStart(2, "0");
    store.add({ date: `${month}-${day}`, description: `Item ${i}`, category: "bulk", cents: 100 + (i % 10) });
  }

  const marRows = await (await h(new Request("http://x/api/expenses?m=2026-03"))).json();
  expect(marRows).toHaveLength(75);
  expect(marRows.every((e: { date: string }) => e.date.startsWith("2026-03-"))).toBe(true);

  const expectedMarTotal = marRows.reduce((sum: number, e: { cents: number }) => sum + e.cents, 0);
  const marHtml = await (await h(new Request("http://x/?m=2026-03"))).text();
  expect(marHtml).toContain(`Total</th><th class="n">${(expectedMarTotal / 100).toFixed(2)}`);
  expect((marHtml.match(/<tr><td>2026-03-/g) ?? []).length).toBe(75);
  expect(marHtml).not.toContain("<tr><td>2026-01-");
  expect(marHtml).not.toContain("<tr><td>2026-02-");
  expect(marHtml).not.toContain("<tr><td>2026-04-");

  const allRows = await (await h(new Request("http://x/api/expenses"))).json();
  expect(allRows).toHaveLength(300);
});

test("Edit preloads the selected expense and saves it in place", async () => {
  const { get, post } = app();
  await post("/expenses", coffee);
  await post("/expenses", { ...coffee, description: 'Tea "large" & milk' });
  const list = await (await get("/")).text();
  expect(list).toContain('href="/expenses/1/edit">Edit</a>');
  expect(list).toContain('href="/expenses/2/edit">Edit</a>');
  const path = "/expenses/2/edit";
  const html = await (await get(path)).text();
  expect(html).toContain('method="post" action="/expenses/2/edit"');
  expect(html).toContain('value="2026-12-01"');
  expect(html).toContain('value="Tea &quot;large&quot; &amp; milk"');
  expect(html).toContain('value="food"');
  expect(html).toContain('value="3.50"');
  const res = await post(path, { date: "2026-11-30", description: " Bus ", category: "travel", amount: "2.15" });
  expect(res.status).toBe(303);
  expect(res.headers.get("location")).toBe("/");
  expect(await (await get("/api/expenses")).json()).toEqual([
    { id: 1, date: coffee.date, description: "Coffee", category: "food", cents: 350 },
    { id: 2, date: "2026-11-30", description: "Bus", category: "travel", cents: 215 },
  ]);
  expect(await (await get("/")).text()).toContain('Total</th><th class="n">5.65');
  const november = await (await get("/?m=2026-11")).text();
  expect(november).toContain('href="/expenses/2/edit"');
  expect(november).toContain('<td>travel</td><td class="n">2.15 €</td>');
  expect(november).not.toContain("Coffee");
});

test("invalid edits leave the expense unchanged and missing IDs return 404", async () => {
  const { get, post } = app();
  await post("/expenses", coffee);
  const path = "/expenses/1/edit";
  for (const invalid of [{ date: "" }, { description: " " }, { category: "" }, { amount: "-1" }, { amount: "free" }]) {
    expect((await post(path, { ...coffee, ...invalid })).status).toBe(400);
  }
  expect(await (await get("/expenses.csv")).text()).toContain("2026-12-01;Coffee;food;3.50");
  await post("/expenses/1/delete");
  expect((await get(path)).status).toBe(404);
  expect((await post(path, coffee)).status).toBe(404);
  expect(await (await get("/api/expenses")).json()).toEqual([]);
});

test("markup in expense fields is listed as text", async () => {
  const { get, post } = app();
  await post("/expenses", { ...coffee, date: "<b>date</b>", description: '<script>alert("x")</script>', category: "<img src=x onerror=alert(1)> & 'co'" });
  const html = await (await get("/")).text();
  expect(html).toContain(
    "<tr><td>&lt;b&gt;date&lt;/b&gt;</td><td>&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;</td><td>&lt;img src=x onerror=alert(1)&gt; &amp; &#x27;co&#x27;</td>",
  );
  expect(html).not.toContain("<b>");
  expect(html).not.toContain("<script");
  expect(html).not.toContain("<img");
});

test("an amount with a thousands separator is stored in full", async () => {
  const { get, post } = app();
  expect((await post("/expenses", { ...coffee, description: "Rent", category: "home", amount: "1,250.00" })).status).toBe(303);
  expect(await (await get("/api/expenses")).json()).toEqual([{ id: 1, date: "2026-12-01", description: "Rent", category: "home", cents: 125000 }]);
  expect(await (await get("/")).text()).toContain('Total</th><th class="n">1,250.00 €');
});
