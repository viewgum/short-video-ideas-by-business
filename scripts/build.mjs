// Builds data/ideas.csv and ideas/<group>.md from data/kinds.json. Node 18 or newer, no dependencies.
// Usage: node scripts/build.mjs           write the files
//        node scripts/build.mjs --check   exit 1 if a written file is out of date
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const data = JSON.parse(readFileSync(root("data/kinds.json"), "utf8"));

export const csvCell = (value) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);
const title = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export function buildCsv({ kinds }) {
  const rows = [["kind", "business", "group", "idea", "format", "page"]];
  for (const k of kinds) for (const idea of k.ideas) rows.push([k.kind, k.business, k.group, idea, k.format, k.page]);
  return rows.map((row) => row.map(csvCell).join(",")).join("\n") + "\n";
}

export function buildGroup({ groups, kinds, read }, groupId) {
  const group = groups.find((g) => g.id === groupId);
  const list = kinds.filter((k) => k.group === groupId);
  const lines = [
    `# ${group.label}: short video ideas by business`,
    "",
    `${list.reduce((n, k) => n + k.ideas.length, 0)} ideas for ${list.length} kind${list.length === 1 ? "" : "s"} of business. Each idea is one line: the topic of one vertical short for`,
    "TikTok, Instagram Reels, YouTube Shorts or Facebook Reels. Each kind's page on viewgum.com says why each idea works for that",
    `business's customers. Read from viewgum.com on ${read}; [all groups](../README.md).`,
    "",
  ];
  for (const k of list) {
    lines.push(`## ${title(k.who)}`, "");
    for (const idea of k.ideas) lines.push(`- ${idea}`);
    lines.push("", `Why each works${k.adRules ? `, and the ad rules ${k.who} post under` : ""}: ${k.page}${k.guide ? `  \nMore ideas: ${k.guide}` : ""}`, "");
  }
  return lines.join("\n");
}

export function expected() {
  const files = new Map([["data/ideas.csv", buildCsv(data)]]);
  for (const g of data.groups) if (data.kinds.some((k) => k.group === g.id)) files.set(`ideas/${g.id}.md`, buildGroup(data, g.id));
  return files;
}

const isMain = (() => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
})();

if (isMain) {
  const files = expected();
  if (process.argv.includes("--check")) {
    const stale = [...files].filter(([path, text]) => !existsSync(root(path)) || readFileSync(root(path), "utf8") !== text).map(([path]) => path);
    const extra = readdirSync(root("ideas")).map((f) => `ideas/${f}`).filter((path) => !files.has(path));
    for (const path of [...stale, ...extra]) console.error(`out of date: ${path}`);
    process.exitCode = stale.length || extra.length ? 1 : 0;
  } else {
    mkdirSync(root("ideas"), { recursive: true });
    for (const [path, text] of files) writeFileSync(root(path), text);
    console.log(`wrote ${files.size} files`);
  }
}
