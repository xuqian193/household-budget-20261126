# makefun-household-budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/xuqian193/makefun-household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/xuqian193/makefun-household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth & Ledger — a household budget site that works: track income and spending, set monthly budgets per category, save toward goals, and see six months of income versus spending — with a 50/30/20 check and a plain-language guide. Fully offline; every entry is stored in the browser only.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop or phone browser. No build step, no network request: every script, stylesheet and data file ships under `app/`.

## What is inside

- `app/index.html` — the single page; all views are hash routes (`#/`, `#/transactions`, `#/budgets`, `#/goals`, `#/reports`, `#/guide`)
- `app/data.js` — the Rivera household's November 2026 starting books (transactions, budgets, goals, bills, history)
- `app/store.js` — state, localStorage persistence, and all computed totals (budgets, 50/30/20, goal dates, CSV export)
- `app/views.js` — dashboard, transactions, budgets, goals, reports and guide pages
- `app/charts.js` — hand-rolled SVG donut and bar charts (no chart library)
- `app/format.js` — money and date formatting; `app/main.js` — the hash router
- `main.ts` — the make.fun entry program: copies `app/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real renders of the site in a browser (desktop and phone)

---

<sub>Entered on [make.fun](https://make.fun/?ref=xuqian193&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
