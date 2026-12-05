# Short video ideas by business

486 short video ideas for 81 kinds of small business, from roofers and dentists to bakeries and dog trainers, as CSV and JSON.
Each idea is one line: the topic of one vertical short for TikTok, Instagram Reels, YouTube Shorts or Facebook Reels, written for
that business's customers ("How a roof keeps water out", "What a crown is and how it fits", "Why sourdough takes so long"). Free
to use under CC BY 4.0.

## The ideas, by kind of business

| Group | Kinds | Ideas | Kinds of business |
|---|---|---|---|
| [Home and trades](ideas/home.md) | 21 | 126 | carpet cleaners, concrete contractors, deck builders, electricians, general contractors, handymen, home builders, house cleaners, HVAC contractors, junk removal companies, landscapers, moving companies, painters, pest control companies, plumbers, pool service companies, pressure washing companies, remodelers, roofers, solar installers, tree services |
| [Money and insurance](ideas/money.md) | 6 | 36 | accounting firms, bookkeepers, financial planners, insurance agents, mortgage brokers, tax preparers |
| [Legal](ideas/legal.md) | 1 | 6 | law firms |
| [Real estate](ideas/real-estate.md) | 2 | 12 | property managers, real estate agents |
| [Health and wellness](ideas/health.md) | 8 | 48 | chiropractors, dental offices, gyms, med spas, optometrists, personal trainers, physical therapists, yoga studios |
| [Food and drink](ideas/food.md) | 11 | 66 | bakeries, bars, breweries, cafes, caterers, convenience stores, food trucks, liquor stores, pizzerias, restaurants, wineries |
| [Shops](ideas/shops.md) | 6 | 36 | bookstores, boutiques, florists, furniture stores, jewelers, pet stores |
| [Auto](ideas/auto.md) | 3 | 18 | auto detailers, auto repair shops, body shops |
| [Beauty](ideas/beauty.md) | 6 | 36 | barbers, hair salons, lash studios, nail salons, day spas, tattoo shops |
| [Learning and care](ideas/learning.md) | 3 | 18 | daycares, music schools, tutors |
| [Events and stays](ideas/events.md) | 5 | 30 | DJs, event planners, inns and hotels, photographers, wedding venues |
| [Business services](ideas/business-services.md) | 6 | 36 | commercial cleaning companies, IT service providers, logistics companies, manufacturers, print shops, staffing agencies |
| [Pets](ideas/pets.md) | 3 | 18 | dog trainers, pet groomers, veterinarians |

Each group's file lists every kind with its ideas and a link to its page on viewgum.com, which says why each idea works for that
business's customers and, for 24 kinds, the sourced ad and claim rules the business posts under.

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
print(ideas[ideas.group == "food"].groupby("kind").idea.apply(list))
```

```js
const res = await fetch("https://raw.githubusercontent.com/viewgum/short-video-ideas-by-business/main/data/kinds.json");
const { kinds } = await res.json();
console.log(kinds.find((k) => k.kind === "plumbers").ideas);
```

## Source and date

Read on 2026-12-04 from ViewGum's pages for businesses (https://viewgum.com/for), where each kind has a page; every idea here
appears word for word on its kind's page. `node scripts/build.mjs` rebuilds the CSV and the group files from `data/kinds.json`,
and `npm test` checks the data.

## License

[CC BY 4.0](LICENSE). Credit "ViewGum" with a link to this repository.

ViewGum turns one of these lines into a finished, narrated vertical short with captions and sound: https://viewgum.com/for
