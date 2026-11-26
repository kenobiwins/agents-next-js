import type { AgentEvent, AgentId, Language } from "./config";
import { streamCompletion } from "./llm";
import { systemPrompt, buildContext, withFindings } from "./prompts";
import type { FinanceSummary } from "@/lib/finance/types";

// Set AGENT_PARALLEL=false if free models return too many 429 errors.
const PARALLEL = process.env.AGENT_PARALLEL !== "false";

export async function runPipeline(opts: {
  summary: FinanceSummary;
  goal: string;
  language: Language;
  signal: AbortSignal;
  send: (event: AgentEvent) => void;
}) {
  const { summary, goal, language, signal, send } = opts;

  // One failing agent cancels its siblings.
  const ctl = new AbortController();
  const onAbort = () => ctl.abort();
  signal.addEventListener("abort", onAbort);

  const run = async (agent: AgentId, user: string) => {
    send({ type: "agent_start", agent });
    try {
      const text = await streamCompletion({
        system: systemPrompt(agent, language),
        user,
        signal: ctl.signal,
        onDelta: (t) => send({ type: "delta", agent, text: t }),
      });
      send({ type: "agent_done", agent });
      return text;
    } catch (err) {
      ctl.abort();
      throw err;
    }
  };

  try {
    const context = buildContext(summary, goal, language);

    const [analyst, auditor] = PARALLEL
      ? await Promise.all([run("analyst", context), run("auditor", context)])
      : [await run("analyst", context), await run("auditor", context)];

    const strategist = await run("strategist", withFindings(context, { analyst, auditor }));
    await run("chief", withFindings(context, { analyst, auditor, strategist }));
  } finally {
    signal.removeEventListener("abort", onAbort);
  }
}
