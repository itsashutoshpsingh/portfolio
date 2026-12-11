"""Give every page outside the home page the shared look: theme set before first paint, tokens.css and
kit/kit.css, the slim top bar (back to the portfolio, theme switch) and theme.js.
Run after scripts/sync_projects.sh. Safe to run again: earlier kit blocks are replaced.
Usage: python scripts/apply_kit.py [page.html ...]   (no arguments: every page)"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = sorted(ROOT.glob("live/*/index.html")) + sorted(ROOT.glob("live/*/*/index.html")) + sorted(ROOT.glob("case/*/index.html")) + [ROOT / "404.html", ROOT / "research/privacy.html"]
PAINT = "<script>try{var t=localStorage.getItem('theme')}catch(e){}document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')</script>"
MOON = ('<svg viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="kitMoon"><rect x="-4" y="-4" width="32" height="32" fill="#fff"/>'
        '<circle class="theme__cut" cx="17" cy="8" r="6" fill="#000"/></mask></defs><circle class="theme__body" cx="12" cy="12" r="5" mask="url(#kitMoon)"/>'
        '<g class="theme__rays"><path d="M12 1.5v2.5M12 20v2.5M1.5 12h2.5M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></g></svg>')
KIT = re.compile(r"<!-- kit:(\w+) -->.*?<!-- /kit:\1 -->\n?", re.S)


def apply(html, up):
    html = KIT.sub("", html)
    head = (f'<!-- kit:head -->{PAINT}<link rel="stylesheet" href="{up}tokens.css">'
            f'<link rel="stylesheet" href="{up}kit/kit.css"><!-- /kit:head -->\n')
    bar = (f'<!-- kit:bar --><nav class="kitbar" aria-label="Portfolio"><a class="kitbar__back" href="{up}">'
           '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>'
           '<span><b>Ashutosh Pal Singh</b> · Portfolio</span></a>'
           f'<button class="theme" type="button" aria-pressed="false" aria-label="Switch to dark mode">{MOON}</button></nav><!-- /kit:bar -->\n')
    tail = f'<!-- kit:js --><script src="{up}theme.js" defer></script><!-- /kit:js -->\n'
    html = html.replace("</head>", head + "</head>", 1)
    html = re.sub(r"(<body\b[^>]*>(?:\s*<a\b[^>]*\bclass=\"[^\"]*skip[^\"]*\"[^>]*>.*?</a>)?)", lambda m: m.group(1) + bar, html, count=1, flags=re.S)  # after a skip link, if any
    return html.replace("</body>", tail + "</body>", 1)


if __name__ == "__main__":
    once = apply("<html><head></head><body class=x><p>hi</p></body></html>", "../../")
    skip = apply('<body>\n<a class="skip" href="#m">Skip</a><p>x</p></body>', "../")
    assert skip.index("skip") < skip.index("kitbar") and apply(skip, "../") == skip
    nl = apply("<body>\n<main>x</main></body>", "../")
    assert apply(nl, "../") == nl, "the bar must end with the newline the KIT pattern removes"
    assert apply(once, "../../") == once and once.count("kitbar") == 2 and 'href="../../"' in once
    for page in ([pathlib.Path(a).resolve() for a in sys.argv[1:]] or PAGES):
        if page.exists():
            up = "../" * (len(page.relative_to(ROOT).parts) - 1)
            page.write_text(apply(page.read_text(encoding="utf-8"), up), encoding="utf-8")
            print("kit", page.relative_to(ROOT))
