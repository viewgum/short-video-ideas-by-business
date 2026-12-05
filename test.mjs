// Checks the data and that the generated files match it. Run: node test.mjs (Node 18 or newer, no dependencies).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

import { buildCsv, csvCell, expected } from "./scripts/build.mjs";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const data = JSON.parse(readFileSync(here("./data/kinds.json"), "utf8"));
const FORMATS = ["3D Build", "3D Explainer", "Explainer", "Stickman", "Flat world"];
let passed = 0;
const test = (name, fn) => {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
};

/** A small CSV reader: quoted cells with doubled quotes, commas and newlines inside them. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') (cell += '"'), i++;
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") row.push(cell), (cell = "");
    else if (c === "\n") row.push(cell), rows.push(row), (row = []), (cell = "");
    else cell += c;
  }
  if (cell || row.length) row.push(cell), rows.push(row);
  return rows;
}

test("every kind is whole: a unique slug, a known group and format, 3 to 6 ideas, https links", () => {
  const groups = new Set(data.groups.map((g) => g.id));
  const seen = new Set();
  for (const k of data.kinds) {
    assert.ok(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(k.kind), k.kind);
    assert.ok(!seen.has(k.kind), `${k.kind} twice`);
    seen.add(k.kind);
    assert.ok(groups.has(k.group), `${k.kind}: group ${k.group}`);
    assert.ok(FORMATS.includes(k.format), `${k.kind}: format ${k.format}`);
    assert.ok(k.ideas.length >= 3 && k.ideas.length <= 6, `${k.kind}: ${k.ideas.length} ideas`);
    assert.equal(new Set(k.ideas).size, k.ideas.length, `${k.kind}: a repeated idea`);
    for (const idea of k.ideas) assert.ok(idea.length >= 10 && idea.length <= 80 && !/[\u2013\u2014]/.test(idea), `${k.kind}: "${idea}"`);
    assert.equal(k.page, `https://viewgum.com/for/${k.kind}`);
    assert.ok(k.guide === null || /^https:\/\/viewgum\.com\/guides\/[a-z0-9-]+$/.test(k.guide), `${k.kind}: guide`);
    assert.ok(Number.isInteger(k.adRules) && k.adRules >= 0 && k.adRules <= 4, `${k.kind}: adRules`);
  }
});

test("the README's counts match the data", () => {
  const readme = readFileSync(here("./README.md"), "utf8");
  const ideas = data.kinds.reduce((n, k) => n + k.ideas.length, 0);
  assert.ok(readme.includes(`${ideas} short video ideas for ${data.kinds.length} kinds`));
  assert.ok(readme.includes(`for ${data.kinds.filter((k) => k.adRules).length} kinds, the sourced ad and claim rules`));
  for (const g of data.groups.filter((group) => data.kinds.some((k) => k.group === group.id))) {
    const kinds = data.kinds.filter((k) => k.group === g.id);
    assert.ok(readme.includes(`| [${g.label}](ideas/${g.id}.md) | ${kinds.length} | ${kinds.reduce((n, k) => n + k.ideas.length, 0)} |`), g.id);
  }
});

test("the CSV holds every idea once and reads back to the JSON", () => {
  const rows = parseCsv(readFileSync(here("./data/ideas.csv"), "utf8"));
  assert.deepEqual(rows[0], ["kind", "business", "group", "idea", "format", "page"]);
  const back = rows.slice(1).map(([kind, , , idea]) => `${kind}|${idea}`);
  const want = data.kinds.flatMap((k) => k.ideas.map((idea) => `${k.kind}|${idea}`));
  assert.deepEqual(back, want);
  assert.equal(csvCell('a "b", c'), '"a ""b"", c"');
  assert.deepEqual(parseCsv(buildCsv({ kinds: [{ kind: "x", business: "a shop, small", group: "g", ideas: ['Say "hi"'], format: "Explainer", page: "p" }] }))[1], ["x", "a shop, small", "g", 'Say "hi"', "Explainer", "p"]);
});

test("the generated files are up to date", () => {
  for (const [path, text] of expected()) assert.equal(readFileSync(here(`./${path}`), "utf8"), text, `${path} is out of date: run node scripts/build.mjs`);
});

console.log(`\n${passed} tests passed`);
