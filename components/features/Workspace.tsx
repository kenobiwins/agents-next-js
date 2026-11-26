"use client";

import { useState } from "react";
import { Card } from "@/components/ui";
import { FileDropzone } from "./FileDropzone";
import { DataSummary } from "./DataSummary";
import { GoalForm } from "./GoalForm";
import { AgentDesk } from "./AgentDesk";
import { AgentReport } from "./AgentReport";
import { parseCsv } from "@/lib/finance/parse-csv";
import { summarize } from "@/lib/finance/summarize";
import type { FinanceSummary } from "@/lib/finance/types";
import { useAnalysis } from "@/lib/hooks/useAnalysis";
import type { AgentId, Language } from "@/lib/agents/config";

const MAX_BYTES = 5 * 1024 * 1024;

export function Workspace() {
  const [summary, setSummary] = useState<FinanceSummary | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [goal, setGoal] = useState("");
  const [pinned, setPinned] = useState<AgentId | null>(null);
  const [language, setLanguage] = useState<Language>("en");

  const analysis = useAnalysis();

  const selected: AgentId = pinned ?? analysis.active ?? "chief";
  const hasStarted = analysis.running || analysis.active !== null;

  async function handleFile(file: File) {
    setFileError(null);
    if (file.size > MAX_BYTES) {
      setFileError("This file is larger than 5 MB. Export a shorter date range and try again.");
      return;
    }
    setParsing(true);
    try {
      const { rows, headers } = await parseCsv(file);
      setSummary(summarize(file.name, rows, headers));
    } catch (e) {
      setSummary(null);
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
          <FileDropzone onFile={handleFile} busy={parsing} fileName={summary?.file.name} />
          {fileError && (
            <p className="field-error" role="alert">
              {fileError}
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
            language={language}
            onLanguageChange={setLanguage}
            onGoalChange={setGoal}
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
          {hasStarted ? (
            <div className="team">
              <AgentDesk agents={analysis.agents} selected={selected} onSelect={setPinned} />
              <AgentReport
                agent={selected}
                state={analysis.agents[selected]}
                running={analysis.running}
              />
            </div>
          ) : (
            <p className="muted" style={{ margin: 0 }}>
              Upload a CSV and run the analysis. The Analyst and Auditor work first, then the
              Strategist, and the Decision Lead writes the final memo.
            </p>
          )}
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
