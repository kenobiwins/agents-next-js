"use client";

import { Button, Segmented, Spinner, Textarea } from "@/components/ui";
import { LANGUAGES, type Language } from "@/lib/agents/config";

const PRESETS = [
  "Where can I cut spending?",
  "Is my cash flow healthy?",
  "Which recurring costs should I review?",
  "What should I prioritize next quarter?",
];

const LANGUAGE_OPTIONS = (Object.keys(LANGUAGES) as Language[]).map((code) => ({
  value: code,
  label: LANGUAGES[code].label,
}));

type Props = {
  goal: string;
  onGoalChange: (value: string) => void;
  language: Language;
  onLanguageChange: (value: Language) => void;
  onRun: () => void;
  onCancel: () => void;
  running: boolean;
  canRun: boolean;
};

export function GoalForm({
  goal,
  onGoalChange,
  language,
  onLanguageChange,
  onRun,
  onCancel,
  running,
  canRun,
}: Props) {
  return (
    <div>
      <Textarea
        value={goal}
        onChange={(e) => onGoalChange(e.target.value)}
        placeholder="What decision are you trying to make?"
        rows={3}
        maxLength={500}
        aria-label="Decision or question"
      />
      <div className="goal__chips">
        {PRESETS.map((p) => (
          <Button
            key={p}
            variant="ghost"
            size="sm"
            onClick={() => onGoalChange(p)}
            disabled={running}
          >
            {p}
          </Button>
        ))}
      </div>
      <div className="goal__bar">
        <div className="goal__actions">
          {running ? (
            <>
              <Button variant="secondary" onClick={onCancel}>
                Stop
              </Button>
              <span className="running">
                <Spinner label="Analysis running" />
                Agents are working
              </span>
            </>
          ) : (
            <Button onClick={onRun} disabled={!canRun}>
              Run analysis
            </Button>
          )}
        </div>
        <Segmented
          label="Answer language"
          value={language}
          options={LANGUAGE_OPTIONS}
          onChange={onLanguageChange}
          disabled={running}
        />
      </div>
      {!canRun && !running && (
        <p className="muted" style={{ marginBottom: 0 }}>
          Upload a CSV file to start.
        </p>
      )}
    </div>
  );
}
