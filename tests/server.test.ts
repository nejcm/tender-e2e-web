import { expect, test } from "bun:test";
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
  expect(await (await get("/")).text()).toContain('Total</th><th class="n">3.50');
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
