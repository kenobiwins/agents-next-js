import { cn } from "@/lib/cn";

type Props = {
  tone?: "neutral" | "active" | "positive" | "negative" | "warning";
  children: React.ReactNode;
};

export function Badge({ tone = "neutral", children }: Props) {
  return (
    <span className={cn("ui-badge", tone !== "neutral" && `ui-badge--${tone}`)}>{children}</span>
  );
}
