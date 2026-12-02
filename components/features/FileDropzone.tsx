"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";

type Props = { onFile: (file: File) => void; busy?: boolean; fileName?: string };

export function FileDropzone({ onFile, busy, fileName }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  return (
    <div
      className={cn("dropzone", over && "dropzone--over")}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) onFile(file);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        // accept=".csv,text/csv"
        accept=".csv,text/csv,text/comma-separated-values,application/csv,application/vnd.ms-excel,text/plain,.xlsx"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = "";
        }}
      />
      <p className="dropzone__title">{fileName ?? "Drop a CSV file here"}</p>
      <p className="muted">Read in your browser. Up to 5 MB.</p>
      <Button
        variant="secondary"
        size="sm"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        {fileName ? "Replace file" : "Choose file"}
      </Button>
    </div>
  );
}
