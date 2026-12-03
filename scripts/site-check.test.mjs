// Checks on the built site (needs `npm run build` first; reads out/).
// Run: node --test scripts/site-check.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, relative, sep } from "node:path";

const OUT = "out";
const BASE = "https://yvoolab.github.io";
const read = (p) => readFileSync(join(OUT, p, "index.html"), "utf8");

function pages(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return pages(p);
    return f === "index.html" ? [p] : [];
  });
}

test("every built page declares a canonical equal to its own URL", () => {
  const bad = [];
  for (const file of pages(OUT)) {
    const dir = relative(OUT, file).split(sep).slice(0, -1).join("/");
    if (/^(404|_not-found)/.test(dir)) continue;
    const url = BASE + (dir ? `/${dir}/` : "/");
    const canon = (readFileSync(file, "utf8").match(/<link[^>]+rel="canonical"[^>]+href="([^"]*)"/) || [])[1];
    if (canon !== url) bad.push(`${url} -> ${canon}`);
  }
  assert.deepEqual(bad, []);
});

test("product pages carry og:title, og:description and a .png og:image", () => {
  for (const p of ["paycheck-budget-app", "notion-life-planner", "airbnb-welcome-guide"]) {
    const h = read(`products/${p}`);
    assert.match(h, /property="og:title"/, p);
    assert.match(h, /property="og:description"/, p);
    assert.match(h, /property="og:image" content="https:\/\/yvoolab\.github\.io\/products\/[^"]+\.png"/, p);
  }
});

test("French passages on zh-CN pages are marked lang=fr (screen readers switch voice)", () => {
  assert.match(read("shanghu/yinsi"), /lang="fr"[^>]*>[\s\S]*Politique de confidentialité/);
  assert.match(read("shanghu"), /<section[^>]*lang="fr"[^>]*>(?:(?!<\/section>)[\s\S])*Assistant administratif/);
});

test("yinsi headings do not skip a level", () => {
  const levels = [...read("shanghu/yinsi").matchAll(/<h([1-6])/g)].map((m) => +m[1]);
  levels.forEach((lv, i) => i && assert.ok(lv <= levels[i - 1] + 1, `h${levels[i - 1]} -> h${lv}`));
});

test("tool file pickers stay keyboard-reachable (not display:none)", () => {
  for (const p of ["tools/pdf-merge", "tools/excel-merge"]) {
    const input = read(p).match(/<input[^>]*type="file"[^>]*>/)[0];
    assert.doesNotMatch(input, /class="(?:[^"]* )?hidden(?: [^"]*)?"/, p);
  }
});

test("seo-lint reports no warnings", () => {
  const outp = execFileSync("node", ["scripts/seo-lint.mjs", OUT], { encoding: "utf8" });
  assert.match(outp, /, 0 with warnings/, outp);
});
