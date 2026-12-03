// Tests for the Excel / CSV merge tool's pure logic.
// Run: node --test scripts/merge.test.mjs   (Node >= 22.18: imports .ts by stripping types)
import { test } from "node:test";
import assert from "node:assert/strict";
import { cellValue, mergeTables, parseCsv } from "../app/(yiwu)/tools/excel-merge/merge.ts";

test("headers in a different order are aligned by name (page promises 自动对齐列名)", () => {
  const a = [["name", "qty"], ["a", 1]];
  const b = [["qty", "name"], [2, "b"]];
  assert.deepEqual(mergeTables([a, b], true), [["name", "qty"], ["a", 1], ["b", 2]]);
});

test("a column only in a later file is appended, missing cells left empty", () => {
  const a = [["name", "qty"], ["a", 1]];
  const b = [["name", "price"], ["b", 9]];
  assert.deepEqual(mergeTables([a, b], true), [
    ["name", "qty", "price"],
    ["a", 1, null],
    ["b", null, 9],
  ]);
});

test("header match ignores surrounding spaces", () => {
  const a = [["name", "qty"], ["a", 1]];
  const b = [[" qty", "name "], [2, "b"]];
  assert.deepEqual(mergeTables([a, b], true), [["name", "qty"], ["a", 1], ["b", 2]]);
});

test("without the header option rows are stacked as-is", () => {
  const a = [["x", 1]];
  const b = [["y", 2]];
  assert.deepEqual(mergeTables([a, b], false), [["x", 1], ["y", 2]]);
});

test("an empty first file does not make the second file lose its header", () => {
  assert.deepEqual(mergeTables([[], [["name"], ["b"]]], true), [["name"], ["b"]]);
});

test("CSV: quoted field keeps its comma, doubled quotes unescape", () => {
  assert.deepEqual(parseCsv('name,city\n"Dupont, Jean","say ""hi"""\n'), [
    ["name", "city"],
    ["Dupont, Jean", 'say "hi"'],
  ]);
});

test("CSV: newline inside a quoted field stays in the cell", () => {
  assert.deepEqual(parseCsv('a,b\r\n"line1\nline2",x'), [["a", "b"], ["line1\nline2", "x"]]);
});

test("CSV: semicolon-separated (French Excel export) is detected", () => {
  assert.deepEqual(parseCsv("nom;ville\nDupont;Paris, 75011"), [["nom", "ville"], ["Dupont", "Paris, 75011"]]);
});

test("CSV: UTF-8 BOM is stripped from the first header", () => {
  assert.deepEqual(parseCsv("﻿name,qty\na,1"), [["name", "qty"], ["a", "1"]]);
});

test("formula cells become their computed result (a copied formula would point at the wrong row)", () => {
  assert.equal(cellValue({ formula: "B2*C2", result: 6 }), 6);
  assert.equal(cellValue({ sharedFormula: "D2", result: 4 }), 4);
  assert.equal(cellValue({ formula: "NOW()" }), null);
});

test("rich text becomes plain text; plain values pass through", () => {
  assert.equal(cellValue({ richText: [{ text: "Pa" }, { text: "ris" }] }), "Paris");
  const d = new Date("2026-01-02");
  assert.equal(cellValue(d), d);
  assert.equal(cellValue("x"), "x");
  assert.equal(cellValue(3), 3);
  assert.equal(cellValue(null), null);
});

test("a repeated header inside one file keeps both columns", () => {
  assert.deepEqual(mergeTables([[["qty", "qty"], [1, 2]]], true), [["qty", "qty"], [1, 2]]);
});

test("a data cell beyond the header row is kept, not dropped", () => {
  assert.deepEqual(mergeTables([[["a"], [1, 2]]], true), [["a", null], [1, 2]]);
});
