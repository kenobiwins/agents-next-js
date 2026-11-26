"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FinanceSummary } from "@/lib/finance/types";
import { AGENT_IDS, type AgentEvent, type AgentId, type Language } from "@/lib/agents/config";

export type AgentStatus = "idle" | "working" | "done" | "stopped";
export type AgentState = { status: AgentStatus; text: string };
type Agents = Record<AgentId, AgentState>;

type State = { running: boolean; error: string | null; agents: Agents; active: AgentId | null };

const freshAgents = (): Agents =>
  Object.fromEntries(AGENT_IDS.map((id) => [id, { status: "idle", text: "" }])) as Agents;

export function useAnalysis() {
  const [state, setState] = useState<State>({
    running: false,
    error: null,
    agents: freshAgents(),
    active: null,
  });
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const apply = useCallback((e: AgentEvent) => {
    setState((prev) => {
      switch (e.type) {
        case "agent_start":
          return {
            ...prev,
            active: e.agent,
            agents: { ...prev.agents, [e.agent]: { status: "working", text: "" } },
          };
        case "delta":
          return {
            ...prev,
            agents: {
              ...prev.agents,
              [e.agent]: { ...prev.agents[e.agent], text: prev.agents[e.agent].text + e.text },
            },
          };
        case "agent_done":
          return {
            ...prev,
            agents: { ...prev.agents, [e.agent]: { ...prev.agents[e.agent], status: "done" } },
          };
        case "error":
          return { ...prev, error: e.message };
        default:
          return prev;
      }
    });
  }, []);

  const run = useCallback(
    async (summary: FinanceSummary, goal: string, language: Language) => {
      abortRef.current?.abort();
      const ctl = new AbortController();
      abortRef.current = ctl;
      setState({ running: true, error: null, agents: freshAgents(), active: null });

      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ summary, goal, language }),
          signal: ctl.signal,
        });
        if (!res.ok || !res.body) throw new Error((await res.text()) || "Request failed.");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) if (line.trim()) apply(JSON.parse(line) as AgentEvent);
        }
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          setState((p) => ({ ...p, error: (e as Error).message || "Something went wrong." }));
        }
      } finally {
        setState((p) => ({
          ...p,
          running: false,
          agents: Object.fromEntries(
            AGENT_IDS.map((id) => [
              id,
              p.agents[id].status === "working"
                ? { ...p.agents[id], status: "stopped" }
                : p.agents[id],
            ]),
          ) as Agents,
        }));
        if (abortRef.current === ctl) abortRef.current = null;
      }
    },
    [apply],
  );

  const cancel = useCallback(() => abortRef.current?.abort(), []);

  return { ...state, run, cancel };
}
