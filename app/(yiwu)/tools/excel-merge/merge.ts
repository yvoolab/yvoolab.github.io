// Pure merge logic for the Excel / CSV merge tool, kept free of ExcelJS and the
// DOM so it can be tested with `node --test` (scripts/merge.test.mjs).
export type Row = unknown[];

/**
 * RFC 4180-style CSV: quoted fields may hold the separator, doubled quotes and
 * newlines. The separator is `;` when the first line has more `;` than `,`
 * outside quotes (French Excel exports), else `,`. A leading UTF-8 BOM is dropped.
 */
export function parseCsv(text: string): Row[] {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const firstLine = text.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, "");
  const sep = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ";" : ",";
  const rows: Row[] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') { field += '"'; i++; }
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === sep) { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.length > 1 || row[0] !== "") rows.push(row);
  return rows;
}

/**
 * Flatten an ExcelJS cell value into something safe to write into another sheet.
 * Formulas become their cached result: copied as formulas they would keep their
 * original references (B2*C2) and compute from the wrong row once moved.
 */
export function cellValue(v: unknown): unknown {
  if (v && typeof v === "object" && !(v instanceof Date)) {
    const o = v as Record<string, unknown>;
    if ("formula" in o || "sharedFormula" in o) return o.result ?? null;
    if (Array.isArray(o.richText)) return (o.richText as { text: string }[]).map((r) => r.text).join("");
  }
  return v;
}

const key = (h: unknown) => String(h ?? "").trim();

/**
 * Stack the tables. With skipHeader (every file starts with a header row), the
 * first non-empty table's header is the base, columns are matched by header
 * name, and headers not seen before are appended; missing cells are null.
 * Without it, rows are stacked as-is.
 */
export function mergeTables(tables: Row[][], skipHeader: boolean): Row[] {
  const nonEmpty = tables.filter((t) => t.length > 0);
  if (!skipHeader) return nonEmpty.flat();
  if (nonEmpty.length === 0) return [];
  const header: unknown[] = [];
  const index = new Map<string, number>();
  const body: Row[] = [];
  for (const [head, ...rows] of nonEmpty) {
    // a repeated name within one file is its own column ("qty", "qty#2"), never merged into the first
    const seen = new Map<string, number>();
    const map = head.map((h) => {
      const n = (seen.get(key(h)) ?? 0) + 1;
      seen.set(key(h), n);
      const k = n === 1 ? key(h) : `${key(h)}#${n}`;
      if (!index.has(k)) { index.set(k, header.length); header.push(h); }
      return index.get(k)!;
    });
    for (const r of rows) {
      const out: unknown[] = [];
      r.forEach((v, i) => {
        if (map[i] === undefined) { map[i] = header.length; header.push(null); } // cell beyond the header row
        out[map[i]] = v;
      });
      body.push(out);
    }
  }
  return [header, ...body.map((r) => Array.from({ length: header.length }, (_, i) => r[i] ?? null))];
}
