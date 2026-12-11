"""Fail the build when the site says something it must never say.

Checks every served HTML page, research/data/projects.json, github/README.md and the CV text
(via pdftotext) for banned phrases, em and en dashes, phone numbers and residency wording,
and checks that every live/ project page states its setting (fictional client, simulated network, public dataset...)
so nothing reads as paid client work.

Usage: python3 scripts/check_site.py        (exit 0 = clean, 1 = problems listed)
"""
import html
import pathlib
import re
import subprocess
import sys

# Edit these lists freely. Each entry is a regular expression, matched case-insensitively.
BANNED = [
    r"\bintern\b", r"\binterns\b", r"\binternship",
    r"training programme",
    r"peer[ -]reviewed",
    r"result pending",
    r"live (store|shop)",
    r"secured 1,000\+ devices",
    r"found and fixed",
    r"firmware analysis",
    r"senior stakeholders?",
    r"presented to",
    r"led (the )?(nasscom|national|deepfake|policy|research)",
    r"set up two[ -]step staff login",
    r"removed excess access",
    r"(chose|chosen|selected|picked|winning|best) (model )?(was |is )?xgboost",
    r"xgboost (was|is) (chosen|selected|the (best|winning|chosen))",
    r"tutelr",
    r"part[ -]time retail",
    r"\bvisa\b", r"nationality", r"\bclearance\b", r"residency",
    r"5729347",
]
DASHES = "–—"
PHONE = r"(\+44|\b0)\s?7\d{3}\s?\d{3}\s?\d{3}\b|\+\d{1,3}[\s-]?\d{4,5}[\s-]?\d{5,6}\b"
# Each live/ page must say plainly what setting the work was done in. Add a line when a project is added.
SCENARIO = {
    "cisco-zone-firewall-segmentation": r"fictional client",
    "automotive-ot-risk-iec62443-cvss": r"Simulated audit",
    "active-directory-network-pentest": r"simulated five host network",
    "windows-disk-forensics-autopsy": r"Fictional training case",
    "splunk-ransomware-incident-response": r"BOTS v1 public dataset",
    "ml-intrusion-detection-cicids2017": r"public CIC-IDS2017 dataset",
    "adaptive-phishing-detection-research": r"no experiments run",
    "defi-fraud-detection-differential-privacy": r"public",
    "secure-clinical-data-crypto-python": r"Applied cryptography project",
    "shipgate": r"Lab test set with known answers",
    "qready": r"Hand-labelled open-source code",
    "authzcheck": r"Local lab of deliberately vulnerable apps",
    "mcpguard": r"Lab test with a scripted agent",
    "cloudpath": r"A lab with known answers",
}

ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP = {"node_modules", ".git", "projects", "vendor"}


def visible_text(raw):
    """Drop scripts, styles and tags; keep text and attribute values people can see (alt, title, aria-label, content)."""
    raw = re.sub(r"<(script|style)\b(?![^>]*application/ld\+json)[^>]*>.*?</\1>", " ", raw, flags=re.S | re.I)
    attrs = " ".join(re.findall(r'\b(?:alt|title|aria-label|content|placeholder)="([^"]*)"', raw))
    return html.unescape(re.sub(r"<[^>]+>", " ", raw) + " " + attrs)


def sources():
    for p in sorted(ROOT.rglob("*.html")):
        if not SKIP.intersection(p.relative_to(ROOT).parts) and p.parent.name != "scripts":
            yield p, visible_text(p.read_text(encoding="utf-8"))
    for rel in ("research/data/projects.json", "github/README.md"):
        p = ROOT / rel
        if p.exists():
            yield p, p.read_text(encoding="utf-8")
    for p in sorted((ROOT / "cv").glob("*.pdf")):
        try:
            yield p, subprocess.run(["pdftotext", "-layout", str(p), "-"], capture_output=True, text=True, check=True).stdout
        except (OSError, subprocess.CalledProcessError) as e:
            yield p, f"__pdftotext failed: {e}__"


def check():
    problems = []
    for path, text in sources():
        rel = path.relative_to(ROOT)
        if text.startswith("__pdftotext failed"):
            problems.append(f"{rel}: could not read the CV ({text.strip('_')})")
            continue
        flat = re.sub(r"\s+", " ", text)
        for pat in BANNED:
            for m in re.finditer(pat, flat, re.I):
                problems.append(f"{rel}: banned phrase '{m.group(0)}' in \"...{flat[max(0, m.start() - 40):m.end() + 40]}...\"")
        for m in re.finditer(f"[{DASHES}]", flat):
            problems.append(f"{rel}: dash U+{ord(m.group(0)):04X} in \"...{flat[max(0, m.start() - 30):m.end() + 30]}...\"")
        for m in re.finditer(PHONE, flat):
            problems.append(f"{rel}: phone number pattern '{m.group(0)}'")
        if rel.parts[0] == "live" and rel.name == "index.html" and len(rel.parts) == 3:
            mark = SCENARIO.get(rel.parts[1])
            if mark is None:
                problems.append(f"{rel}: new project page; add its setting to SCENARIO in scripts/check_site.py")
            elif not re.search(mark, flat, re.I):
                problems.append(f"{rel}: does not state its setting ('{mark}')")
    return problems


def _selftest():
    assert visible_text('<p>a<script>x—</script> b</p><img alt="c">').split() == ["a", "b", "c"]
    assert re.search(PHONE, "call +44 7500 811873") and not re.search(PHONE, "1,000+ devices in 2024")
    assert not re.search(BANNED[0], "internal international", re.I)


if __name__ == "__main__":
    _selftest()
    found = check()
    for line in found:
        print(line)
    print(f"{len(found)} problem(s)" if found else "check_site: clean")
    sys.exit(1 if found else 0)
