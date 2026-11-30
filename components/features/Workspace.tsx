"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui";
import { FileDropzone } from "./FileDropzone";
import { DataSummary } from "./DataSummary";
import { GoalForm } from "./GoalForm";
import { AgentDesk } from "./AgentDesk";
import { AgentReport } from "./AgentReport";
import { parseCsv, type CsvRow } from "@/lib/finance/parse-csv";
import { summarize } from "@/lib/finance/summarize";
import type { AgentId, Language } from "@/lib/agents/config";
import { useAnalysis } from "@/lib/hooks/useAnalysis";

const MAX_BYTES = 5 * 1024 * 1024;

type Parsed = { name: string; rows: CsvRow[]; headers: string[] };

export function Workspace() {
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [goal, setGoal] = useState("");
  const [language, setLanguage] = useState<Language>("en");
  const [pinned, setPinned] = useState<AgentId | null>(null);
  const analysis = useAnalysis();

  // Category names and MCC labels follow the selected answer language.
  const { summary, summaryError } = useMemo(() => {
    if (!parsed) return { summary: null, summaryError: null };
    try {
      return {
        summary: summarize(parsed.name, parsed.rows, parsed.headers, language),
        summaryError: null,
      };
    } catch (e) {
      return {
        summary: null,
        summaryError: e instanceof Error ? e.message : "Could not read this file.",
      };
    }
  }, [parsed, language]);

  const selected: AgentId = pinned ?? analysis.active ?? "chief";
  const shownError = fileError ?? summaryError;

  async function handleFile(file: File) {
    setFileError(null);
    if (file.size > MAX_BYTES) {
      setFileError("This file is larger than 5 MB. Export a shorter date range and try again.");
      return;
    }
    setParsing(true);
    try {
      const { rows, headers } = await parseCsv(file);
      setParsed({ name: file.name, rows, headers });
    } catch (e) {
      setParsed(null);
      setFileError(e instanceof Error ? e.message : "Could not read this file.");
    } finally {
      setParsing(false);
    }
  }

  function handleRun() {
    if (!summary) return;
    setPinned(null);
    analysis.run(summary, goal.trim(), language);
  }

  return (
    <div className="workspace">
      <div className="stack">
        <Card title="Your data" description="Upload a bank or card export.">
          <FileDropzone onFile={handleFile} busy={parsing} fileName={parsed?.name} />
          {shownError && (
            <p className="field-error" role="alert">
              {shownError}
            </p>
          )}
        </Card>
        {summary && <DataSummary summary={summary} />}
      </div>

      <div className="stack">
        <Card
          title="Decision"
          description="Describe what you want to decide, or pick a starting point."
        >
          <GoalForm
            goal={goal}
            onGoalChange={setGoal}
            language={language}
            onLanguageChange={setLanguage}
            onRun={handleRun}
            onCancel={analysis.cancel}
            running={analysis.running}
            canRun={Boolean(summary)}
          />
        </Card>

        <Card
          title="Agent team"
          description="Four agents review your summary in sequence. Select one to read its notes."
        >
          <div className="team">
            <AgentDesk agents={analysis.agents} selected={selected} onSelect={setPinned} />
            <AgentReport
              agent={selected}
              state={analysis.agents[selected]}
              running={analysis.running}
            />
          </div>
          {analysis.error && (
            <div className="error-banner" role="alert">
              {analysis.error}
            </div>
          )}
          <p className="footnote">
            Only a numeric summary and a few transaction descriptions are sent to the AI provider,
            not the whole file. Free models may log prompts. This is decision support, not financial
            advice.
          </p>
        </Card>
      </div>
    </div>
  );
}
