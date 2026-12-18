# TaxWise ✈️

> Know where on your trip to buy it.

A mobile-first web app **and** Chrome extension for airline crew and frequent travelers to compare after-tax prices across trip cities.

## What it does

- Enter your home city and current city (by name or airport code)
- Pick a category and price — results appear instantly
- Get a plain-English verdict: **Buy it here**, **Wait**, or **No meaningful difference**
- See estimated savings, effective tax rates, exemptions, and official sources
- Tax holiday alerts when a city has an active holiday for your category

---

## Web App

No build step. Open `index.html` in any browser, or visit the live site.

**Deploy to Netlify:**
```bash
netlify deploy --prod
```
Or drag the project folder onto [netlify.com/drop](https://app.netlify.com/drop).

A `netlify.toml` is included with security headers and cache rules.

---

## Chrome Extension

The extension lives in the `extension/` folder. It reuses `data.js` directly — no duplicated tax logic.

### Install (developer mode)

1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `extension/` folder inside this repo

The TaxWise icon (✈️) will appear in your toolbar. Click it to open the popup.

### Extension structure

```
extension/
├── manifest.json   # MV3 manifest
├── popup.html      # Compact UI (360px wide)
├── popup.js        # All extension logic
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

The extension popup shares the same autocomplete, tax engine, and category logic as the web app via `../data.js`.

The **↗ Full app** button in the footer opens the web app with your current selections pre-filled.

---

## Tax data

Rates are sourced from:
- **[Streamlined Sales Tax](https://www.streamlinedsalestax.org)** — quarterly rate files for SST member states
- **State revenue department scrapers** — for non-SST states (CA, NY, IL, CO, HI, PA, MA, DC, OR, AZ)

Data is updated automatically 4× per year via GitHub Actions (Feb 21, May 21, Aug 21, Nov 21), with a pull request opened for human review before any changes merge.

---

## Project structure

```
taxwise/
├── index.html              # Web app — single file, no build step
├── data.js                 # Tax rules, rates, holidays, engine (shared)
├── netlify.toml            # Netlify deploy + headers config
├── VERIFY.md               # Manual audit checklist
├── extension/
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.js
│   └── icons/
├── scripts/
│   ├── fetch_sst.py        # SST quarterly data fetcher
│   ├── scrape_states.py    # Non-SST state scrapers
│   └── audit.py            # Diff + GitHub PR opener
└── .github/
    └── workflows/
        └── tax-audit.yml   # Quarterly cron job
```

---

## Running the audit manually

```bash
pip install -r requirements.txt
python scripts/audit.py
```

Requires `GITHUB_TOKEN` in environment or `.env`.

---

## Disclaimer

Tax rates are estimates for informational purposes only. Always verify with the official source before a purchase. Every result shows when it was last verified and links to the government source.

**Report outdated rules:** Use the ⚑ button in the app, or email [captahole@pm.me](mailto:captahole@pm.me).
