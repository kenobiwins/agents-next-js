import { ai, MODEL, hasApiKey } from "@/lib/ai";
import { rateLimit } from "@/lib/rate-limit";

type ChatMessage = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPT = "You are a helpful assistant. Keep answers clear and concise.";
const MAX_MESSAGES = 20;
const MAX_CHARS = 4000;
const RETRYABLE = new Set([429, 502, 503]);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function parseMessages(input: unknown): ChatMessage[] | null {
  if (!Array.isArray(input) || input.length === 0) return null;

  const valid = input.every(
    (m) =>
      m &&
      (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string" &&
      m.content.trim().length > 0 &&
      m.content.length <= MAX_CHARS,
  );
  if (!valid) return null;

  // Keep only the recent history, and make sure it starts with a user turn
  // and ends with one.
  let trimmed = (input as ChatMessage[]).slice(-MAX_MESSAGES);
  while (trimmed.length && trimmed[0].role !== "user") trimmed = trimmed.slice(1);
  if (!trimmed.length || trimmed[trimmed.length - 1].role !== "user") return null;
  return trimmed;
}

// openrouter/free picks a random free model per request, so a retry
// often lands on a different (less busy) model.
async function createStream(messages: ChatMessage[], signal: AbortSignal) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await ai.chat.completions.create(
        {
          model: MODEL,
          max_tokens: 1024,
          stream: true,
          messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        },
        { signal },
      );
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number }).status;
      if (signal.aborted || !status || !RETRYABLE.has(status)) throw err;
      await sleep(600 * 2 ** attempt);
    }
  }
  throw lastError;
}

function errorMessage(status: number): string {
  if (status === 401) return "Invalid or missing OpenRouter API key.";
  if (status === 429) return "Free models are busy or rate limited. Wait a few seconds and retry.";
  if (status === 402) return "This model requires credits. Switch to a free model.";
  return "The AI provider returned an error. Try again.";
}

export async function POST(req: Request) {
  if (!hasApiKey) {
    return new Response("OPENROUTER_API_KEY is not set in .env.local", { status: 500 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(ip)) {
    return new Response("Too many requests. Slow down a bit.", { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const messages = parseMessages(body?.messages);
  if (!messages) {
    return new Response("Invalid messages.", { status: 400 });
  }

  let stream;
  try {
    stream = await createStream(messages, req.signal);
  } catch (err) {
    const status = (err as { status?: number }).status ?? 500;
    console.error("OpenRouter error:", status, (err as Error).message);
    return new Response(errorMessage(status), { status });
  }

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        let sent = false;
        for await (const chunk of stream) {
          const text = chunk.choices[0]?.delta?.content;
          if (text) {
            sent = true;
            controller.enqueue(encoder.encode(text));
          }
        }
        if (!sent)
          controller.enqueue(encoder.encode("(The model returned an empty reply. Try again.)"));
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
    cancel() {
      stream.controller.abort();
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
