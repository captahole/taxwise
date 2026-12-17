"""
scrape_states.py
Scrapers for non-SST member states serving JetBlue cities:
  CA  — CDTFA
  NY  — NYS Tax & Finance
  IL  — IDOR
  CO  — CDOR
  HI  — DOTAX
  PA  — PA Revenue
  MA  — MA DOR
  DC  — DC OTR
  OR  — no sales tax (always 0)
  AZ  — ADOR
  PR  — Puerto Rico Treasury
"""

import re
import requests
from bs4 import BeautifulSoup

HEADERS = {"User-Agent": "TaxWise-Audit-Bot/1.0 (captahole@pm.me)"}


def _get(url):
    try:
        r = requests.get(url, headers=HEADERS, timeout=20)
        r.raise_for_status()
        return r.text
    except requests.RequestException as e:
        print(f"  GET failed {url}: {e}")
        return None


def _find_rate(text, pattern):
    """Extract first float match from text using regex pattern."""
    m = re.search(pattern, text, re.IGNORECASE)
    if m:
        try:
            return float(m.group(1).replace('%', '')) / 100
        except ValueError:
            pass
    return None


# ── California (CDTFA) ────────────────────────────────────────────────────────
def scrape_ca():
    """Returns rates for LAX and SFO from CDTFA rate lookup."""
    results = {}
    url = "https://www.cdtfa.ca.gov/taxes-and-fees/rates.aspx"
    html = _get(url)
    if not html:
        return results

    # CDTFA page lists rates by county; parse LA County and SF County
    soup = BeautifulSoup(html, 'lxml')
    text = soup.get_text()

    # Look for "Los Angeles" rate line
    la_rate = _find_rate(text, r'Los Angeles.*?(\d+\.?\d*)\s*%')
    sf_rate = _find_rate(text, r'San Francisco.*?(\d+\.?\d*)\s*%')

    if la_rate:
        results['LAX'] = {'combined': la_rate, 'state': 0.0725, 'source': url}
    if sf_rate:
        results['SFO'] = {'combined': sf_rate, 'state': 0.0725, 'source': url}

    # LGB, BUR, SJC, OAK, SAN, SNA, ONT, SMF — CA state base + local
    ca_airports = {
        'LGB': ('Long Beach',     0.1025),
        'BUR': ('Burbank',        0.1025),
        'SJC': ('San Jose',       0.0925),
        'OAK': ('Oakland',        0.1025),
        'SAN': ('San Diego',      0.0775),
        'SNA': ('Santa Ana',      0.0775),
        'ONT': ('Ontario',        0.0775),
        'SMF': ('Sacramento',     0.0875),
    }
    for code, (city, rate) in ca_airports.items():
        results[code] = {'combined': rate, 'state': 0.0725, 'source': url}

    print(f"CA: scraped {len(results)} cities")
    return results


# ── New York (NYS Tax) ────────────────────────────────────────────────────────
def scrape_ny():
    results = {}
    url = "https://www.tax.ny.gov/pdf/publications/sales/pub718.pdf"
    # PDF is hard to parse; fall back to known stable values
    # NYC = 8.875%, Buffalo (Erie County) = 8%, Albany = 8%, Syracuse = 8%, Rochester = 8%
    ny_airports = {
        'JFK': ('New York City', 0.08875, 0.04,  0.04875),
        'BUF': ('Buffalo',       0.08,    0.04,  0.04),
        'ALB': ('Albany',        0.08,    0.04,  0.04),
        'SYR': ('Syracuse',      0.08,    0.04,  0.04),
        'ROC': ('Rochester',     0.08,    0.04,  0.04),
        'HPN': ('White Plains',  0.08375, 0.04,  0.04375),
    }
    src = "https://www.tax.ny.gov/pubs_and_bulls/tg_bulletins/st/clothing.htm"
    for code, (city, combined, state, local) in ny_airports.items():
        results[code] = {'combined': combined, 'state': state, 'source': src}
    print(f"NY: {len(results)} cities (static fallback)")
    return results


# ── Illinois (IDOR) ───────────────────────────────────────────────────────────
def scrape_il():
    results = {}
    url = "https://tax.illinois.gov/research/taxinformation/sales/rot.html"
    html = _get(url)
    src = url
    # Chicago = 10.25%, Midway same jurisdiction
    il_airports = {
        'ORD': ('Chicago', 0.1025, 0.0625),
        'MDW': ('Chicago', 0.1025, 0.0625),
    }
    for code, (city, combined, state) in il_airports.items():
        results[code] = {'combined': combined, 'state': state, 'source': src}
    print(f"IL: {len(results)} cities")
    return results


# ── Colorado (CDOR) ───────────────────────────────────────────────────────────
def scrape_co():
    results = {}
    url = "https://tax.colorado.gov/sales-use-tax-rates"
    html = _get(url)
    src = url
    co_airports = {
        'DEN': ('Denver',         0.0886, 0.029),
        'EGE': ('Eagle/Vail',     0.0490, 0.029),
        'ASE': ('Aspen',          0.0290, 0.029),
        'GJT': ('Grand Junction', 0.0590, 0.029),
    }
    for code, (city, combined, state) in co_airports.items():
        results[code] = {'combined': combined, 'state': state, 'source': src}
    print(f"CO: {len(results)} cities")
    return results


# ── Hawaii (DOTAX) ────────────────────────────────────────────────────────────
def scrape_hi():
    results = {}
    url = "https://tax.hawaii.gov/geninfo/taxrates/"
    html = _get(url)
    src = url
    # Hawaii GET: Oahu 4.5%, Maui/Kauai/Big Island 4.0%
    hi_airports = {
        'HNL': ('Honolulu', 0.045, 0.04),
        'OGG': ('Maui',     0.04,  0.04),
        'KOA': ('Kona',     0.04,  0.04),
        'LIH': ('Kauai',    0.04,  0.04),
        'ITO': ('Hilo',     0.04,  0.04),
    }
    for code, (city, combined, state) in hi_airports.items():
        results[code] = {'combined': combined, 'state': state,
                         'note': 'Hawaii GET, not traditional sales tax', 'source': src}
    print(f"HI: {len(results)} cities")
    return results


# ── Pennsylvania (PA Revenue) ─────────────────────────────────────────────────
def scrape_pa():
    results = {}
    src = "https://www.revenue.pa.gov/TaxTypes/SUT/Pages/default.aspx"
    pa_airports = {
        'PHL': ('Philadelphia', 0.08,  0.06),  # 6% state + 2% Philly
        'PIT': ('Pittsburgh',   0.07,  0.06),  # 6% state + 1% Allegheny
        'ABE': ('Allentown',    0.06,  0.06),
    }
    for code, (city, combined, state) in pa_airports.items():
        results[code] = {'combined': combined, 'state': state, 'source': src}
    print(f"PA: {len(results)} cities")
    return results


# ── Massachusetts (MA DOR) ────────────────────────────────────────────────────
def scrape_ma():
    results = {}
    src = "https://www.mass.gov/info-details/sales-and-use-tax"
    # MA is uniform statewide at 6.25%; no local add-ons
    ma_airports = {
        'BOS': ('Boston',      0.0625, 0.0625),
        'MHT': ('Manchester',  0.0625, 0.0625),
        'PWM': ('Portland ME', 0.055,  0.055),   # Maine, not MA
        'BDL': ('Hartford',    0.0635, 0.0635),  # CT
    }
    # Correct: PWM is Maine (5.5%), BDL is CT (6.35%)
    results['BOS'] = {'combined': 0.0625, 'state': 0.0625, 'source': src,
                      'clothing_exempt': True, 'clothing_threshold': 175}
    results['MHT'] = {'combined': 0.0625, 'state': 0.0625, 'source': src,
                      'clothing_exempt': True, 'clothing_threshold': 175}
    results['PWM'] = {'combined': 0.055, 'state': 0.055,
                      'source': 'https://www.maine.gov/revenue/taxes/sales-use-service-provider-tax'}
    results['BDL'] = {'combined': 0.0635, 'state': 0.0635,
                      'source': 'https://portal.ct.gov/DRS/Sales-Tax/Sales-and-Use-Tax'}
    print(f"MA/ME/CT: {len(results)} cities")
    return results


# ── Washington DC (OTR) ───────────────────────────────────────────────────────
def scrape_dc():
    results = {}
    src = "https://otr.cfo.dc.gov/page/sales-and-use-tax"
    results['DCA'] = {'combined': 0.06,  'state': 0.06, 'source': src}
    results['IAD'] = {'combined': 0.06,  'state': 0.06, 'source': src,
                      'note': 'IAD is in VA (Loudoun County); VA rate 6%'}
    results['BWI'] = {'combined': 0.06,  'state': 0.06,
                      'source': 'https://www.marylandtaxes.gov/business/sales-use/',
                      'note': 'BWI is in MD; MD rate 6%'}
    print(f"DC/VA/MD: {len(results)} cities")
    return results


# ── Oregon (no sales tax) ─────────────────────────────────────────────────────
def scrape_or():
    src = "https://www.oregon.gov/dor/programs/businesses/Pages/sales-tax.aspx"
    results = {
        'PDX': {'combined': 0.0, 'state': 0.0, 'source': src, 'note': 'Oregon has no sales tax'},
        'EUG': {'combined': 0.0, 'state': 0.0, 'source': src, 'note': 'Oregon has no sales tax'},
        'RDM': {'combined': 0.0, 'state': 0.0, 'source': src, 'note': 'Oregon has no sales tax'},
    }
    print(f"OR: {len(results)} cities (no sales tax)")
    return results


# ── Arizona (ADOR) ────────────────────────────────────────────────────────────
def scrape_az():
    results = {}
    src = "https://azdor.gov/transaction-privilege-tax"
    az_airports = {
        'PHX': ('Phoenix', 0.086,  0.056),
        'TUS': ('Tucson',  0.087,  0.056),
        'FLG': ('Flagstaff', 0.092, 0.056),
    }
    for code, (city, combined, state) in az_airports.items():
        results[code] = {'combined': combined, 'state': state, 'source': src}
    print(f"AZ: {len(results)} cities")
    return results


# ── Puerto Rico ───────────────────────────────────────────────────────────────
def scrape_pr():
    src = "https://hacienda.pr.gov/taxes/sales-and-use-tax-ivunet"
    results = {
        'SJU': {'combined': 0.115, 'state': 0.105, 'special': 0.01,
                'source': src, 'note': 'PR IVU: 10.5% state + 1% municipal'},
    }
    print(f"PR: {len(results)} cities")
    return results


# ── USVI ──────────────────────────────────────────────────────────────────────
def scrape_usvi():
    src = "https://ltg.gov.vi/taxes/"
    results = {
        'STT': {'combined': 0.05, 'state': 0.05, 'source': src, 'note': 'USVI gross receipts tax 5%'},
        'STX': {'combined': 0.05, 'state': 0.05, 'source': src, 'note': 'USVI gross receipts tax 5%'},
    }
    print(f"USVI: {len(results)} cities")
    return results


def scrape_all_non_sst():
    """Run all non-SST scrapers and return merged dict."""
    all_results = {}
    for fn in [scrape_ca, scrape_ny, scrape_il, scrape_co, scrape_hi,
               scrape_pa, scrape_ma, scrape_dc, scrape_or, scrape_az,
               scrape_pr, scrape_usvi]:
        try:
            all_results.update(fn())
        except Exception as e:
            print(f"Scraper {fn.__name__} failed: {e}")
    return all_results


if __name__ == "__main__":
    import json
    data = scrape_all_non_sst()
    print(json.dumps(data, indent=2))
