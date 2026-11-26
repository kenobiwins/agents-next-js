export const AGENT_IDS = ["analyst", "auditor", "strategist", "chief"] as const;
export type AgentId = (typeof AGENT_IDS)[number];

export const AGENTS: Record<AgentId, { id: AgentId; name: string; role: string }> = {
  analyst: { id: "analyst", name: "Analyst", role: "Reads income, spending and trends" },
  auditor: { id: "auditor", name: "Auditor", role: "Checks data quality and risks" },
  strategist: { id: "strategist", name: "Strategist", role: "Compares options and trade-offs" },
  chief: { id: "chief", name: "Decision Lead", role: "Writes the final memo" },
};

export type AgentEvent =
  | { type: "agent_start"; agent: AgentId }
  | { type: "delta"; agent: AgentId; text: string }
  | { type: "agent_done"; agent: AgentId }
  | { type: "error"; message: string }
  | { type: "done" };

export const LANGUAGES = {
  en: { label: "English", name: "English" },
  uk: { label: "Українська", name: "Ukrainian" },
} as const;

export type Language = keyof typeof LANGUAGES;

export const isLanguage = (v: unknown): v is Language =>
  (Object.keys(LANGUAGES) as string[]).includes(v as string);
