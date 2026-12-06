// Builds README.md, llms.txt, data/ideas.csv and ideas/<group>.md from data/kinds.json. Node 18 or newer, no dependencies.
// Usage: node scripts/build.mjs           write the files
//        node scripts/build.mjs --check   exit 1 if a written file is out of date
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const data = JSON.parse(readFileSync(root("data/kinds.json"), "utf8"));
const RAW = "https://raw.githubusercontent.com/viewgum/short-video-ideas-by-business/main";

export const csvCell = (value) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);
const title = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const ideaCount = (kinds) => kinds.reduce((n, k) => n + k.ideas.length, 0);
const usedGroups = ({ groups, kinds }) => groups.filter((g) => kinds.some((k) => k.group === g.id));
const listOf = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);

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
    `${ideaCount(list)} ideas for ${list.length} kind${list.length === 1 ? "" : "s"} of business. Each idea is one line: the topic of one vertical short for`,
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

export function buildReadme(d) {
  const { kinds, read } = d;
  const quote = ["roofers", "dentists", "bakeries"].map((id) => kinds.find((k) => k.kind === id)?.ideas[0]).filter(Boolean);
  const rows = usedGroups(d).map((g) => {
    const ks = kinds.filter((k) => k.group === g.id);
    return `| [${g.label}](ideas/${g.id}.md) | ${ks.length} | ${ideaCount(ks)} | ${ks.map((k) => k.who).join(", ")} |`;
  });
  const sample = ["dentists", "plumbers"].find((id) => kinds.some((k) => k.kind === id)) ?? kinds[0].kind;
  const withRules = kinds.filter((k) => k.adRules).length;
  return `# Short video ideas by business

${ideaCount(kinds)} short video ideas for ${kinds.length} kinds of small business, as CSV and JSON. Each idea is one line: the topic of one
vertical short for TikTok, Instagram Reels, YouTube Shorts or Facebook Reels, written for that business's customers${quote.length ? ` (${quote.map((q) => `"${q}"`).join(", ")})` : ""}.
Free to use under CC BY 4.0. More kinds are added as their pages go live on viewgum.com.

## The ideas, by kind of business

| Group | Kinds | Ideas | Kinds of business |
|---|---|---|---|
${rows.join("\n")}

Each group's file lists every kind with its ideas and a link to its page on viewgum.com, which says why each idea works for that
business's customers${withRules ? ` and, for ${withRules} kind${withRules === 1 ? "" : "s"}, the sourced ad and claim rules the business posts under` : ""}.

## Files

| File | What |
|---|---|
| [data/ideas.csv](data/ideas.csv) | One row per idea: \`kind\`, \`business\`, \`group\`, \`idea\`, \`format\`, \`page\` |
| [data/kinds.json](data/kinds.json) | One entry per kind: \`kind\`, \`business\` (as a sentence names it), \`who\` (plural), \`group\`, \`format\`, \`ideas\`, \`adRules\`, \`page\`, \`guide\` |
| [ideas/](ideas) | The same ideas to read, one file per group |

- \`format\` is the ViewGum format the page's ideas were written for (3D Build, 3D Explainer, Explainer, Stickman or Flat world).
- \`adRules\` is how many sourced ad and claim rules the kind's page lists (0 when it lists none).
- \`guide\` is a longer ideas guide for that kind, when there is one.

## Use it

\`\`\`bash
curl -sL ${RAW}/data/ideas.csv -o ideas.csv
grep '^${sample},' ideas.csv
\`\`\`

\`\`\`python
import pandas as pd
ideas = pd.read_csv("${RAW}/data/ideas.csv")
print(ideas.groupby("kind").idea.apply(list))
\`\`\`

\`\`\`js
const res = await fetch("${RAW}/data/kinds.json");
const { kinds } = await res.json();
console.log(kinds.find((k) => k.kind === "${sample}").ideas);
\`\`\`

## Source and date

Read on ${read} from ViewGum's pages for businesses (https://viewgum.com/for), where each kind has a page; every idea here
appears word for word on its kind's page. \`node scripts/build.mjs\` rebuilds this README, the CSV and the group files from
\`data/kinds.json\`, and \`npm test\` checks the data.

## More

- Fill-in 30-second scripts for twelve kinds of local business, with a checker:
  [viewgum/small-business-video-scripts](https://github.com/viewgum/small-business-video-scripts), from the guide
  [short video scripts by type of business](https://viewgum.com/guides/short-video-scripts-by-type-of-business).
- Video plans and sourced ad rules by industry: [viewgum/business-video-skills](https://github.com/viewgum/business-video-skills).
- Tools, guides and research for small business video: [viewgum/awesome-small-business-video](https://github.com/viewgum/awesome-small-business-video).

## License

[CC BY 4.0](LICENSE). Credit "ViewGum" with a link to this repository.

ViewGum turns one of these lines into a finished, narrated vertical short with captions and sound: https://viewgum.com/for
`;
}

export function buildLlms(d) {
  const { kinds, read } = d;
  const labels = usedGroups(d).map((g) => g.label.toLowerCase());
  return `# short-video-ideas-by-business

> ${ideaCount(kinds)} short video ideas for ${kinds.length} kinds of small business (${listOf(labels)}), one line each, the topic of one vertical short for TikTok, Instagram Reels, YouTube Shorts or Facebook Reels. CSV and JSON, CC BY 4.0, by ViewGum. Read from https://viewgum.com/for on ${read}; every idea appears word for word on its kind's page.

- [data/ideas.csv](${RAW}/data/ideas.csv): one row per idea (kind, business, group, idea, format, page)
- [data/kinds.json](${RAW}/data/kinds.json): one entry per kind with its ideas, page and guide
- [ideas/](https://github.com/viewgum/short-video-ideas-by-business/tree/main/ideas): the same ideas to read, one file per group
`;
}

export function expected() {
  const files = new Map([
    ["README.md", buildReadme(data)],
    ["llms.txt", buildLlms(data)],
    ["data/ideas.csv", buildCsv(data)],
  ]);
  for (const g of usedGroups(data)) files.set(`ideas/${g.id}.md`, buildGroup(data, g.id));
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
  const extra = existsSync(root("ideas")) ? readdirSync(root("ideas")).map((f) => `ideas/${f}`).filter((path) => !files.has(path)) : [];
  if (process.argv.includes("--check")) {
    const stale = [...files].filter(([path, text]) => !existsSync(root(path)) || readFileSync(root(path), "utf8") !== text).map(([path]) => path);
    for (const path of [...stale, ...extra]) console.error(`out of date: ${path}`);
    process.exitCode = stale.length || extra.length ? 1 : 0;
  } else {
    mkdirSync(root("ideas"), { recursive: true });
    for (const path of extra) rmSync(root(path));
    for (const [path, text] of files) writeFileSync(root(path), text);
    console.log(`wrote ${files.size} files${extra.length ? `, removed ${extra.join(", ")}` : ""}`);
  }
}
