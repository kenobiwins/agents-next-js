import type { Language } from "@/lib/agents/config";

export type FinanceSummary = {
  file: {
    name: string;
    rows: number;
    transactions: number;
    from: string | null;
    to: string | null;
  };
  columns: { date?: string; description?: string; amount: string; category?: string; mcc?: string };
  labelLanguage: Language;
  totals: { income: number; expenses: number; net: number; savingsRatePct: number | null };
  monthly: { month: string; income: number; expenses: number; net: number }[];
  topCategories: { name: string; total: number; sharePct: number }[];
  mcc: {
    column: string;
    recognizedPct: number;
    top: { code: string; label: string; group: string; total: number; count: number }[];
    unknown: { code: string; total: number; count: number }[];
  } | null;
  topMerchants: { name: string; total: number; count: number }[];
  largestExpenses: { date: string | null; description: string; amount: number }[];
  anomalies: { date: string | null; description: string; amount: number; reason: string }[];
  recurring: { name: string; typicalAmount: number; months: number }[];
  dataQuality: string[];
  assumptions: string[];
};
