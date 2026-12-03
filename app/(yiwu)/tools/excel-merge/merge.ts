// Pure merge logic for the Excel / CSV merge tool, kept free of ExcelJS and the
// DOM so it can be tested with `node --test` (scripts/merge.test.mjs).
export type Row = unknown[];

export function parseCsv(text: string): Row[] {
  return text
    .split(/\r?\n/)
    .filter((line) => line.length > 0)
    .map((line) => line.split(','));
}

/** Flatten an ExcelJS cell value into something safe to write into another sheet. */
export function cellValue(v: unknown): unknown {
  return v;
}

/** Stack the tables; with skipHeader, the first row of every table after the first is dropped. */
export function mergeTables(tables: Row[][], skipHeader: boolean): Row[] {
  const out: Row[] = [];
  let isFirst = true;
  for (const rows of tables) {
    const start = isFirst || !skipHeader ? 0 : 1;
    for (let i = start; i < rows.length; i++) out.push(rows[i]);
    isFirst = false;
  }
  return out;
}
