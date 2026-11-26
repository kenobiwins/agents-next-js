import OpenAI from "openai";

// Server-only: never import this file from a client component.
export const ai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY ?? "missing",
  maxRetries: 0, // retries are handled in the route
  defaultHeaders: {
    "HTTP-Referer": process.env.APP_URL ?? "http://localhost:3000",
    "X-Title": "My AI App",
  },
});

export const MODEL = process.env.OPENROUTER_MODEL ?? "openrouter/free";
export const hasApiKey = Boolean(process.env.OPENROUTER_API_KEY);
