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

      {topCategories.length > 0 && (
        <>
          <h3 className="section-title">Where the money goes</h3>
          <ul className="bars">
            {topCategories.slice(0, 5).map((c) => (
              <li key={c.name}>
                <div className="bar__row">
                  <span className="bar__name">{c.name}</span>
                  <span>{formatNumber(c.total)}</span>
                </div>
                <div className="bar__track" aria-hidden>
                  <div className="bar__fill" style={{ width: `${Math.min(c.sharePct, 100)}%` }} />
                </div>
              </li>
            ))}
          </ul>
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
