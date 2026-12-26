const pad = (n: number) => String(n).padStart(2, "0");

// True if text is a YYYY-MM month.
export const isMonth = (text: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(text);

// Number of days in a YYYY-MM month, leap years included.
export const daysIn = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
};

// True if text is a real calendar date in YYYY-MM-DD form.
export const isDate = (text: string) => /^\d{4}-\d{2}-\d{2}$/.test(text) && isMonth(text.slice(0, 7)) && Number(text.slice(8)) >= 1 && Number(text.slice(8)) <= daysIn(text.slice(0, 7));

// The YYYY-MM month of a YYYY-MM-DD date.
export const monthOf = (date: string) => date.slice(0, 7);

// Shifts a YYYY-MM month by n months, forwards or backwards, across year boundaries.
export const addMonths = (month: string, n: number) => {
  const [y, m] = month.split("-").map(Number);
  const t = y * 12 + (m - 1) + n;
  return `${Math.floor(t / 12)}-${pad((t % 12) + 1)}`;
};

// The date a recurring item starting on `startDate` falls on in `month`: the same day, or the month's last day if it is shorter.
export const dueDate = (startDate: string, month: string) => `${month}-${pad(Math.min(Number(startDate.slice(8)), daysIn(month)))}`;

// Formats a Date as YYYY-MM-DD in the server's local time.
export const todayIso = (now: Date) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
