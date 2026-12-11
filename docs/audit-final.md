# Final audit

Measured on the `portfolio-ten` branch against a local copy of the site, with the same scripts as `docs/audit-baseline.md`. Heights are desktop (1280 wide) and mobile (390 wide).

## Lighthouse, mobile

| Page | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Home, before | 91 | 100 | 100 | 100 |
| Home, after | 99 | 100 | 100 | 100 |
| Research, before | 100 | 100 | 100 | 100 |
| Research, after | 100 | 100 | 100 | 100 |
| Perfume Reverie case study (new) | 100 | 100 | 100 | 100 |

Home after: first contentful paint 1.7 s, largest contentful paint 1.7 s, total blocking time 40 ms, layout shift 0.

## Every page, before and after

| Page | Height before | Height after | axe before (rules / nodes) | axe after | html-validate recommended, before / after | Banned text before | Banned text after |
|---|---|---|---|---|---|---|---|
| / | 22591 / 34662 | 10727 / 18554 | 1 / 1 | 0 | 17 / 12 | none | none |
| /research/ | 16612 / 28364 | 16745 / 28729 | 0 / 0 | 0 | 4 / 3 | none | none |
| /case/perfume-reverie/ | new | 2036 / 2628 | new | 0 | new / 2 | new | none |
| /research/privacy.html | 900 / 844 | 900 / 844 | 0 / 0 | 0 | 1 / 1 | none | none |
| /404.html | 900 / 844 | 900 / 844 | 0 / 0 | 0 | 1 / 1 | none | none |
| /live/active-directory-network-pentest/ | 5858 / 15907 | 5858 / 15931 | 1 / 5 | 0 | 2 / 2 | none | none |
| /live/adaptive-phishing-detection-research/ | 5486 / 9463 | 5486 / 9463 | 0 / 0 | 0 | 3 / 3 | dash, "peer-reviewed" | none |
| /live/automotive-ot-risk-iec62443-cvss/ | 9976 / 17717 | 9976 / 17701 | 1 / 34 | 0 | 8 / 8 | dash | none |
| /live/cisco-zone-firewall-segmentation/ | 10968 / 20824 | 10968 / 20824 | 2 / 4 | 0 | 1 / 1 | dashes | none |
| /live/defi-fraud-detection-differential-privacy/ | 20763 / 40623 | 20763 / 40646 | 1 / 2 | 0 | 21 / 21 | dash | none |
| /live/ml-intrusion-detection-cicids2017/ | 4332 / 9210 | 4332 / 9233 | 0 / 0 | 0 | 2 / 2 | none | none |
| /live/secure-clinical-data-crypto-python/ | 6003 / 9815 | 6003 / 9815 | 0 / 0 | 0 | 6 / 6 | none | none |
| /live/splunk-ransomware-incident-response/ | 12867 / 28907 | 12867 / 28926 | 0 / 0 | 0 | 7 / 7 | none | none |
| /live/windows-disk-forensics-autopsy/ | 15455 / 31899 | 15458 / 31899 | 2 / 26 | 0 | 6 / 6 | dash | none |

On every page after the changes: 0 console errors, 0 failed requests, no horizontal overflow at 320 wide. axe also reports 0 violations in the dark theme for the home page, research page and case study. All pages pass the html-validate standard preset; the remaining recommended-preset items are style suggestions, not errors.

## Other checks

| Check | Result |
|---|---|
| Internal links (linkinator) | 69 checked, 0 broken |
| JavaScript turned off | Home shows the three research cards; research shows all seven projects, the proof list and the terminal text |
| Third party requests | None. Fonts and scripts are served from this site |
| Wording check (`scripts/check_site.py`) | Clean |
| Tests in each of the nine project repositories | All pass in CI on the `page-fixes` branch |

## What changed

1. Home page rewritten in plain words: a short "In short" line for each role, a Skills section written for non-specialists, and less than half the old scroll length.
2. Perfume Reverie case study added, built only from approved facts.
3. Research page rendered into the HTML at build time, so it works without JavaScript and loads faster.
4. Fonts self-hosted; the Google Fonts requests are gone.
5. Each project page fixed in its own repository (wording, link previews, accessibility), then copied into `live/`.
6. GitHub profile README rewritten, with a checklist in `docs/github-profile-checklist.md` for the steps that must be done by hand.

## Before the Monday sync

`cards.yml` copies each project's `main` branch into `live/` every Monday. The nine `page-fixes` pull requests in the project repositories must be merged first, or the sync brings back the old pages and the wording check fails.
