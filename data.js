const TAX_RULES = [
  // State, county, city, special district rates by category
  // Format: { city, state, zip_prefix, categories: { clothing, electronics, cosmetics, general, alcohol } }
  {
    city: "New York", state: "NY", code: "JFK",
    categories: {
      clothing: { rate: 0.045, note: "Items under $110 exempt from state tax", threshold: 110, exempt_below: true, state: 0.04, county: 0.045, city: 0.04875 },
      electronics: { rate: 0.08875, state: 0.04, county: 0.045, city: 0.04875 },
      cosmetics: { rate: 0.08875, state: 0.04, county: 0.045, city: 0.04875 },
      general: { rate: 0.08875, state: 0.04, county: 0.045, city: 0.04875 },
      alcohol: { rate: 0.08875, state: 0.04, county: 0.045, city: 0.04875, plus_excise: true },
      groceries: { rate: 0.0, note: "Unprepared groceries exempt from NY sales tax" },
      restaurants: { rate: 0.08875, note: "Restaurant meals & prepared food taxed at full rate" }
    },
    source: "https://www.tax.ny.gov/pubs_and_bulls/tg_bulletins/st/clothing.htm",
    verified: "2026-12"
  },
  {
    city: "Los Angeles", state: "CA", code: "LAX",
    categories: {
      clothing: { rate: 0.1025, state: 0.0725, county: 0.01, city: 0.0025, special: 0.015 },
      electronics: { rate: 0.1025, state: 0.0725, county: 0.01, city: 0.0025, special: 0.015 },
      cosmetics: { rate: 0.1025, state: 0.0725, county: 0.01, city: 0.0025, special: 0.015 },
      general: { rate: 0.1025, state: 0.0725, county: 0.01, city: 0.0025, special: 0.015 },
      alcohol: { rate: 0.1025, state: 0.0725, county: 0.01, city: 0.0025, special: 0.015, plus_excise: true },
      groceries: { rate: 0.0, note: "Unprepared groceries exempt from CA sales tax" },
      restaurants: { rate: 0.1025, note: "Restaurant meals taxed at full rate" }
    },
    source: "https://www.cdtfa.ca.gov/taxes-and-fees/rates.aspx",
    verified: "2026-12"
  },
  {
    city: "Chicago", state: "IL", code: "ORD",
    categories: {
      clothing: { rate: 0.1025, state: 0.0625, county: 0.0175, city: 0.0125, special: 0.01 },
      electronics: { rate: 0.1025, state: 0.0625, county: 0.0175, city: 0.0125, special: 0.01 },
      cosmetics: { rate: 0.1025, state: 0.0625, county: 0.0175, city: 0.0125, special: 0.01 },
      general: { rate: 0.1025, state: 0.0625, county: 0.0175, city: 0.0125, special: 0.01 },
      alcohol: { rate: 0.1025, state: 0.0625, county: 0.0175, city: 0.0125, special: 0.01, plus_excise: true },
      groceries: { rate: 0.01, state: 0.01, note: "IL groceries taxed at reduced 1% state rate; no local tax on groceries" },
      restaurants: { rate: 0.1025, note: "Restaurant meals taxed at full rate" }
    },
    source: "https://www.chicago.gov/city/en/depts/fin/supp_info/revenue/tax_list.html",
    verified: "2026-12"
  },
  {
    city: "Miami", state: "FL", code: "MIA",
    categories: {
      clothing: { rate: 0.07, state: 0.06, county: 0.01 },
      electronics: { rate: 0.07, state: 0.06, county: 0.01 },
      cosmetics: { rate: 0.07, state: 0.06, county: 0.01 },
      general: { rate: 0.07, state: 0.06, county: 0.01 },
      alcohol: { rate: 0.07, state: 0.06, county: 0.01, plus_excise: true },
      groceries: { rate: 0.0, note: "Groceries exempt from FL sales tax" },
      restaurants: { rate: 0.07, note: "Restaurant meals taxed at full rate (6% state + 1% county)" }
    },
    source: "https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx",
    verified: "2026-12"
  },
  {
    city: "Boston", state: "MA", code: "BOS",
    categories: {
      clothing: { rate: 0.0625, note: 'MA clothing: first $175 exempt, remainder taxed at 6.25%', threshold: 175, exempt_below: true, partial_exempt: true, taxable_rate: 0.0625, state: 0.0625 },
      electronics: { rate: 0.0625, state: 0.0625 },
      cosmetics: { rate: 0.0625, state: 0.0625 },
      general: { rate: 0.0625, state: 0.0625 },
      alcohol: { rate: 0.0625, state: 0.0625, plus_excise: true },
      groceries: { rate: 0.0, note: "Groceries exempt from MA sales tax" },
      restaurants: { rate: 0.07, note: "Prepared food & restaurant meals: 6.25% state + 0.75% local meals excise" }
    },
    source: "https://www.mass.gov/info-details/sales-and-use-tax",
    verified: "2026-12"
  },
  {
    city: "Orlando", state: "FL", code: "MCO",
    categories: {
      clothing: { rate: 0.065, state: 0.06, county: 0.005 },
      electronics: { rate: 0.065, state: 0.06, county: 0.005 },
      cosmetics: { rate: 0.065, state: 0.06, county: 0.005 },
      general: { rate: 0.065, state: 0.06, county: 0.005 },
      alcohol: { rate: 0.065, state: 0.06, county: 0.005, plus_excise: true },
      groceries: { rate: 0.0, note: "Groceries exempt from FL sales tax" },
      restaurants: { rate: 0.065, note: "Restaurant meals taxed at full rate (6% state + 0.5% county)" }
    },
    source: "https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx",
    verified: "2026-12"
  },
  {
    city: "Seattle", state: "WA", code: "SEA",
    categories: {
      clothing: { rate: 0.1025, state: 0.065, city: 0.036, special: 0.0015 },
      electronics: { rate: 0.1025, state: 0.065, city: 0.036, special: 0.0015 },
      cosmetics: { rate: 0.1025, state: 0.065, city: 0.036, special: 0.0015 },
      general: { rate: 0.1025, state: 0.065, city: 0.036, special: 0.0015 },
      alcohol: { rate: 0.1025, state: 0.065, city: 0.036, special: 0.0015, plus_excise: true },
      groceries: { rate: 0.0, note: "Unprepared groceries exempt from WA sales tax" },
      restaurants: { rate: 0.1025, note: "Restaurant meals taxed at full rate" }
    },
    source: "https://dor.wa.gov/taxes-rates/sales-and-use-tax-rates",
    verified: "2026-12"
  },
  {
    city: "Dallas", state: "TX", code: "DFW",
    categories: {
      clothing: { rate: 0.0825, state: 0.0625, city: 0.02 },
      electronics: { rate: 0.0825, state: 0.0625, city: 0.02 },
      cosmetics: { rate: 0.0825, state: 0.0625, city: 0.02 },
      general: { rate: 0.0825, state: 0.0625, city: 0.02 },
      alcohol: { rate: 0.0825, state: 0.0625, city: 0.02, plus_excise: true },
      groceries: { rate: 0.0, note: "Unprepared groceries exempt from TX sales tax" },
      restaurants: { rate: 0.0825, note: "Restaurant meals taxed at full rate" }
    },
    source: "https://comptroller.texas.gov/taxes/sales/",
    verified: "2026-12"
  },
  {
    city: "Denver", state: "CO", code: "DEN",
    categories: {
      clothing: { rate: 0.0886, state: 0.029, county: 0.0025, city: 0.0488, special: 0.0083 },
      electronics: { rate: 0.0886, state: 0.029, county: 0.0025, city: 0.0488, special: 0.0083 },
      cosmetics: { rate: 0.0886, state: 0.029, county: 0.0025, city: 0.0488, special: 0.0083 },
      general: { rate: 0.0886, state: 0.029, county: 0.0025, city: 0.0488, special: 0.0083 },
      alcohol: { rate: 0.0886, state: 0.029, county: 0.0025, city: 0.0488, special: 0.0083, plus_excise: true },
      groceries: { rate: 0.0481, state: 0.0, county: 0.0, city: 0.0481, note: "CO state exempts groceries; Denver city tax of 4.81% applies" },
      restaurants: { rate: 0.0886, note: "Restaurant meals taxed at full rate" }
    },
    source: "https://www.denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Department-of-Finance/Revenue-Division/Sales-Use-Tax",
    verified: "2026-12"
  },
  {
    city: "Las Vegas", state: "NV", code: "LAS",
    categories: {
      clothing: { rate: 0.0838, state: 0.046, county: 0.0378 },
      electronics: { rate: 0.0838, state: 0.046, county: 0.0378 },
      cosmetics: { rate: 0.0838, state: 0.046, county: 0.0378 },
      general: { rate: 0.0838, state: 0.046, county: 0.0378 },
      alcohol: { rate: 0.0838, state: 0.046, county: 0.0378, plus_excise: true },
      groceries: { rate: 0.0, note: "Unprepared groceries exempt from NV sales tax" },
      restaurants: { rate: 0.0838, note: "Restaurant meals taxed at full rate" }
    },
    source: "https://tax.nv.gov/FAQs/Sales_Tax_Information___FAQ_s/",
    verified: "2026-12"
  },
  {
    city: "Portland", state: "OR", code: "PDX",
    categories: {
      clothing: { rate: 0.0, note: "Oregon has no sales tax", state: 0.0 },
      electronics: { rate: 0.0, note: "Oregon has no sales tax", state: 0.0 },
      cosmetics: { rate: 0.0, note: "Oregon has no sales tax", state: 0.0 },
      general: { rate: 0.0, note: "Oregon has no sales tax", state: 0.0 },
      alcohol: { rate: 0.0, note: "Oregon has no sales tax (excise included in price)", state: 0.0 },
      groceries: { rate: 0.0, note: "Oregon has no sales tax" },
      restaurants: { rate: 0.0, note: "Oregon has no sales tax" }
    },
    source: "https://www.oregon.gov/dor/programs/businesses/Pages/sales-tax.aspx",
    verified: "2026-12"
  },
  {
    city: "Atlanta", state: "GA", code: "ATL",
    categories: {
      clothing: { rate: 0.089, state: 0.04, county: 0.03, city: 0.019 },
      electronics: { rate: 0.089, state: 0.04, county: 0.03, city: 0.019 },
      cosmetics: { rate: 0.089, state: 0.04, county: 0.03, city: 0.019 },
      general: { rate: 0.089, state: 0.04, county: 0.03, city: 0.019 },
      alcohol: { rate: 0.089, state: 0.04, county: 0.03, city: 0.019, plus_excise: true },
      groceries: { rate: 0.0, note: "Unprepared groceries exempt from GA sales tax" },
      restaurants: { rate: 0.089, note: "Restaurant meals taxed at full rate" }
    },
    source: "https://dor.georgia.gov/taxes/business-taxes/sales-use-tax",
    verified: "2026-12"
  },
  {
    city: "Phoenix", state: "AZ", code: "PHX",
    categories: {
      clothing: { rate: 0.086, state: 0.056, city: 0.03 },
      electronics: { rate: 0.086, state: 0.056, city: 0.03 },
      cosmetics: { rate: 0.086, state: 0.056, city: 0.03 },
      general: { rate: 0.086, state: 0.056, city: 0.03 },
      alcohol: { rate: 0.086, state: 0.056, city: 0.03, plus_excise: true },
      groceries: { rate: 0.02, state: 0.0, city: 0.02, note: "AZ state exempts groceries; Phoenix city TPT of 2% applies" },
      restaurants: { rate: 0.086, note: "Restaurant meals taxed at full rate" }
    },
    source: "https://azdor.gov/transaction-privilege-tax",
    verified: "2026-12"
  },
  {
    city: "Minneapolis", state: "MN", code: "MSP",
    categories: {
      clothing: { rate: 0.0, note: "Clothing exempt from MN sales tax", state: 0.0 },
      electronics: { rate: 0.08025, state: 0.06875, county: 0.005, special: 0.0065 },
      cosmetics: { rate: 0.08025, state: 0.06875, county: 0.005, special: 0.0065 },
      general: { rate: 0.08025, state: 0.06875, county: 0.005, special: 0.0065 },
      alcohol: { rate: 0.08025, state: 0.06875, county: 0.005, special: 0.0065, plus_excise: true },
      groceries: { rate: 0.0, note: "Unprepared groceries exempt from MN sales tax" },
      restaurants: { rate: 0.08025, note: "Restaurant meals taxed at full rate" }
    },
    source: "https://www.revenue.state.mn.us/sales-tax-rate-guide",
    verified: "2026-12"
  },
  {
    city: "Washington DC", state: "DC", code: "DCA",
    categories: {
      clothing: { rate: 0.06, state: 0.06 },
      electronics: { rate: 0.06, state: 0.06 },
      cosmetics: { rate: 0.06, state: 0.06 },
      general: { rate: 0.06, state: 0.06 },
      alcohol: { rate: 0.1, state: 0.1, note: "DC alcohol rate is 10%" },
      groceries: { rate: 0.0, note: "Unprepared groceries exempt from DC sales tax" },
      restaurants: { rate: 0.1, note: "Restaurant meals taxed at 10%" }
    },
    source: "https://otr.cfo.dc.gov/page/sales-and-use-tax",
    verified: "2026-12"
  },
  {
    city: "San Francisco", state: "CA", code: "SFO",
    categories: {
      clothing: { rate: 0.08625, state: 0.0725, county: 0.01, special: 0.00375 },
      electronics: { rate: 0.08625, state: 0.0725, county: 0.01, special: 0.00375 },
      cosmetics: { rate: 0.08625, state: 0.0725, county: 0.01, special: 0.00375 },
      general: { rate: 0.08625, state: 0.0725, county: 0.01, special: 0.00375 },
      alcohol: { rate: 0.08625, state: 0.0725, county: 0.01, special: 0.00375, plus_excise: true },
      groceries: { rate: 0.0, note: "Unprepared groceries exempt from CA sales tax" },
      restaurants: { rate: 0.08625, note: "Restaurant meals taxed at full rate" }
    },
    source: "https://www.cdtfa.ca.gov/taxes-and-fees/rates.aspx",
    verified: "2026-12"
  },
  {
    city: "Honolulu", state: "HI", code: "HNL",
    categories: {
      clothing: { rate: 0.045, state: 0.04, county: 0.005, note: "Hawaii GET, not traditional sales tax" },
      electronics: { rate: 0.045, state: 0.04, county: 0.005 },
      cosmetics: { rate: 0.045, state: 0.04, county: 0.005 },
      general: { rate: 0.045, state: 0.04, county: 0.005 },
      alcohol: { rate: 0.045, state: 0.04, county: 0.005, plus_excise: true },
      groceries: { rate: 0.045, state: 0.04, county: 0.005, note: "Hawaii GET applies to groceries at 4.5%" },
      restaurants: { rate: 0.045, note: "Restaurant meals subject to GET at 4.5%" }
    },
    source: "https://tax.hawaii.gov/geninfo/taxrates/",
    verified: "2026-12"
  },
  {
    city: "Nashville", state: "TN", code: "BNA",
    categories: {
      clothing: { rate: 0.0975, state: 0.07, county: 0.0275 },
      electronics: { rate: 0.0975, state: 0.07, county: 0.0275 },
      cosmetics: { rate: 0.0975, state: 0.07, county: 0.0275 },
      general: { rate: 0.0975, state: 0.07, county: 0.0275 },
      alcohol: { rate: 0.0975, state: 0.07, county: 0.0275, plus_excise: true },
      groceries: { rate: 0.0675, state: 0.04, county: 0.0275, note: "TN groceries taxed at reduced 4% state rate + 2.75% county" },
      restaurants: { rate: 0.0975, note: "Restaurant meals taxed at full rate" }
    },
    source: "https://www.tn.gov/revenue/taxes/sales-and-use-tax.html",
    verified: "2026-12"
  },
  {
    city: "New Orleans", state: "LA", code: "MSY",
    categories: {
      clothing: { rate: 0.0945, state: 0.0445, county: 0.05 },
      electronics: { rate: 0.0945, state: 0.0445, county: 0.05 },
      cosmetics: { rate: 0.0945, state: 0.0445, county: 0.05 },
      general: { rate: 0.0945, state: 0.0445, county: 0.05 },
      alcohol: { rate: 0.0945, state: 0.0445, county: 0.05, plus_excise: true },
      groceries: { rate: 0.0945, state: 0.0445, county: 0.05, note: "LA taxes groceries at full rate (state 4.45% + Orleans Parish 5%)" },
      restaurants: { rate: 0.0945, note: "Restaurant meals taxed at full rate" }
    },
    source: "https://revenue.louisiana.gov/SalesTax",
    verified: "2026-12"
  },
  {
    city: "Fort Lauderdale", state: "FL", code: "FLL",
    categories: {
      clothing:    { rate: 0.07, state: 0.06, county: 0.01 },
      electronics: { rate: 0.07, state: 0.06, county: 0.01 },
      cosmetics:   { rate: 0.07, state: 0.06, county: 0.01 },
      general:     { rate: 0.07, state: 0.06, county: 0.01 },
      alcohol:     { rate: 0.07, state: 0.06, county: 0.01, plus_excise: true },
      groceries:   { rate: 0.0, note: "Groceries exempt from FL sales tax" },
      restaurants: { rate: 0.07, note: "Restaurant meals taxed at full rate (6% state + 1% county)" }
    },
    source: "https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx",
    verified: "2026-12"
  },
  {
    city: "Philadelphia", state: "PA", code: "PHL",
    categories: {
      clothing: { rate: 0.0, note: "Clothing exempt from PA sales tax", state: 0.0 },
      electronics: { rate: 0.08, state: 0.06, city: 0.02 },
      cosmetics: { rate: 0.08, state: 0.06, city: 0.02 },
      general: { rate: 0.08, state: 0.06, city: 0.02 },
      alcohol: { rate: 0.08, state: 0.06, city: 0.02, plus_excise: true },
      groceries: { rate: 0.0, note: "Unprepared groceries exempt from PA sales tax" },
      restaurants: { rate: 0.08, note: "Restaurant meals taxed at full rate" }
    },
    source: "https://www.revenue.pa.gov/TaxTypes/SUT/Pages/default.aspx",
    verified: "2026-12"
  }
];

function calculateTax(cityData, category, price) {
  const rule = cityData.categories[category];
  if (!rule) return { tax: 0, rate: 0, note: 'Category not found' };

  let effectiveRate = rule.rate;
  let note = rule.note || null;

  if (rule.exempt_below && rule.threshold) {
    if (price <= rule.threshold) {
      // Entire purchase is exempt
      effectiveRate = 0;
      note = rule.note;
    } else if (rule.partial_exempt) {
      // Only the amount over the threshold is taxed (e.g. MA clothing)
      const taxableAmount = price - rule.threshold;
      const tax = taxableAmount * rule.taxable_rate;
      return { tax, rate: rule.taxable_rate, note: rule.note, source: cityData.source, verified: cityData.verified };
    }
  }

  const tax = price * effectiveRate;
  return { tax, rate: effectiveRate, note, source: cityData.source, verified: cityData.verified };
}

const CITY_COORDS = {
  FLL: [26.0726, -80.1527],
  JFK: [40.6413, -73.7781], LAX: [33.9425, -118.4081], ORD: [41.9742, -87.9073],
  MIA: [25.7959, -80.2870], BOS: [42.3656, -71.0096], MCO: [28.4312, -81.3081],
  SEA: [47.4502, -122.3088], DFW: [32.8998, -97.0403], DEN: [39.8561, -104.6737],
  LAS: [36.0840, -115.1537], PDX: [45.5898, -122.5951], ATL: [33.6407, -84.4277],
  PHX: [33.4373, -112.0078], MSP: [44.8848, -93.2223], DCA: [38.8512, -77.0402],
  SFO: [37.6213, -122.3790], HNL: [21.3245, -157.9251], BNA: [36.1263, -86.6774],
  MSY: [29.9934, -90.2580], PHL: [39.8744, -75.2424]
};

function nearestCity(lat, lng) {
  let best = null, bestDist = Infinity;
  for (const [code, [clat, clng]] of Object.entries(CITY_COORDS)) {
    const d = Math.hypot(lat - clat, lng - clng);
    if (d < bestDist) { bestDist = d; best = code; }
  }
  return best;
}

const TAX_HOLIDAYS = [
  {
    code: 'MA-2025', label: 'Massachusetts Sales Tax Holiday',
    cities: ['BOS'],
    categories: ['clothing', 'electronics', 'cosmetics', 'general'],
    start: '08-16', end: '08-17', year: 2025,
    note: 'Most items under $2,500 exempt. Annual weekend holiday.',
    source: 'https://www.mass.gov/info-details/sales-tax-holiday'
  },
  {
    code: 'FL-2025-BTS', label: 'Florida Back-to-School Tax Holiday',
    cities: ['MIA', 'MCO', 'FLL'],
    categories: ['clothing', 'general'],
    start: '08-01', end: '08-11', year: 2025,
    note: 'Clothing ≤$100/item, school supplies ≤$50/item exempt.',
    source: 'https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx'
  },
  {
    code: 'TX-2025-BTS', label: 'Texas Back-to-School Tax Holiday',
    cities: ['DFW'],
    categories: ['clothing', 'general'],
    start: '08-08', end: '08-10', year: 2025,
    note: 'Clothing and footwear under $100 exempt.',
    source: 'https://comptroller.texas.gov/taxes/publications/98-490/'
  },
  {
    code: 'TN-2025-BTS', label: 'Tennessee Back-to-School Tax Holiday',
    cities: ['BNA'],
    categories: ['clothing', 'general'],
    start: '07-25', end: '07-27', year: 2025,
    note: 'Clothing ≤$100, school supplies ≤$100, computers ≤$1,500 exempt.',
    source: 'https://www.tn.gov/revenue/taxes/sales-and-use-tax/sales-tax-holiday.html'
  }
];

function checkHolidays(cityCode, category, date) {
  const d = date || new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const mmdd = mm + '-' + dd;
  const year = d.getFullYear();
  return TAX_HOLIDAYS.filter(h =>
    h.cities.includes(cityCode) &&
    h.categories.includes(category) &&
    (!h.year || h.year === year) &&
    mmdd >= h.start && mmdd <= h.end
  );
}

function getCityByCode(query) {
  if (!query) return undefined;
  const q = query.trim().toUpperCase();
  // Exact airport code match first
  const byCode = TAX_RULES.find(c => c.code === q);
  if (byCode) return byCode;
  // Exact city name match (case-insensitive)
  const qLower = query.trim().toLowerCase();
  const byExactCity = TAX_RULES.find(c => c.city.toLowerCase() === qLower);
  if (byExactCity) return byExactCity;
  // Partial city name match (starts-with)
  return TAX_RULES.find(c => c.city.toLowerCase().startsWith(qLower));
}

/**
 * Search TAX_RULES by airport code or city name fragment.
 * Returns array of matches sorted: exact code > exact city > starts-with > contains.
 */
function searchCities(query) {
  if (!query || !query.trim()) return [];
  const q = query.trim().toLowerCase();
  const exact = [], startsWith = [], contains = [];
  for (const c of TAX_RULES) {
    const codeMatch  = c.code.toLowerCase() === q;
    const cityExact  = c.city.toLowerCase() === q;
    const cityStarts = c.city.toLowerCase().startsWith(q);
    const cityContains = c.city.toLowerCase().includes(q);
    const stateMatch = c.state.toLowerCase() === q;
    if (codeMatch || cityExact) { exact.push(c); }
    else if (cityStarts || stateMatch) { startsWith.push(c); }
    else if (cityContains) { contains.push(c); }
  }
  return [...exact, ...startsWith, ...contains];
}

function compareTrip(homeCode, currentCode, upcomingCodes, category, price) {
  const allCodes = [currentCode, ...upcomingCodes].filter(Boolean);
  const home = getCityByCode(homeCode);
  if (!home) return null;

  const homeTax = calculateTax(home, category, price);
  const results = allCodes.map(code => {
    const city = getCityByCode(code);
    if (!city) return null;
    const taxInfo = calculateTax(city, category, price);
    return {
      city: city.city,
      state: city.state,
      code: city.code,
      tax: taxInfo.tax,
      rate: taxInfo.rate,
      savings: homeTax.tax - taxInfo.tax,
      note: taxInfo.note,
      source: taxInfo.source,
      verified: taxInfo.verified
    };
  }).filter(Boolean);

  results.sort((a, b) => b.savings - a.savings);
  return { home, homeTax, results };
}

// ── Additional JetBlue cities appended ──────────────────────────────────────
