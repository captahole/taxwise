"""
audit.py
Runs SST fetch + non-SST scrapers, diffs against current data.js,
and opens a GitHub pull request with proposed changes.

Usage:
    python scripts/audit.py

Requires:
    GITHUB_TOKEN env var (or in .env)
    GITHUB_REPO  env var, e.g. "captahole/taxwise"
"""

import os
import re
import sys
import json
import html
import datetime as dt
from dotenv import load_dotenv
from github import Github
from fetch_sst import fetch_sst_rates
from scrape_states import scrape_all_non_sst

load_dotenv()

GITHUB_TOKEN = os.environ.get("GITHUB_TOKEN")
GITHUB_REPO  = os.environ.get("GITHUB_REPO", "captahole/taxwise")
DATA_JS_PATH = os.path.join(os.path.dirname(__file__), "..", "data.js")
THRESHOLD    = 0.001  # Flag if rate differs by more than 0.1%


def load_current_rates():
    """Parse current rates from data.js using regex."""
    with open(DATA_JS_PATH, "r") as f:
        content = f.read()

    rates = {}
    # Match each city block: code and general rate
    city_blocks = re.findall(
        r'city:\s*"([^"]+)".*?state:\s*"([^"]+)".*?code:\s*"([^"]+)".*?'
        r'general:\s*\{[^}]*rate:\s*([\d.]+)',
        content, re.DOTALL
    )
    for city, state, code, rate in city_blocks:
        rates[code] = {'city': city, 'state': state, 'current_rate': float(rate)}
    return rates


def build_findings(current, sst, non_sst):
    """Compare scraped rates to current data.js rates."""
    all_scraped = {**sst, **non_sst}
    findings = []

    for code, scraped in all_scraped.items():
        new_rate = scraped.get('combined', 0)
        if code in current:
            old_rate = current[code]['current_rate']
            diff = abs(new_rate - old_rate)
            if diff > THRESHOLD:
                findings.append({
                    'code':     code,
                    'city':     current[code]['city'],
                    'state':    current[code]['state'],
                    'old_rate': old_rate,
                    'new_rate': new_rate,
                    'diff':     round(diff, 5),
                    'source':   scraped.get('source', ''),
                    'status':   'CHANGED',
                })
        else:
            findings.append({
                'code':     code,
                'city':     scraped.get('city', code),
                'state':    scraped.get('state', ''),
                'old_rate': None,
                'new_rate': new_rate,
                'diff':     None,
                'source':   scraped.get('source', ''),
                'status':   'NEW',
            })

    return findings


def build_pr_body(findings, run_date):
    if not findings:
        return f"## Tax Rate Audit — {run_date}\n\nNo rate changes detected. All rates match current data.js.\n"

    changed = [f for f in findings if f['status'] == 'CHANGED']
    new     = [f for f in findings if f['status'] == 'NEW']

    lines = [f"## Tax Rate Audit — {run_date}", ""]

    if changed:
        lines.append(f"### ⚠️ {len(changed)} rate change(s) detected\n")
        lines.append("| Code | City | Old Rate | New Rate | Diff | Source |")
        lines.append("|------|------|----------|----------|------|--------|")
        for f in changed:
            safe_city   = html.escape(str(f['city']))
            safe_state  = html.escape(str(f['state']))
            safe_code   = html.escape(str(f['code']))
            raw_source  = str(f['source'])  # URLs must not be HTML-escaped in markdown links
            lines.append(
                f"| {safe_code} | {safe_city}, {safe_state} "
                f"| {f['old_rate']*100:.3f}% | {f['new_rate']*100:.3f}% "
                f"| {f['diff']*100:.3f}% | [source]({raw_source}) |"
            )
        lines.append("")

    if new:
        lines.append(f"### ✨ {len(new)} new city/cities found\n")
        lines.append("| Code | City | Rate | Source |")
        lines.append("|------|------|------|--------|")
        for f in new:
            safe_city   = html.escape(str(f['city']))
            safe_state  = html.escape(str(f['state']))
            safe_code   = html.escape(str(f['code']))
            raw_source  = str(f['source'])  # URLs must not be HTML-escaped in markdown links
            lines.append(
                f"| {safe_code} | {safe_city}, {safe_state} "
                f"| {f['new_rate']*100:.3f}% | [source]({raw_source}) |"
            )
        lines.append("")

    lines += [
        "---",
        "**Review each change against the official source before merging.**",
        "Use the Report button in the app or email captahole@pm.me if anything looks wrong.",
    ]
    return "\n".join(lines)


def open_pr(findings, run_date):
    if not findings:
        print("No findings — no PR needed.")
        return

    g    = Github(GITHUB_TOKEN)
    repo = g.get_repo(GITHUB_REPO)

    branch_name = f"tax-audit-{run_date}"
    main = repo.get_branch("main")

    # Create branch
    repo.create_git_ref(f"refs/heads/{branch_name}", main.commit.sha)

    # Write findings JSON as a new file on the branch for review
    findings_json = json.dumps(findings, indent=2)
    path = f"audit_results/{run_date}.json"
    try:
        existing = repo.get_contents(path, ref=branch_name)
        repo.update_file(path, f"Audit {run_date}", findings_json,
                         existing.sha, branch=branch_name)
    except Exception:
        repo.create_file(path, f"Audit {run_date}", findings_json,
                         branch=branch_name)

    # Open PR
    pr = repo.create_pull(
        title=f"Tax Rate Audit — {run_date}",
        body=build_pr_body(findings, run_date),
        head=branch_name,
        base="main",
    )
    print(f"PR opened: {pr.html_url}")


def main():
    run_date = dt.datetime.now(dt.timezone.utc).date().isoformat()
    print(f"=== TaxWise Audit {run_date} ===")

    print("\n[1/3] Fetching SST rates...")
    sst = fetch_sst_rates()

    print("\n[2/3] Scraping non-SST states...")
    non_sst = scrape_all_non_sst()

    print("\n[3/3] Diffing against data.js...")
    current  = load_current_rates()
    findings = build_findings(current, sst, non_sst)

    print(f"\nFindings: {len(findings)} ({sum(1 for f in findings if f['status']=='CHANGED')} changed, "
          f"{sum(1 for f in findings if f['status']=='NEW')} new)")

    if not GITHUB_TOKEN:
        print("ERROR: GITHUB_TOKEN not set.", file=sys.stderr)
        sys.exit(1)
    open_pr(findings, run_date)


if __name__ == "__main__":
    main()
