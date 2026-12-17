# TaxWise — Tax Rate Verification Checklist

Update this file every time rates are verified. Target: 2x per year (January and July).

**Last full audit:** 2025-01  
**Next due:** 2025-07

---

## How to verify a city

1. Open the official source URL listed below
2. Confirm the combined rate matches `data.js`
3. Confirm any exemptions/thresholds are still accurate
4. Update `verified` field in `data.js` to current month (YYYY-MM)
5. Check the tax holiday section separately — dates are re-authorized annually

---

## Cities

| # | City | Code | State | Combined Rate in data.js | Official Source | Last Verified | Checked |
|---|------|------|-------|--------------------------|-----------------|---------------|---------|
| 1 | Atlanta | ATL | GA | 8.9% | https://dor.georgia.gov/taxes/business-taxes/sales-use-tax | 2025-01 | [ ] |
| 2 | Boston | BOS | MA | 6.25% (clothing exempt <$175) | https://www.mass.gov/info-details/sales-and-use-tax | 2025-01 | [ ] |
| 3 | Chicago | ORD | IL | 10.25% | https://www.chicago.gov/city/en/depts/fin/supp_info/revenue/tax_list.html | 2025-01 | [ ] |
| 4 | Dallas | DFW | TX | 8.25% | https://comptroller.texas.gov/taxes/sales/ | 2025-01 | [ ] |
| 5 | Denver | DEN | CO | 8.86% | https://www.denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Department-of-Finance/Revenue-Division/Sales-Use-Tax | 2025-01 | [ ] |
| 6 | Honolulu | HNL | HI | 4.5% (GET) | https://tax.hawaii.gov/geninfo/taxrates/ | 2025-01 | [ ] |
| 7 | Las Vegas | LAS | NV | 8.38% | https://tax.nv.gov/FAQs/Sales_Tax_Information___FAQ_s/ | 2025-01 | [ ] |
| 8 | Los Angeles | LAX | CA | 10.25% | https://www.cdtfa.ca.gov/taxes-and-fees/rates.aspx | 2025-01 | [ ] |
| 9 | Miami | MIA | FL | 7.0% | https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx | 2025-01 | [ ] |
| 10 | Minneapolis | MSP | MN | 8.025% (clothing exempt) | https://www.revenue.state.mn.us/sales-tax-rate-guide | 2025-01 | [ ] |
| 11 | Nashville | BNA | TN | 9.75% | https://www.tn.gov/revenue/taxes/sales-and-use-tax.html | 2025-01 | [ ] |
| 12 | New Orleans | MSY | LA | 9.45% | https://revenue.louisiana.gov/SalesTax | 2025-01 | [ ] |
| 13 | New York | JFK | NY | 8.875% (clothing exempt <$110) | https://www.tax.ny.gov/pubs_and_bulls/tg_bulletins/st/clothing.htm | 2025-01 | [ ] |
| 14 | Orlando | MCO | FL | 6.5% | https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx | 2025-01 | [ ] |
| 15 | Philadelphia | PHL | PA | 8.0% (clothing exempt) | https://www.revenue.pa.gov/TaxTypes/SUT/Pages/default.aspx | 2025-01 | [ ] |
| 16 | Phoenix | PHX | AZ | 8.6% | https://azdor.gov/transaction-privilege-tax | 2025-01 | [ ] |
| 17 | Portland | PDX | OR | 0% (no sales tax) | https://www.oregon.gov/dor/programs/businesses/Pages/sales-tax.aspx | 2025-01 | [ ] |
| 18 | San Francisco | SFO | CA | 8.625% | https://www.cdtfa.ca.gov/taxes-and-fees/rates.aspx | 2025-01 | [ ] |
| 19 | Seattle | SEA | WA | 10.25% | https://dor.wa.gov/taxes-rates/sales-and-use-tax-rates | 2025-01 | [ ] |
| 20 | Washington DC | DCA | DC | 6.0% (alcohol 10%) | https://otr.cfo.dc.gov/page/sales-and-use-tax | 2025-01 | [ ] |

---

## Tax Holidays

These are re-authorized annually by state legislatures. Verify dates every January.

| State | Event | Cities | Categories | 2025 Dates | Source | Verified | Checked |
|-------|-------|--------|------------|------------|--------|----------|---------|
| MA | Sales Tax Holiday | BOS | All except alcohol | Aug 16–17 | https://www.mass.gov/info-details/sales-tax-holiday | 2025-01 | [ ] |
| FL | Back-to-School | MIA, MCO | Clothing, General | Aug 1–11 | https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx | 2025-01 | [ ] |
| TX | Back-to-School | DFW | Clothing, General | Aug 8–10 | https://comptroller.texas.gov/taxes/publications/98-490/ | 2025-01 | [ ] |
| TN | Back-to-School | BNA | Clothing, General | Jul 25–27 | https://www.tn.gov/revenue/taxes/sales-and-use-tax/sales-tax-holiday.html | 2025-01 | [ ] |

---

## Exemption thresholds to watch

These dollar thresholds are set by statute and change infrequently but do change.

| City | Category | Threshold | Rule |
|------|----------|-----------|------|
| New York (JFK) | Clothing | $110/item | Items under $110 exempt from state+city tax |
| Boston (BOS) | Clothing | $175/item | Items under $175 fully exempt |
| MA Holiday | All eligible | $2,500/item | Per-item cap during holiday weekend |
| FL Back-to-School | Clothing | $100/item | Per-item cap |
| TX Back-to-School | Clothing | $100/item | Per-item cap |
| TN Back-to-School | Clothing | $100/item | Per-item cap |
| TN Back-to-School | Computers | $1,500/item | Per-item cap |

---

## Notes

- CA rates vary by county/city. LAX (LA County) and SFO (SF County) have different rates — verify separately.
- HI uses a General Excise Tax (GET), not a traditional sales tax. It behaves differently and is often passed through to consumers.
- DC alcohol is taxed at 10%, not the standard 6% — verify this remains a separate rate.
- OR, MT, NH, DE have no sales tax — if cities are added from these states, rate = 0%.
