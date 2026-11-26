import { Badge } from "@/components/ui";
import { cn } from "@/lib/cn";
import { AGENTS, AGENT_IDS, type AgentId } from "@/lib/agents/config";
import type { AgentState, AgentStatus } from "@/lib/hooks/useAnalysis";

const LABEL: Record<AgentStatus, string> = {
  idle: "Waiting",
  working: "Working",
  done: "Done",
  stopped: "Stopped",
};
const TONE = { idle: "neutral", working: "active", done: "positive", stopped: "negative" } as const;

type Props = {
  agents: Record<AgentId, AgentState>;
  selected: AgentId;
  onSelect: (id: AgentId) => void;
};

export function AgentDesk({ agents, selected, onSelect }: Props) {
  return (
    <ol className="desk">
      {AGENT_IDS.map((id) => {
        const meta = AGENTS[id];
        const { status } = agents[id];
        return (
          <li key={id} className={cn("desk__item", `desk__item--${status}`)}>
            <button
              type="button"
              className="desk__btn"
              aria-current={selected === id}
              onClick={() => onSelect(id)}
            >
              <span className="desk__node" aria-hidden />
              <span>
                <span className="desk__name">{meta.name}</span>
                <span className="desk__role">{meta.role}</span>
              </span>
              <Badge tone={TONE[status]}>{LABEL[status]}</Badge>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
