# Ashutosh Pal Singh · Portfolio

Personal site for Ashutosh Pal Singh, security analyst (vulnerability management and threat detection; MSc Cyber Security Engineering, University of Warwick).

Live at **https://itsashutoshpsingh.github.io/portfolio/**

## Files

- `index.html`, `tokens.css`, `styles.css`, `fx.css`, `app.js`, `fx.js`, `journey.js`, `smooth.js`: the site. No build step. The only libraries are Lenis for smooth scrolling (`vendor/`, MIT); the background network, the doors and the scroll cube are plain canvas, CSS and JavaScript.
- `research/`: the research page, built from `research/data/projects.json`, which `scripts/sync_research.py` writes from each project's `results/summary.json`.
- `logos/`: company and university logos, used only to identify where the work was done.
- `404.html`: not-found page.
- `favicon.svg`, `og.png`: tab icon and link preview.
- `github/`: animated SVG cards and the README for the GitHub profile page.

## Checks

`python3 scripts/check_site.py` fails (exit 1) if any served page, `research/data/projects.json`, `github/README.md` or the CV text contains a banned phrase, an em or en dash, a phone number, residency wording, or a `live/` project page that does not state its setting (fictional client, simulated network, public dataset). The phrase list sits at the top of the script; edit it there. It needs `pdftotext` (poppler-utils) to read the CV.

It runs on every pull request (`.github/workflows/check.yml`) and in the weekly sync (`.github/workflows/cards.yml`) before anything is committed, so a project repo that reintroduces a banned word stops the sync instead of reaching the site.

## Design notes

A light page: pale blue-white base, royal navy text, electric blue for actions, green for good results, burgundy for tags (`tokens.css`). Calibri/Carlito for the interface, Georgia/Gelasio for reading. Behind the page, a 2D canvas network that reacts to scrolling; a 3D CSS cube in the corner shows progress and returns to the top. Motion is transform and opacity; reduced motion gets still frames and instant cuts. Everything on the home page is readable without JavaScript; the research results are drawn from `research/data/projects.json` and need it.

