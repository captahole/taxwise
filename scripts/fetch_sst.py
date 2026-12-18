"""
fetch_sst.py
Downloads the Streamlined Sales Tax rate and taxability matrix files
for SST member states, filters to JetBlue city ZIPs, and returns
a dict of { airport_code: { category: rate } } for SST-covered cities.

SST rate file: https://www.streamlinedsalestax.org/for-businesses/rate-and-boundary-database
Published quarterly around Feb 20, May 20, Aug 20, Nov 20.
"""

import csv
import io
import zipfile
import requests

SST_RATE_URL = "https://www.streamlinedsalestax.org/Shared_Content/Rate_and_Boundary_Database/Rates/SST_Rate_File.zip"

# JetBlue cities in SST member states with representative ZIP codes
# Non-SST states (CA, NY, IL, CO, HI, PA, MA, DC, OR) handled by scrape_states.py
SST_CITIES = {
    "FLL": {"zip": "33315", "city": "Fort Lauderdale", "state": "FL"},
    "MCO": {"zip": "32827", "city": "Orlando",         "state": "FL"},
    "TPA": {"zip": "33607", "city": "Tampa",           "state": "FL"},
    "MIA": {"zip": "33126", "city": "Miami",           "state": "FL"},
    "PBI": {"zip": "33406", "city": "West Palm Beach", "state": "FL"},
    "RSW": {"zip": "33913", "city": "Fort Myers",      "state": "FL"},
    "JAX": {"zip": "32218", "city": "Jacksonville",    "state": "FL"},
    "PIE": {"zip": "33782", "city": "St. Petersburg",  "state": "FL"},
    "EYW": {"zip": "33040", "city": "Key West",        "state": "FL"},
    "ATL": {"zip": "30320", "city": "Atlanta",         "state": "GA"},
    "SAV": {"zip": "31408", "city": "Savannah",        "state": "GA"},
    "BNA": {"zip": "37214", "city": "Nashville",       "state": "TN"},
    "MEM": {"zip": "38116", "city": "Memphis",         "state": "TN"},
    "MSY": {"zip": "70032", "city": "New Orleans",     "state": "LA"},
    "MSP": {"zip": "55111", "city": "Minneapolis",     "state": "MN"},
    "LAS": {"zip": "89119", "city": "Las Vegas",       "state": "NV"},
    "RNO": {"zip": "89502", "city": "Reno",            "state": "NV"},
    "SEA": {"zip": "98158", "city": "Seattle",         "state": "WA"},
    "DFW": {"zip": "75261", "city": "Dallas",          "state": "TX"},
    "IAH": {"zip": "77032", "city": "Houston",         "state": "TX"},
    "AUS": {"zip": "78719", "city": "Austin",          "state": "TX"},
    "SAT": {"zip": "78216", "city": "San Antonio",     "state": "TX"},
    "HOU": {"zip": "77061", "city": "Houston Hobby",   "state": "TX"},
    "IND": {"zip": "46241", "city": "Indianapolis",    "state": "IN"},
    "CMH": {"zip": "43219", "city": "Columbus",        "state": "OH"},
    "CLE": {"zip": "44135", "city": "Cleveland",       "state": "OH"},
    "DTW": {"zip": "48242", "city": "Detroit",         "state": "MI"},
    "MKE": {"zip": "53207", "city": "Milwaukee",       "state": "WI"},
    "STL": {"zip": "63145", "city": "St. Louis",       "state": "MO"},
    "OMA": {"zip": "68110", "city": "Omaha",           "state": "NE"},
    "SLC": {"zip": "84122", "city": "Salt Lake City",  "state": "UT"},
    "ABQ": {"zip": "87106", "city": "Albuquerque",     "state": "NM"},
    "RDU": {"zip": "27623", "city": "Raleigh",         "state": "NC"},
    "CLT": {"zip": "28208", "city": "Charlotte",       "state": "NC"},
    "CHS": {"zip": "29418", "city": "Charleston",      "state": "SC"},
    "BHM": {"zip": "35212", "city": "Birmingham",      "state": "AL"},
    "BUF": {"zip": "14225", "city": "Buffalo",         "state": "NY"},  # NY not SST but included for completeness
    "PVD": {"zip": "02905", "city": "Providence",      "state": "RI"},
    "BTV": {"zip": "05401", "city": "Burlington",      "state": "VT"},
}

# SST category codes mapped to TaxWise categories
# SST uses numeric product codes; these are the relevant ones
SST_CATEGORY_MAP = {
    "clothing":    ["100", "105", "110"],   # Clothing and footwear
    "electronics": ["300", "310", "320"],   # Electronic equipment
    "cosmetics":   ["200", "210"],          # Health/beauty
    "general":     ["000"],                 # General tangible personal property
    "alcohol":     ["400", "410"],          # Alcoholic beverages
}


def _safe_float(val):
    """Convert to float, guarding against NaN/inf strings from malformed CSV rows."""
    try:
        f = float(val or 0)
        if f != f or f == float('inf') or f == float('-inf'):  # NaN or inf check
            return 0.0
        return f
    except (ValueError, TypeError):
        return 0.0


def fetch_sst_rates():
    """Download SST rate ZIP and parse the rate CSV."""
    print("Downloading SST rate file...")
    try:
        resp = requests.get(SST_RATE_URL, timeout=30)
        resp.raise_for_status()
    except requests.RequestException as e:
        print(f"Failed to download SST file: {e}")
        return {}

    results = {}
    with zipfile.ZipFile(io.BytesIO(resp.content)) as z:
        # SST ZIP contains a CSV named something like "SST_Rate_File_YYYYMMDD.csv"
        csv_name = next((n for n in z.namelist() if n.endswith('.csv')), None)
        if not csv_name:
            print("No CSV found in SST ZIP")
            return {}

        print(f"Parsing {csv_name}...")
        with z.open(csv_name) as f:
            reader = csv.DictReader(io.TextIOWrapper(f, encoding='utf-8-sig'))
            # Validate expected columns exist before processing
            expected_cols = {'ZipCode', 'StateRate', 'CountyRate', 'CityRate', 'SpecialRate'}
            first_row = next(reader, None)
            if first_row is None:
                print("ERROR: SST CSV is empty")
                return {}
            missing = expected_cols - set(first_row.keys())
            if missing:
                print(f"ERROR: SST CSV missing expected columns: {missing}")
                print(f"  Found columns: {list(first_row.keys())}")
                return {}
            # Re-include first_row (consumed by next()) then iterate the rest
            all_rows = [first_row] + list(reader)
            # Build a ZIP -> combined rate lookup
            zip_rates = {}
            for row in all_rows:
                zip_code = row.get('ZipCode', '').strip().zfill(5)
                if zip_code:
                    try:
                        state_rate  = _safe_float(row.get('StateRate', 0))
                        county_rate = _safe_float(row.get('CountyRate', 0))
                        city_rate   = _safe_float(row.get('CityRate', 0))
                        special     = _safe_float(row.get('SpecialRate', 0))
                        combined    = state_rate + county_rate + city_rate + special
                        zip_rates[zip_code] = {
                            'combined': combined,
                            'state':    state_rate,
                            'county':   county_rate,
                            'city':     city_rate,
                            'special':  special,
                        }
                    except (ValueError, TypeError, ArithmeticError):
                        continue

    # Map ZIP rates to airport codes
    for code, info in SST_CITIES.items():
        z = info['zip']
        if z in zip_rates:
            results[code] = {
                'city':     info['city'],
                'state':    info['state'],
                'code':     code,
                'rates':    zip_rates[z],
            }
        else:
            print(f"  WARNING: ZIP {z} ({code}) not found in SST file")

    print(f"SST: matched {len(results)}/{len(SST_CITIES)} cities")
    return results


if __name__ == "__main__":
    import json
    data = fetch_sst_rates()
    print(json.dumps(data, indent=2))
