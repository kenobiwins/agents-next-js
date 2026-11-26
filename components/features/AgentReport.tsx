import { Markdown } from "@/components/ui";
import { cn } from "@/lib/cn";
import { AGENTS, type AgentId } from "@/lib/agents/config";
import type { AgentState } from "@/lib/hooks/useAnalysis";

type Props = { agent: AgentId; state: AgentState; running: boolean };

export function AgentReport({ agent, state, running }: Props) {
  const empty =
    state.status === "working"
      ? "Reading the data..."
      : running
        ? "Waiting for the earlier agents."
        : "No output yet.";

  return (
    <article
      className={cn("report", agent === "chief" && "report--memo")}
      aria-live="polite"
      aria-busy={state.status === "working"}
    >
      <h3>{AGENTS[agent].name}</h3>
      {state.text ? <Markdown>{state.text}</Markdown> : <p className="report__empty">{empty}</p>}
    </article>
  );
}
