import { Database } from "bun:sqlite";
import { defaultCurrency } from "./money";

export type Expense = { id: number; date: string; description: string; category: string; cents: number };

export const openStore = (file = ":memory:") => {
  const db = new Database(file);
  db.run(`CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY,
    date TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    cents INTEGER NOT NULL
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`);
  return {
    currency: () => (db.query("SELECT value FROM settings WHERE key = 'currency'").get() as { value: string } | null)?.value ?? defaultCurrency,
    setCurrency: (code: string) => {
      db.query("INSERT INTO settings (key, value) VALUES ('currency', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(code);
    },
    add: (e: Omit<Expense, "id">) =>
      db.query("INSERT INTO expenses (date, description, category, cents) VALUES (?, ?, ?, ?) RETURNING *").get(e.date, e.description, e.category, e.cents) as Expense,
    update: (id: number, e: Omit<Expense, "id">) =>
      db.query("UPDATE expenses SET date = ?, description = ?, category = ?, cents = ? WHERE id = ?").run(e.date, e.description, e.category, e.cents, id).changes,
    list: (month?: string) =>
      (month
        ? db.query("SELECT * FROM expenses WHERE substr(date, 1, 7) = ? ORDER BY date DESC, id DESC").all(month)
        : db.query("SELECT * FROM expenses ORDER BY date DESC, id DESC").all()) as Expense[],
    remove: (id: number) => {
      db.query("DELETE FROM expenses WHERE id = ?").run(id);
    },
    total: (month?: string) =>
      ((month
        ? db.query("SELECT COALESCE(SUM(cents), 0) AS cents FROM expenses WHERE substr(date, 1, 7) = ?").get(month)
        : db.query("SELECT COALESCE(SUM(cents), 0) AS cents FROM expenses").get()) as { cents: number }).cents,
  };
};

export type Store = ReturnType<typeof openStore>;
