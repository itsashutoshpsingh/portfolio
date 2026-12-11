#!/bin/sh
# Copy each project's GitHub Pages site (its docs/ folder) to live/<repo>/ so the portfolio serves the live pages.
# Usage: scripts/sync_projects.sh <folder holding the project checkouts>
set -eu
for r in cisco-zone-firewall-segmentation windows-disk-forensics-autopsy splunk-ransomware-incident-response automotive-ot-risk-iec62443-cvss secure-clinical-data-crypto-python ml-intrusion-detection-cicids2017 defi-fraud-detection-differential-privacy adaptive-phishing-detection-research active-directory-network-pentest; do
  test -f "$1/$r/docs/index.html"
  rm -rf "live/$r" && mkdir -p "live/$r" && cp -r "$1/$r/docs/." "live/$r/"
done
python3 "$(dirname "$0")/apply_kit.py"
