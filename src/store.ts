import { Database } from "bun:sqlite";
import { defaultCurrency } from "./money";
import { addMonths, dueDate, monthOf } from "./months";

export type Expense = { id: number; date: string; description: string; category: string; cents: number };
export type Budget = { category: string; cents: number };
export type Spend = { category: string; cents: number };
export type Recurring = { id: number; description: string; category: string; cents: number; start_date: string; last_month: string | null };

// Opens or creates the SQLite database at `file` (in memory by default) and returns the store's queries.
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
  db.run(`CREATE TABLE IF NOT EXISTS budgets (
    category TEXT PRIMARY KEY,
    cents INTEGER NOT NULL
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS recurring (
    id INTEGER PRIMARY KEY,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    cents INTEGER NOT NULL,
    start_date TEXT NOT NULL,
    last_month TEXT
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
    spendByCategory: (month: string) =>
      db.query("SELECT category, SUM(cents) AS cents FROM expenses WHERE substr(date, 1, 7) = ? GROUP BY category").all(month) as Spend[],
    listBudgets: () => db.query("SELECT category, cents FROM budgets ORDER BY category").all() as Budget[],
    // A budget of 0 clears it.
    setBudget: (category: string, cents: number) => {
      if (cents === 0) db.query("DELETE FROM budgets WHERE category = ?").run(category);
      else db.query("INSERT INTO budgets (category, cents) VALUES (?, ?) ON CONFLICT(category) DO UPDATE SET cents = excluded.cents").run(category, cents);
    },
    addRecurring: (r: Pick<Recurring, "description" | "category" | "cents" | "start_date">) =>
      db.query("INSERT INTO recurring (description, category, cents, start_date) VALUES (?, ?, ?, ?) RETURNING *").get(r.description, r.category, r.cents, r.start_date) as Recurring,
    listRecurring: () => db.query("SELECT * FROM recurring ORDER BY id").all() as Recurring[],
    removeRecurring: (id: number) => db.query("DELETE FROM recurring WHERE id = ?").run(id).changes > 0,
    // Adds every occurrence of each recurring item that is due on or before `today` (YYYY-MM-DD) and not yet added.
    // Each occurrence is recorded with its month in the same transaction, so it is added once.
    materialize: (today: string) =>
      db.transaction(() => {
        for (const r of db.query("SELECT * FROM recurring").all() as Recurring[]) {
          let month = r.last_month ? addMonths(r.last_month, 1) : monthOf(r.start_date);
          for (let date = dueDate(r.start_date, month); date <= today; date = dueDate(r.start_date, month)) {
            db.query("INSERT INTO expenses (date, description, category, cents) VALUES (?, ?, ?, ?)").run(date, r.description, r.category, r.cents);
            db.query("UPDATE recurring SET last_month = ? WHERE id = ?").run(month, r.id);
            month = addMonths(month, 1);
          }
        }
      })(),
  };
};

export type Store = ReturnType<typeof openStore>;
