import { Badge, Card, Stat } from "@/components/ui";
import { formatNumber, formatPercent } from "@/lib/format";
import type { FinanceSummary } from "@/lib/finance/types";

export function DataSummary({ summary }: { summary: FinanceSummary }) {
  const { totals, topCategories, file, assumptions, dataQuality } = summary;
  const range = file.from && file.to ? `${file.from} to ${file.to}` : "no dates found";

  return (
    <Card title="Data overview" description={`${file.transactions} transactions, ${range}`}>
      <div className="stats">
        <Stat label="Income" value={formatNumber(totals.income)} />
        <Stat label="Expenses" value={formatNumber(totals.expenses)} />
        <Stat
          label="Net"
          value={formatNumber(totals.net)}
          tone={totals.net >= 0 ? "positive" : "negative"}
        />
        <Stat label="Savings rate" value={formatPercent(totals.savingsRatePct)} />
      </div>

      {summary.mcc && summary.mcc.top.length > 0 && (
        <>
          <h3 className="section-title">Merchant types (MCC)</h3>
          <ul className="bars">
            {summary.mcc.top.slice(0, 5).map((m) => (
              <li key={m.code}>
                <div className="bar__row">
                  <span className="bar__name">
                    {m.label} <span className="bar__code">MCC {m.code}</span>
                  </span>
                  <span>{formatNumber(m.total)}</span>
                </div>
              </li>
            ))}
          </ul>
          {summary.mcc.unknown.length > 0 && (
            <p className="muted" style={{ fontSize: "var(--text-sm)", marginBottom: 0 }}>
              Not in the dictionary: {summary.mcc.unknown.map((u) => u.code).join(", ")}
            </p>
          )}
        </>
      )}

      {(assumptions.length > 0 || dataQuality.length > 0) && (
        <>
          <h3 className="section-title">Assumptions and checks</h3>
          <ul className="notes">
            {assumptions.map((a) => (
              <li key={a}>
                <Badge>Assumed</Badge>
                {a}
              </li>
            ))}
            {dataQuality.map((d) => (
              <li key={d}>
                <Badge tone="warning">Check</Badge>
                {d}
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
