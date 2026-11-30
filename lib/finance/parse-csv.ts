import Papa from "papaparse";

export type CsvRow = Record<string, string>;

async function readText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    // Some Ukrainian bank exports are saved as Windows-1251.
    return new TextDecoder("windows-1251").decode(buffer);
  }
}

export async function parseCsv(file: File): Promise<{ rows: CsvRow[]; headers: string[] }> {
  const text = (await readText(file)).replace(/^\uFEFF/, ""); // strip BOM
  const res = Papa.parse<CsvRow>(text, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (h) => h.trim(),
  });
  return { rows: res.data, headers: res.meta.fields ?? [] };
}
