export type FinanceSummary = {
  file: {
    name: string;
    rows: number;
    transactions: number;
    from: string | null;
    to: string | null;
  };
  columns: { date?: string; description?: string; amount: string; category?: string };
  totals: { income: number; expenses: number; net: number; savingsRatePct: number | null };
  monthly: { month: string; income: number; expenses: number; net: number }[];
  topCategories: { name: string; total: number; sharePct: number }[];
  topMerchants: { name: string; total: number; count: number }[];
  largestExpenses: { date: string | null; description: string; amount: number }[];
  anomalies: { date: string | null; description: string; amount: number; reason: string }[];
  recurring: { name: string; typicalAmount: number; months: number }[];
  dataQuality: string[];
  assumptions: string[];
};
