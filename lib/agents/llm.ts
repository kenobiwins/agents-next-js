import { ai, MODEL } from "@/lib/ai";

export class LlmError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

// Thrown when a model finishes without producing any visible text.
class EmptyReply extends Error {}

const MAX_ATTEMPTS = 4;
const MAX_TOKENS = 2500; // reasoning models spend part of this on hidden thinking
const RETRYABLE_STATUS = new Set([429, 502, 503]);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function friendly(status: number): string {
  if (status === 401) return "Invalid or missing OpenRouter API key.";
  if (status === 402) return "This model requires credits. Switch to a free model.";
  if (status === 429) return "Free models are busy or rate limited. Wait a minute and run again.";
  return "The AI provider returned an error. Try again.";
}

async function attempt(
  system: string,
  user: string,
  signal: AbortSignal,
  onDelta: (text: string) => void,
): Promise<string> {
  const stream = await ai.chat.completions.create(
    {
      model: MODEL,
      max_tokens: MAX_TOKENS,
      temperature: 0.3,
      stream: true,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    },
    { signal },
  );

  let full = "";
  try {
    for await (const chunk of stream) {
      // OpenRouter can report upstream failures as a chunk inside the stream.
      const streamError = (chunk as { error?: { message?: string } }).error;
      if (streamError) {
        if (full) break; // keep the partial answer
        throw new EmptyReply(streamError.message);
      }
      const text = chunk.choices[0]?.delta?.content;
      if (text) {
        full += text;
        onDelta(text);
      }
    }
  } catch (err) {
    if (signal.aborted || err instanceof EmptyReply) throw err;
    // Text was already sent to the UI, so retrying would duplicate it.
    if (full) throw new LlmError(502, "A model stopped mid-answer. Run the analysis again.");
    throw err;
  }

  if (!full.trim()) throw new EmptyReply();
  return full;
}

// openrouter/free picks a random free model per request, so retrying after
// an empty reply or a rate limit often lands on a model that works.
export async function streamCompletion(opts: {
  system: string;
  user: string;
  signal: AbortSignal;
  onDelta: (text: string) => void;
}): Promise<string> {
  let lastError: unknown;

  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    try {
      return await attempt(opts.system, opts.user, opts.signal, opts.onDelta);
    } catch (err) {
      if (opts.signal.aborted || err instanceof LlmError) throw err;

      const status = (err as { status?: number }).status;
      const retryable =
        err instanceof EmptyReply || (status !== undefined && RETRYABLE_STATUS.has(status));
      if (!retryable) throw new LlmError(status ?? 500, friendly(status ?? 500));

      lastError = err;
      if (i < MAX_ATTEMPTS - 1) await sleep(400 * 2 ** i);
    }
  }

  if (lastError instanceof EmptyReply) {
    throw new LlmError(
      502,
      "The free models returned empty replies several times. Run again, or set OPENROUTER_MODEL to a specific free model.",
    );
  }
  const status = (lastError as { status?: number })?.status ?? 502;
  throw new LlmError(status, friendly(status));
}
