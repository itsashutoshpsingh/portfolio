# Audit baseline

The "before" numbers for the portfolio-ten work. Taken on 11 December 2026 from branch `portfolio-audit-fixes` (55012f4), served locally with `python3 -m http.server` from the parent folder.

## How it was measured

- Playwright with Chromium: desktop 1440x900, mobile 390x844, and 320px wide for horizontal overflow.
- axe-core 4, rules tagged WCAG 2.0 and 2.1 A and AA plus best practice, run on the desktop render.
- Lighthouse 12, mobile preset, on the home and research pages.
- html-validate with the `recommended` preset (includes style rules such as no inline styles) and with the `standard` preset (real validity problems only).
- linkinator, recursive, internal links only.
- `scripts/check_site.py` for banned phrases, dashes, phone numbers and coursework labels.

## Lighthouse (mobile)

| Page | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Home | 91 | 100 | 100 | 100 |
| Research | 100 | 100 | 100 | 100 |

Home page timings: First Contentful Paint 2.0 s, Largest Contentful Paint 3.2 s, Total Blocking Time 0 ms, Cumulative Layout Shift 0, Speed Index 2.0 s.

## Every page

| Page | Desktop height (px) | Mobile height (px) | axe violations (rules / nodes) | html-validate (recommended) | Console errors | Failed requests | Overflow at 320px | Banned text in render |
|---|---|---|---|---|---|---|---|---|
| / | 22591 | 34662 | 1 / 1 | 17 | 0 | 0 | none | none |
| /research/ | 16612 | 28364 | 0 / 0 | 4 | 0 | 0 | none | none |
| /research/privacy.html | 900 | 844 | 0 / 0 | 1 | 0 | 0 | none | none |
| /404.html | 900 | 844 | 0 / 0 | 1 | 0 | 0 | none | none |
| /live/active-directory-network-pentest/ | 5858 | 15907 | 1 / 5 | 2 | 0 | 0 | none | none |
| /live/adaptive-phishing-detection-research/ | 5486 | 9463 | 0 / 0 | 3 | 0 | 0 | none | –, peer-reviewed |
| /live/automotive-ot-risk-iec62443-cvss/ | 9976 | 17717 | 1 / 34 | 8 | 0 | 0 | none | – |
| /live/cisco-zone-firewall-segmentation/ | 10968 | 20824 | 2 / 4 | 1 | 0 | 0 | none | –, — |
| /live/defi-fraud-detection-differential-privacy/ | 20763 | 40623 | 1 / 2 | 21 | 0 | 0 | none | – |
| /live/ml-intrusion-detection-cicids2017/ | 4332 | 9210 | 0 / 0 | 2 | 0 | 0 | none | none |
| /live/secure-clinical-data-crypto-python/ | 6003 | 9815 | 0 / 0 | 6 | 0 | 0 | none | none |
| /live/splunk-ransomware-incident-response/ | 12867 | 28907 | 0 / 0 | 7 | 0 | 0 | none | none |
| /live/windows-disk-forensics-autopsy/ | 15455 | 31899 | 2 / 26 | 6 | 0 | 0 | none | – |

html-validate with the `standard` preset: 1 error in total (a `<label>` tied to two controls on the dissertation page). The `recommended` totals above are mostly style rules: inline styles (28), lowercase doctype (13), focusable links inside an `aria-hidden` menu (11), native element preferences (9).

## axe violations in detail

- Home and Cisco page: `label-content-name-mismatch` on the brand link (its `aria-label` does not contain the visible text).
- Active Directory page: `label-content-name-mismatch` on 5 network diagram hosts.
- Automotive page: `label-content-name-mismatch` on 34 risk matrix cells.
- Cisco page: `scrollable-region-focusable` on 3 config `<pre>` blocks that scroll but cannot take focus.
- Dissertation page: `svg-img-alt` on 2 charts.
- Forensics page: `heading-order` (2) and `label-content-name-mismatch` on 24 evidence buttons.

## Links

61 internal links checked, 0 broken. The adaptive phishing font 404 did not reproduce locally; it is checked again on the live site in Phase 3.

## Words and characters (`scripts/check_site.py`)

35 problems, all on the nine `live/` pages, none on the home page, research page, `projects.json`, `github/README.md` or the CV:

- 6 pages lack "MSc coursework" or "MSc dissertation" in their text: Active Directory, adaptive phishing, ML intrusion detection, clinical crypto, Splunk and forensics. Cisco, automotive and the dissertation already carry it here, but only in this repo's `live/` copy, which the Monday sync overwrites from the source repos.
- En or em dashes on the automotive (13), dissertation (8), adaptive phishing (7), Cisco and forensics pages, mostly number ranges and tab separators.
- "peer-reviewed" on the adaptive phishing page (a literature search filter, still banned wording).

## Other findings

- Google Fonts is linked from the home and research pages (3 links each), so both make third party requests.
- `cv/cv-preview.webp` is 266 KB (target under 150 KB). `og.png` is 143 KB.
- The home page is 22,591px tall on desktop and 34,662px on a phone; the target is under 11,000px on desktop.
- An auto-scrolling ticker sits under the hero (has a pause button).
- Lenis smooth scrolling runs on every device.
