import type { CsvRow } from "./parse-csv";
import type { FinanceSummary } from "./types";

type Tx = { date: Date | null; description: string; category: string; amount: number };

const HINTS = {
  date: ["date", "posted", "time", "дата"],
  amount: ["amount", "sum", "value", "total", "сума"],
  description: ["description", "merchant", "payee", "name", "memo", "details", "narrative", "опис"],
  category: ["category", "type", "категорія"],
};

function findColumn(headers: string[], hints: string[]): string | undefined {
  const lower = headers.map((h) => h.toLowerCase());
  for (const hint of hints) {
    const i = lower.findIndex((h) => h.includes(hint));
    if (i >= 0) return headers[i];
  }
}

export function parseAmount(raw: string): number | null {
  let s = raw.trim();
  if (!s) return null;
  const negative = /^\(.*\)$/.test(s) || /^[-\u2212]/.test(s) || /[-\u2212]$/.test(s);
  s = s.replace(/[^\d.,]/g, "");
  if (!s) return null;
  const decIdx = Math.max(s.lastIndexOf(","), s.lastIndexOf("."));
  if (decIdx >= 0 && s.length - decIdx - 1 <= 2) {
    s = s.slice(0, decIdx).replace(/[.,]/g, "") + "." + s.slice(decIdx + 1);
  } else {
    s = s.replace(/[.,]/g, "");
  }
  const n = Number(s);
  return Number.isFinite(n) ? (negative ? -n : n) : null;
}

function parseDate(raw: string): Date | null {
  const s = raw.trim();
  if (!s) return null;
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/); // dotted dates are day-first
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

const round = (n: number) => Math.round(n * 100) / 100;
const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

function groupTotals<T>(items: T[], key: (t: T) => string, value: (t: T) => number) {
  const map = new Map<string, { total: number; count: number }>();
  for (const item of items) {
    const k = key(item);
    const e = map.get(k) ?? { total: 0, count: 0 };
    e.total += value(item);
    e.count += 1;
    map.set(k, e);
  }
  return [...map.entries()].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.total - a.total);
}

export function summarize(fileName: string, rows: CsvRow[], headers: string[]): FinanceSummary {
  const cols = {
    date: findColumn(headers, HINTS.date),
    amount: findColumn(headers, HINTS.amount),
    description: findColumn(headers, HINTS.description),
    category: findColumn(headers, HINTS.category),
  };
  if (!cols.amount) {
    throw new Error(
      "No amount column found. Add one column named Amount with signed values (negative = expense, positive = income).",
    );
  }

  const dataQuality: string[] = [];
  const assumptions: string[] = [];
  const txs: Tx[] = [];
  let badAmounts = 0;
  let badDates = 0;

  for (const row of rows) {
    const amount = parseAmount(row[cols.amount] ?? "");
    if (amount === null) {
      badAmounts++;
      continue;
    }
    const date = cols.date ? parseDate(row[cols.date] ?? "") : null;
    if (cols.date && !date) badDates++;
    txs.push({
      date,
      description:
        (cols.description ? row[cols.description] : "")?.trim().slice(0, 80) || "(no description)",
      category: (cols.category ? row[cols.category] : "")?.trim().slice(0, 40) || "Uncategorized",
      amount,
    });
  }
  if (!txs.length)
    throw new Error("No valid rows found. Check that the Amount column contains numbers.");

  if (badAmounts)
    dataQuality.push(`${badAmounts} rows were skipped because the amount could not be read.`);
  if (badDates)
    dataQuality.push(
      `${badDates} rows have an unreadable date and are left out of monthly totals.`,
    );
  if (!cols.date) dataQuality.push("No date column found, so there are no monthly trends.");
  if (!cols.category)
    dataQuality.push("No category column found, so categories are all Uncategorized.");

  if (txs.some((t) => t.amount < 0)) {
    assumptions.push("Negative amounts are treated as expenses and positive amounts as income.");
  } else {
    assumptions.push("All amounts are positive, so every row was treated as an expense.");
    txs.forEach((t) => (t.amount = -Math.abs(t.amount)));
  }

  const seen = new Map<string, number>();
  for (const t of txs) {
    const k = `${t.date ? ymd(t.date) : ""}|${t.description}|${t.amount}`;
    seen.set(k, (seen.get(k) ?? 0) + 1);
  }
  const dupes = [...seen.values()].reduce((s, c) => s + (c - 1), 0);
  if (dupes)
    dataQuality.push(
      `${dupes} rows look like exact duplicates (same date, description and amount). They were kept.`,
    );

  const expenses = txs.filter((t) => t.amount < 0);
  const income = txs.filter((t) => t.amount > 0);
  const incomeTotal = income.reduce((s, t) => s + t.amount, 0);
  const expenseTotal = expenses.reduce((s, t) => s - t.amount, 0);
  const net = incomeTotal - expenseTotal;

  // Monthly
  const months = new Map<string, { income: number; expenses: number }>();
  for (const t of txs) {
    if (!t.date) continue;
    const key = ymd(t.date).slice(0, 7);
    const m = months.get(key) ?? { income: 0, expenses: 0 };
    if (t.amount > 0) m.income += t.amount;
    else m.expenses -= t.amount;
    months.set(key, m);
  }
  const monthly = [...months.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, m]) => ({
      month,
      income: round(m.income),
      expenses: round(m.expenses),
      net: round(m.income - m.expenses),
    }));

  // Categories and merchants (expenses only)
  const topCategories = groupTotals(
    expenses,
    (t) => t.category,
    (t) => -t.amount,
  )
    .slice(0, 8)
    .map((c) => ({
      name: c.name,
      total: round(c.total),
      sharePct: expenseTotal ? round((c.total / expenseTotal) * 100) : 0,
    }));
  const topMerchants = groupTotals(
    expenses,
    (t) => t.description.toLowerCase(),
    (t) => -t.amount,
  )
    .slice(0, 8)
    .map((m) => ({ name: m.name, total: round(m.total), count: m.count }));

  const byAmount = [...expenses].sort((a, b) => a.amount - b.amount);
  const toRow = (t: Tx) => ({
    date: t.date ? ymd(t.date) : null,
    description: t.description,
    amount: round(Math.abs(t.amount)),
  });
  const largestExpenses = byAmount.slice(0, 5).map(toRow);

  // Anomalies: expenses far above the usual size
  let anomalies: FinanceSummary["anomalies"] = [];
  if (expenses.length >= 10) {
    const abs = expenses.map((t) => Math.abs(t.amount));
    const mean = abs.reduce((s, x) => s + x, 0) / abs.length;
    const std = Math.sqrt(abs.reduce((s, x) => s + (x - mean) ** 2, 0) / abs.length);
    if (std > 0) {
      anomalies = byAmount
        .filter((t) => (Math.abs(t.amount) - mean) / std > 3)
        .slice(0, 5)
        .map((t) => ({
          ...toRow(t),
          reason: "More than 3 standard deviations above the average expense.",
        }));
    }
  }

  // Recurring: similar amount in 3+ different months
  const groups = new Map<string, Tx[]>();
  for (const t of expenses) {
    if (!t.date) continue;
    const key = t.description.toLowerCase().replace(/\d+/g, "").trim();
    groups.set(key, [...(groups.get(key) ?? []), t]);
  }
  const recurring: FinanceSummary["recurring"] = [];
  for (const list of groups.values()) {
    const monthSet = new Set(list.map((t) => ymd(t.date!).slice(0, 7)));
    const amounts = list.map((t) => Math.abs(t.amount));
    const med = median(amounts);
    if (
      monthSet.size >= 3 &&
      med > 0 &&
      (Math.max(...amounts) - Math.min(...amounts)) / med <= 0.15
    ) {
      recurring.push({
        name: list[0].description,
        typicalAmount: round(med),
        months: monthSet.size,
      });
    }
  }
  recurring.sort((a, b) => b.typicalAmount - a.typicalAmount);

  const dates = txs
    .flatMap((t) => (t.date ? [t.date] : []))
    .sort((a, b) => a.getTime() - b.getTime());

  return {
    file: {
      name: fileName.slice(0, 80),
      rows: rows.length,
      transactions: txs.length,
      from: dates.length ? ymd(dates[0]) : null,
      to: dates.length ? ymd(dates[dates.length - 1]) : null,
    },
    columns: { ...cols, amount: cols.amount },
    totals: {
      income: round(incomeTotal),
      expenses: round(expenseTotal),
      net: round(net),
      savingsRatePct: incomeTotal > 0 ? round((net / incomeTotal) * 100) : null,
    },
    monthly,
    topCategories,
    topMerchants,
    largestExpenses,
    anomalies,
    recurring: recurring.slice(0, 8),
    dataQuality,
    assumptions,
  };
}
