import { Database } from "bun:sqlite";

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
  return {
    add: (e: Omit<Expense, "id">) =>
      db.query("INSERT INTO expenses (date, description, category, cents) VALUES (?, ?, ?, ?) RETURNING *").get(e.date, e.description, e.category, e.cents) as Expense,
    list: () => db.query("SELECT * FROM expenses ORDER BY date DESC, id DESC").all() as Expense[],
    remove: (id: number) => {
      db.query("DELETE FROM expenses WHERE id = ?").run(id);
    },
    total: () => (db.query("SELECT COALESCE(SUM(cents), 0) AS cents FROM expenses").get() as { cents: number }).cents,
  };
};

export type Store = ReturnType<typeof openStore>;
