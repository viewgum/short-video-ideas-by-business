# Short video ideas by business

156 short video ideas for 26 kinds of small business, as CSV and JSON. Each idea is one line: the topic of one
vertical short for TikTok, Instagram Reels, YouTube Shorts or Facebook Reels, written for that business's customers ("How a roof keeps water out", "How a cavity forms").
Free to use under CC BY 4.0. More kinds are added as their pages go live on viewgum.com.

## The ideas, by kind of business

| Group | Kinds | Ideas | Kinds of business |
|---|---|---|---|
| [Home and trades](ideas/home.md) | 10 | 60 | concrete contractors, electricians, general contractors, home builders, HVAC contractors, landscapers, painters, plumbers, remodelers, roofers |
| [Money and insurance](ideas/money.md) | 2 | 12 | accounting firms, insurance agents |
| [Legal](ideas/legal.md) | 1 | 6 | law firms |
| [Real estate](ideas/real-estate.md) | 2 | 12 | property managers, real estate agents |
| [Health and wellness](ideas/health.md) | 2 | 12 | dental offices, physical therapists |
| [Food and drink](ideas/food.md) | 3 | 18 | cafes, convenience stores, restaurants |
| [Auto](ideas/auto.md) | 1 | 6 | auto repair shops |
| [Beauty](ideas/beauty.md) | 1 | 6 | hair salons |
| [Learning and care](ideas/learning.md) | 1 | 6 | daycares |
| [Events and stays](ideas/events.md) | 1 | 6 | inns and hotels |
| [Business services](ideas/business-services.md) | 2 | 12 | commercial cleaning companies, IT service providers |

Each group's file lists every kind with its ideas and a link to its page on viewgum.com, which says why each idea works for that
business's customers and, for 9 kinds, the sourced ad and claim rules the business posts under.

## Files

| File | What |
|---|---|
| [data/ideas.csv](data/ideas.csv) | One row per idea: `kind`, `business`, `group`, `idea`, `format`, `page` |
| [data/kinds.json](data/kinds.json) | One entry per kind: `kind`, `business` (as a sentence names it), `who` (plural), `group`, `format`, `ideas`, `adRules`, `page`, `guide` |
| [ideas/](ideas) | The same ideas to read, one file per group |

- `format` is the ViewGum format the page's ideas were written for (3D Build, 3D Explainer, Explainer, Stickman or Flat world).
- `adRules` is how many sourced ad and claim rules the kind's page lists (0 when it lists none).
- `guide` is a longer ideas guide for that kind, when there is one.

## Use it

```bash
curl -sL https://raw.githubusercontent.com/viewgum/short-video-ideas-by-business/main/data/ideas.csv -o ideas.csv
grep '^dentists,' ideas.csv
```

```python
import pandas as pd
ideas = pd.read_csv("https://raw.githubusercontent.com/viewgum/short-video-ideas-by-business/main/data/ideas.csv")
print(ideas.groupby("kind").idea.apply(list))
```

```js
const res = await fetch("https://raw.githubusercontent.com/viewgum/short-video-ideas-by-business/main/data/kinds.json");
const { kinds } = await res.json();
console.log(kinds.find((k) => k.kind === "dentists").ideas);
```

## Source and date

Read on 2026-12-04 from ViewGum's pages for businesses (https://viewgum.com/for), where each kind has a page; every idea here
appears word for word on its kind's page. `node scripts/build.mjs` rebuilds this README, the CSV and the group files from
`data/kinds.json`, and `npm test` checks the data.

## More

- Fill-in 30-second scripts for twelve kinds of local business, with a checker:
  [viewgum/small-business-video-scripts](https://github.com/viewgum/small-business-video-scripts), from the guide
  [short video scripts by type of business](https://viewgum.com/guides/short-video-scripts-by-type-of-business).
- Video plans and sourced ad rules by industry: [viewgum/business-video-skills](https://github.com/viewgum/business-video-skills).
- Tools, guides and research for small business video: [viewgum/awesome-small-business-video](https://github.com/viewgum/awesome-small-business-video).

## License

[CC BY 4.0](LICENSE). Credit "ViewGum" with a link to this repository.

ViewGum turns one of these lines into a finished, narrated vertical short with captions and sound: https://viewgum.com/for
