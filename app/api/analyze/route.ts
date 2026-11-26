import { hasApiKey } from "@/lib/ai";
import { rateLimit } from "@/lib/rate-limit";
import { runPipeline } from "@/lib/agents/run";
import { LlmError } from "@/lib/agents/llm";
import type { AgentEvent } from "@/lib/agents/config";
import type { FinanceSummary } from "@/lib/finance/types";
import { isLanguage } from "@/lib/agents/config";

const MAX_BODY_CHARS = 60_000;
const MAX_GOAL_CHARS = 500;
const DEFAULT_GOAL = "Give an overall assessment and the most important next steps.";

function isSummary(v: unknown): v is FinanceSummary {
  const s = v as FinanceSummary | null;
  return (
    !!s &&
    typeof s === "object" &&
    typeof s.totals?.income === "number" &&
    typeof s.totals?.expenses === "number" &&
    Array.isArray(s.monthly) &&
    Array.isArray(s.topCategories)
  );
}

export async function POST(req: Request) {
  if (!hasApiKey) {
    return new Response("OPENROUTER_API_KEY is not set in .env.local", { status: 500 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(ip, 5)) {
    return new Response("Too many analyses. Wait a minute and try again.", { status: 429 });
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY_CHARS)
    return new Response("Data summary is too large.", { status: 413 });

  let body: { summary?: unknown; goal?: unknown; language?: unknown };

  try {
    body = JSON.parse(raw);
  } catch {
    return new Response("Invalid JSON.", { status: 400 });
  }
  if (!isSummary(body.summary)) return new Response("Invalid data summary.", { status: 400 });

  const goal =
    typeof body.goal === "string" && body.goal.trim()
      ? body.goal.trim().slice(0, MAX_GOAL_CHARS)
      : DEFAULT_GOAL;
  const language = isLanguage(body.language) ? body.language : "en";

  const encoder = new TextEncoder();
  let closed = false;

  const readable = new ReadableStream({
    async start(controller) {
      const send = (event: AgentEvent) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
        } catch {
          closed = true;
        }
      };

      try {
        await runPipeline({
          summary: body.summary as FinanceSummary,
          goal,
          language,
          signal: req.signal,
          send,
        });
        send({ type: "done" });
      } catch (err) {
        if (!req.signal.aborted) {
          console.error("Analysis failed:", err);
          send({
            type: "error",
            message: err instanceof LlmError ? err.message : "Analysis failed. Try again.",
          });
        }
      } finally {
        if (!closed) {
          closed = true;
          controller.close();
        }
      }
    },
    cancel() {
      closed = true;
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
    },
  });
}
