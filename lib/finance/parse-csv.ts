import Papa from "papaparse";

export type CsvRow = Record<string, string>;

export function parseCsv(file: File): Promise<{ rows: CsvRow[]; headers: string[] }> {
  return new Promise((resolve, reject) => {
    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (h) => h.trim(),
      complete: (res) => resolve({ rows: res.data, headers: res.meta.fields ?? [] }),
      error: (err) => reject(err),
    });
  });
}
