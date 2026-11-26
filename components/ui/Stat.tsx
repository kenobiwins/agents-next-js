import { cn } from "@/lib/cn";

type Props = { label: string; value: string; tone?: "positive" | "negative" };

export function Stat({ label, value, tone }: Props) {
  return (
    <div className="ui-stat">
      <div className="ui-stat__label">{label}</div>
      <div className={cn("ui-stat__value", tone && `ui-stat__value--${tone}`)}>{value}</div>
    </div>
  );
}
