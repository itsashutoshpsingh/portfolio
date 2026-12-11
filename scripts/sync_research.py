"""Build data/projects.json from each project's results/summary.json.

Usage: python3 scripts/sync_research.py [path-to-folder-holding-the-project-repos]

Numbers are never typed into the site: they come from the summary files,
and charts are copied from the project repos into assets/img/<slug>/.
The cards, proof strip, limits and contact links are then written into
research/index.html, and three summary cards into the home page, between
<!-- build:NAME --> markers, so both pages read fully without JavaScript.
"""
import json
import re
from html import escape
import shutil
import struct
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "research"
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else SITE.parent.parent
GH = "https://github.com/itsashutoshpsingh"
# Labels start with a capital, except names that are lower case by definition
KEEP = re.compile(r"^(ext\d|exFAT|eth_|pySigma|publicnode|drpc|1rpc|npm|iOS|macOS)")


def cap(s):
    s = re.sub(r"^sigmahq\b", "SigmaHQ", str(s))
    return s if not s or KEEP.match(s) or not s[0].isalpha() else s[0].upper() + s[1:]


def typo(s):
    return re.sub(r"(?<=\w)'(?=\w)", "’", str(s))


def tidy(s):
    """House style for numbers: no dashes in ranges, no trailing .0 on percentages, thousands separators."""
    s = re.sub(r"(?<=\d)\s*[\u2013\u2014]\s*(?=\d)", " to ", str(s))
    s = re.sub(r"(?<![\d.])(\d+)\.0%", r"\1%", s)
    s = re.sub(r"(?<=\d) x (?=\d)", " × ", s)
    return re.sub(r"(?<![\d.,])(\d{4,})(?![\d.,%])", lambda m: f"{int(m.group(1)):,}" if not 1900 <= int(m.group(1)) <= 2100 else m.group(1), s)


MAX_W = 1600  # charts show at about 600-900px and zoom to full width; 2x of that is plenty


def shrink(src, dest):
    """Copy a chart, scaled down to MAX_W wide if the project exported it larger."""
    from PIL import Image  # Pillow: installed by the cards workflow
    with Image.open(src) as im:
        if im.width <= MAX_W:
            shutil.copyfile(src, dest)
            return
        small = im.convert("RGBA").resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
        # flat chart colours fit a 256-colour palette; keep the original if that is not smaller
        small.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(dest, "PNG", optimize=True)
    if dest.stat().st_size >= src.stat().st_size:
        shutil.copyfile(src, dest)


def chart_list(summary, repo_dir, slug, chart_meta):
    """chart_meta is the project's optional map in site-meta.json, file name -> {label, alt},
    used only where the summary gives a bare path."""
    out, seen = [], set()
    for c in summary.get("charts", []):
        c = {"path": c} if isinstance(c, str) else dict(c)
        src = repo_dir / c["path"]
        if not src.is_file():
            raise SystemExit(f"{slug}: chart missing: {src}")
        dest = SITE / "assets/img" / slug / src.name
        dest.parent.mkdir(parents=True, exist_ok=True)
        shrink(src, dest)
        seen.add(src.name)
        given = chart_meta.get(src.name, {})
        label = cap(c.get("label") or given.get("label") or src.stem.replace("_", " ").replace("-", " "))
        alt = typo(c.get("alt") or c.get("caption") or given.get("alt") or label)
        if src.suffix != ".png":
            raise SystemExit(f"{slug}: chart is not a PNG, cannot read its size: {src}")
        w, h = struct.unpack(">II", dest.read_bytes()[16:24])  # IHDR, so the page can reserve the space
        out.append({"src": f"assets/img/{slug}/{src.name}", "label": label, "alt": alt, "w": w, "h": h})
    stale = set(chart_meta) - seen
    if stale:
        raise SystemExit(f"{slug}: chart_meta names charts the summary does not list: {sorted(stale)}")
    return out


def ordered(items, order):
    """site-meta may choose which inline charts lead (by index in the summary); the rest follow in place."""
    if not order:
        return items
    return [items[i] for i in order] + [x for i, x in enumerate(items) if i not in order]


HOME_CARDS = ["rulefire", "fixproof", "logcanary"]


def e(s):
    return escape(str(s), quote=True)


def block(html, name, content, sep="\n"):
    """Replace what sits between <!-- build:name --> and <!-- /build:name -->."""
    a, b = f"<!-- build:{name} -->", f"<!-- /build:{name} -->"
    i, j = html.find(a), html.find(b)
    if i < 0 or j < i:
        raise SystemExit(f"marker pair {a} {b} missing")
    return html[: i + len(a)] + sep + content + sep + html[j:]


def project_html(p):
    name, c0 = e(p["title"]), p["charts"][0]
    tabs = ""
    if len(p["charts"]) > 1:
        tabs = f'<div class="figure__tabs" role="group" aria-label="{name} charts">' + "".join(
            f'<button class="caption-5" type="button" aria-pressed="{str(j == 0).lower()}" data-src="{e(c["src"])}" '
            f'data-alt="{e(c["alt"])}" data-w="{c["w"]}" data-h="{c["h"]}">{e(c["label"])}</button>'
            for j, c in enumerate(p["charts"])) + "</div>"
    metrics = "".join(f'<div class="metric"><span class="metric__value">{e(m["value"])}</span>'
                      f'<span class="caption-5 muted">{e(m["label"])}</span></div>' for m in p["metrics"])
    return f"""<article class="project rise" id="{e(p['slug'])}">
  <div class="project__info">
    <div class="tags">{"".join(f'<span class="tag caption-3">{e(t)}</span>' for t in p["tags"])}</div>
    <h3 class="heading-3 mono">{name}</h3>
    <p class="title-2 muted">{e(p["oneLine"])}</p>
    <p class="body-3 project__headline">{e(p["headline"])}</p>
    <p class="body-5 project__why"><strong>Why it matters.</strong> {e(p["why"])}</p>
    <div class="metrics">{metrics}</div>
    <div class="project__links">
      <a class="btn btn--primary button-sm" href="{e(p['repo'])}" aria-label="Repository: {name}"><i class="ph ph-github-logo" aria-hidden="true"></i>Repository</a>
      <a class="btn btn--ghost button-sm" href="{e(p['report'])}" aria-label="Full write up: {name}"><i class="ph ph-file-text" aria-hidden="true"></i>Full write up</a>
    </div>
  </div>
  <figure class="figure">
    <a class="figure__frame" href="{e(c0['src'])}" target="_blank" rel="noopener" title="Open the chart at full size"><img src="{e(c0['src'])}" alt="{e(c0['alt'])}" width="{c0['w']}" height="{c0['h']}" loading="lazy" decoding="async"></a>
    {tabs}
    <figcaption class="caption-5 muted">{e(c0["alt"])}</figcaption>
  </figure>
</article>"""


def render_pages(data):
    ps = data["projects"]
    page = SITE / "index.html"
    html = page.read_text()
    html = block(html, "proof", "".join(
        f'<div class="proof__item"><span class="proof__value">{e(p["proof"]["value"])}</span>'
        f'<span class="caption-5 muted">{e(p["proof"]["label"])}</span></div>' for p in ps if p["hero"]))
    html = block(html, "projects", "\n".join(project_html(p) for p in ps))
    html = block(html, "misses", "\n".join(
        f'<div class="miss rise"><h3 class="title-2"><i class="ph ph-warning" aria-hidden="true"></i> {e(p["title"])}</h3>'
        f'<ul class="body-6">{"".join(f"<li>{e(m)}</li>" for m in p["misses"])}</ul>'
        f'<a class="caption-3 mono" href="{e(p["repo"])}/blob/main/docs/what-went-wrong.md" aria-label="Read the full list: {e(p["title"])}">Read the full list</a></div>'
        for p in ps))
    html = block(html, "terminal", "\n\n".join(
        f'<span class="p">$ </span>{e(t["cmd"])}' + "".join(f'\n<span class="o">{e(o)}</span>' for o in t["out"])
        for t in data["terminal"]), sep="")
    prof = data.get("profile") or {}
    html = block(html, "contact", f'<p class="title-2 muted" id="bio">{e(prof["bio"])}</p>\n<div class="contact__links" id="contact-links">' + "".join(
        f'<a class="btn {"btn--primary" if i == 0 else "btn--ghost"} button-md" href="{e(l["url"])}"><i class="ph {e(l["icon"])}" aria-hidden="true"></i>{e(l["label"])}</a>'
        for i, l in enumerate(prof["links"])) + "</div>")
    ld = {"@context": "https://schema.org", "@graph": [{
        "@type": "SoftwareSourceCode", "name": p["slug"], "description": p["oneLine"], "abstract": p["headline"],
        "codeRepository": p["repo"], "url": f"https://itsashutoshpsingh.github.io/portfolio/research/#{p['slug']}",
        "keywords": p["tags"], "author": {"@type": "Person", "name": "Ashutosh Pal Singh"}} for p in ps]}
    html = block(html, "jsonld", '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False).replace("</", "<\\/") + "</script>")
    page.write_text(html)

    home = SITE.parent / "index.html"
    by = {p["slug"]: p for p in ps}
    cards = "\n".join(f"""<a class="rcard" href="research/#{e(s)}">
  <span class="rcard__name mono">{e(s)}</span>
  <span class="rcard__value">{e(by[s]["proof"]["value"])}</span>
  <span class="rcard__label">{e(by[s]["proof"]["label"])}</span>
  <span class="rcard__why">{e(by[s]["why"])}</span>
</a>""" for s in HOME_CARDS)
    home.write_text(block(home.read_text(), "research", cards))


def main():
    meta = json.loads((SITE / "data/site-meta.json").read_text())
    projects = []
    for m in meta["projects"]:
        repo_dir = SRC / m["slug"]
        summary = json.loads((repo_dir / "results/summary.json").read_text())
        metrics = [{"label": cap(x["label"]), "value": tidy(x["value"])} for x in summary["metrics"]]
        if m.get("metric_labels"):
            by = {x["label"].lower(): x for x in metrics}
            metrics = [by[l.lower()] for l in m["metric_labels"]]  # KeyError = stale label, fail loudly
        if not metrics:
            raise SystemExit(f"{m['slug']}: summary has no metrics")
        proof_idx = m.get("proof_metric", 0)
        projects.append({
            "slug": m["slug"],
            "title": m["slug"],
            "tags": m["tags"],
            "oneLine": m["oneLine"],
            "headline": tidy(m.get("headline") or summary["headline"]),  # site-meta may override with a clearer lead
            "hero": m.get("hero", True),
            "metrics": metrics[: m.get("max_metrics", 4)],
            "proof": {"value": metrics[proof_idx]["value"], "label": cap(m.get("proof_label") or metrics[proof_idx]["label"])},
            "charts": chart_list(summary, repo_dir, m["slug"], m.get("chart_meta", {})),
            "repo": f"{GH}/{m['slug']}",
            "report": f"{GH}/{m['slug']}#readme",
            "why": m["why"],
            "misses": m["misses"][:3],
            "viz": [dict(v, title=tidy(typo(cap(v["title"]))), bars=[dict(b, label=cap(b["label"])) for b in v["bars"]])
                    for v in ordered(summary.get("viz", []), m.get("viz_order"))],
        })
    terminal = [{"cmd": m["cmd"], "out": m.get("terminal_out") or [p["headline"]]} for m, p in zip(meta["projects"], projects)]
    data = {"profile": meta.get("profile"), "projects": projects, "terminal": terminal}
    (SITE / "data/projects.json").write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
    render_pages(data)
    print(f"wrote data/projects.json and the research and home pages with {len(projects)} projects")


if __name__ == "__main__":
    assert cap("ext4") == "ext4" and cap("seeded findings") == "Seeded findings" and cap("15%") == "15%"
    assert tidy("0.1–1.8%") == "0.1 to 1.8%" and tidy("100.0%") == "100%" and tidy("99.0%") == "99%" and tidy("1828 times in 2026") == "1,828 times in 2026"
    assert block("a<!-- build:x -->old<!-- /build:x -->b", "x", "new") == "a<!-- build:x -->\nnew\n<!-- /build:x -->b"
    assert e('<a href="x">') == "&lt;a href=&quot;x&quot;&gt;"
    assert typo("each scanner's verdict") == "each scanner’s verdict" and typo("'quoted'") == "'quoted'"
    main()
