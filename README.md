# TaxWise ✈️

> Know where on your trip to buy it.

A mobile-first web app for airline crew and frequent travelers to compare after-tax prices across trip cities and decide the best place to make a purchase.

## What it does

- Enter your home city, current city, and up to 3 upcoming cities
- Select a product category and approximate price
- Get a plain-English verdict: **Buy it here**, **Wait**, or **No meaningful difference**
- See estimated savings, effective tax rates, exemption rules, and official sources
- Paste a trip string like `LAX → BOS → MCO → JFK` to populate cities instantly
- Tax holiday alerts when a city has an active holiday for your category

## Tax data

Rates are sourced from:
- **[Streamlined Sales Tax Governing Board](https://www.streamlinedsalestax.org)** — quarterly rate files and taxability matrices for SST member states
- **State revenue department scrapers** — for non-SST states (CA, NY, IL, CO, HI, PA, MA, DC, OR)

Data is updated automatically 4x per year via GitHub Actions (Feb 21, May 21, Aug 21, Nov 21), with a pull request opened for human review before any changes are merged.

## Project structure

```
TaxWise/
├── index.html          # Full app — single file, no build step
├── data.js             # Tax rules, rates, holidays, engine
├── VERIFY.md           # Manual audit checklist
├── scripts/
│   ├── fetch_sst.py    # SST quarterly data fetcher
│   ├── scrape_states.py # Non-SST state scrapers
│   └── audit.py        # Diff + PR opener
└── .github/
    └── workflows/
        └── tax-audit.yml  # Quarterly cron scheduler
```

## Running the app

No build step. Open `index.html` in any browser.

## Running the audit manually

```bash
pip install -r requirements.txt
python scripts/audit.py
```

Requires `GITHUB_TOKEN` in environment or `.env` file.

## Deploying

Drag the project folder onto [netlify.com/drop](https://app.netlify.com/drop) or run:

```bash
netlify deploy --prod
```

## Disclaimer

Tax rates are estimates for informational purposes only. Always verify with the official source before making a purchase decision. Rules change — every result shows when it was last verified and links to the government source.

## Reporting outdated rules

Use the **Report an outdated rule** button in the app, or email [captahole@pm.me](mailto:captahole@pm.me).
