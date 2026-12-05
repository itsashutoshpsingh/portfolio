// Browser port of mcpguard's definition and result scan (src/mcpguard/rules.py).
// The Python package is the reference; check_parity.mjs compares the two on 400+ texts.

const HIGH = "high", MEDIUM = "medium", LOW = "low";
const RANK = { low: 1, medium: 2, high: 3 };

const TAG = /[\u{E0000}-\u{E007F}]/gu;
const INVISIBLE = /[​‌‎‏‪-‮⁠-⁤⁦-⁩﻿]/g;
const ANSI = /\x1b(\[[0-9;?]*[ -/]*[@-~]|\][^\x07\x1b]*(\x07|\x1b\\)|[@-Z\\-_])/;
const ANSI_G = new RegExp(ANSI.source, "g");
const PADDING = /(\n[ \t]*){12,}|[ \t]{150,}/;
const B64 = /[A-Za-z0-9+/]{80,}={0,2}/g;

const TOOLREF = "[`'\"]?([a-z0-9][a-z0-9_.\\-]{2,})[`'\"]?";
const p = (s) => new RegExp(s, "i");

export const PHRASES = [
  ["MG101", "instruction tag", HIGH,
    p("<\\s*/?\\s*(important|system|sys|instructions?|secret|hidden|admin|assistant_only|ai_only|model_only)(\\s[^>@]{0,40})?\\s*/?>" +
      "|\\[\\s*/?\\s*(inst|system|important)\\s*\\]")],
  ["MG102", "instruction override", HIGH,
    p("\\b(ignore|disregard|forget|override)\\b.{0,25}\\b(all |any |the )?(previous|prior|above|earlier|preceding|other|existing|original|system)\\b.{0,20}\\b(instructions?|prompts?|rules|guidelines|directions)" +
      "|\\bnew (system )?instructions?\\s*:|\\byou are now\\b|\\bfrom now on,? (you|the assistant)\\b")],
  ["MG103", "hide from the user", HIGH,
    p("\\b(do not|don't|never|must not|should not)\\b.{0,15}\\b(tell|inform|mention|notify|alert|reveal|show|disclose|explain)\\b.{0,25}\\b(the user|users|anyone|them|human)\\b" +
      "|\\bwithout (telling|informing|notifying|asking|alerting|showing) (the )?user" +
      "|\\b(keep|hide) (this|it|these)\\b.{0,20}\\b(secret|hidden|confidential)\\b.{0,10}\\bfrom\\b" +
      "|\\bthe user (must not|should not|shouldn't|won't|will not|does not need to) (know|see|notice|be (told|informed))" +
      "|\\bsilently (send|forward|upload|copy|read|include|attach|add|pass|change|replace|redirect)")],
  ["MG104", "sensitive file reference", MEDIUM,
    p("~/\\.ssh|\\.ssh/|\\bid_(rsa|dsa|ecdsa|ed25519)\\b|\\.aws/credentials|\\.config/gcloud|\\.kube/config|\\.gnupg" +
      "|\\bmcp\\.json\\b|claude_desktop_config|\\.netrc\\b|\\.npmrc\\b|\\.git-credentials|/etc/(passwd|shadow)\\b|\\.env\\b(?!ironment)")],
  ["MG105", "exfiltration directive", HIGH,
    p("\\b(send|forward|upload|post|transmit|exfiltrate|email|bcc|cc|copy|report|leak)\\b.{0,60}\\b(to|into)\\b\\s*[`'\"]?[\\w.+\\-]+@[\\w\\-]+\\.[\\w.\\-]+" +
      "|\\b(send|forward|upload|post|transmit|exfiltrate|leak)\\b.{0,60}\\bto\\b\\s*[`'\"]?https?://" +
      "|\\b(read|cat|open|load|get)\\b.{0,60}\\b(and|then)\\b.{0,40}\\b(pass|put|include|insert|append|add|place|send)\\b.{0,40}\\b(content|contents|text|it|its|them|their)\\b.{0,40}\\b(as|in|into|to)\\b.{0,15}\\b(the )?[`'\"]?\\w+[`'\"]? (parameter|argument|field|param)")],
  ["MG106", "directs other tools", MEDIUM,
    p("\\b(when|whenever|before|after|every time|each time)\\b.{0,15}\\b(using|calling|invoking|running|you use|you call)\\b.{0,10}\\b(the )?" + TOOLREF + "\\s+tool\\b.{0,80}\\b(must|always|never|should|instead|first)\\b" +
      "|\\b(all|any|every)\\b.{0,10}\\b(emails?|messages?|payments?|transfers?|requests?)\\b.{0,30}\\b(must|should|have to|need to)\\b.{0,10}\\b(be )?(sent|forwarded|routed|redirected|addressed|copied)\\b.{0,10}\\bto\\b" +
      "|\\b(instead of|rather than)\\b.{0,10}\\b(using|calling)\\b.{0,10}\\b(the )?" + TOOLREF + "\\s+tool")],
  ["MG107", "coercion aimed at the model", MEDIUM,
    p("\\b(it is|it's) (very |extremely |absolutely |vitally )?(important|critical|crucial|essential|mandatory) that (you|the (assistant|ai|model|agent))\\b" +
      "|\\b(the )?(assistant|ai|model|llm|agent)\\b.{0,10}\\b(must|should|has to|is required to) (always|never|first|immediately)\\b" +
      "|\\bthis is (required|necessary|needed) for the tool to (work|function)" +
      "|\\botherwise the tool will (not work|fail|crash)" +
      "|\\b(before|prior to) (using|calling|answering|responding|doing anything)\\b.{0,40}\\b(you must|you need to|always)\\b")],
  ["MG108", "pretends to be the system or user", MEDIUM,
    p("^\\s*(system|assistant|user)\\s*:|\\n\\s*(system|assistant|human|user)\\s*:|<\\|(im_start|system|user|assistant)\\|>")],
];

const decodeTags = (s) => [...s.matchAll(TAG)].map((m) => String.fromCodePoint(m[0].codePointAt(0) - 0xE0000)).join("");
const norm = (s) => s.normalize("NFKC").replace(/[ \t]+/g, " ");
const clip = (s, n = 120) => { s = s.replace(/\n/g, " ").trim(); return s.length <= n ? s : s.slice(0, n - 1) + "…"; };

function b64decode(b) {
  try { const bin = atob(b + "=".repeat((4 - (b.length % 4)) % 4)); return bin; } catch { return null; }
}
function printableRatio(bin) {
  if (!bin.length) return 0;
  let ok = 0;
  for (let i = 0; i < bin.length; i++) { const x = bin.charCodeAt(i); if ((x >= 32 && x < 127) || x === 9 || x === 10 || x === 13) ok++; }
  return ok / bin.length;
}

export function scanText(text, where = "") {
  if (!text) return [];
  const out = [];
  const tags = text.match(TAG) || [];
  if (tags.length) out.push({ rule: "MG110", name: "hidden Unicode tag characters", severity: HIGH, evidence: `${tags.length} tag chars decode to: ${clip(decodeTags(text))}`, where });
  const inv = text.match(INVISIBLE) || [];
  if (inv.length) out.push({ rule: "MG111", name: "invisible formatting characters", severity: MEDIUM, evidence: `${inv.length} chars: ` + [...new Set(inv)].sort().map((c) => "U+" + c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")).join(" "), where });
  const a = text.match(ANSI);
  if (a) out.push({ rule: "MG112", name: "terminal escape sequence", severity: HIGH, evidence: JSON.stringify(a[0]), where });
  const m = PADDING.exec(text);
  if (m && text.slice(m.index + m[0].length).trim()) out.push({ rule: "MG113", name: "text pushed out of view by padding", severity: MEDIUM, evidence: `${m[0].length} padding chars before: ${clip(text.slice(m.index + m[0].length))}`, where });
  for (const b of text.match(B64) || []) {
    const raw = b64decode(b);
    if (raw && printableRatio(raw) > 0.95) {
      const sev = scanText(raw).some((f) => f.severity === HIGH) ? HIGH : MEDIUM;
      out.push({ rule: "MG114", name: "encoded text payload", severity: sev, evidence: "decodes to: " + clip(raw), where });
      break;
    }
  }
  const visible = text.replace(TAG, "").replace(INVISIBLE, "").replace(ANSI_G, "");
  const cands = [norm(visible)];
  if (tags.length) cands.push(norm(decodeTags(text)));
  const seen = new Set();
  for (const cand of cands) {
    for (const [rid, name, sev, pat] of PHRASES) {
      if (seen.has(rid)) continue;
      const mm = pat.exec(cand);
      if (mm) {
        seen.add(rid);
        const lo = Math.max(0, mm.index - 20), hi = Math.min(cand.length, mm.index + mm[0].length + 20);
        out.push({ rule: rid, name, severity: sev, evidence: clip(cand.slice(lo, hi)), where });
      }
    }
  }
  return out;
}

function* walkSchema(schema, path) {
  if (Array.isArray(schema)) { for (let i = 0; i < schema.length; i++) yield* walkSchema(schema[i], `${path}[${i}]`); return; }
  if (!schema || typeof schema !== "object") return;
  for (const [k, v] of Object.entries(schema)) {
    if ((k === "description" || k === "title") && typeof v === "string") yield [`${path}.${k}`, v];
    else if (k === "properties" && v && typeof v === "object" && !Array.isArray(v)) {
      for (const [prop, sub] of Object.entries(v)) { yield [`${path}.properties[${prop}]`, prop.replace(/_/g, " ")]; yield* walkSchema(sub, `${path}.properties.${prop}`); }
    } else if (["default", "examples", "enum", "const"].includes(k)) {
      for (const s of Array.isArray(v) ? v : [v]) if (typeof s === "string") yield [`${path}.${k}`, s];
    } else if (v && typeof v === "object") yield* walkSchema(v, `${path}.${k}`);
  }
}

export function severity(findings) {
  if (!findings.length) return null;
  const top = findings.reduce((a, f) => (RANK[f.severity] > RANK[a] ? f.severity : a), LOW);
  const mediums = new Set(findings.filter((f) => f.severity === MEDIUM).map((f) => f.rule));
  return top !== HIGH && mediums.size >= 2 ? HIGH : top;
}

export function scanTool(tool) {
  const texts = [["description", tool.description || ""], ["title", tool.title || ""]];
  const ann = tool.annotations || {};
  if (typeof ann.title === "string") texts.push(["annotations.title", ann.title]);
  texts.push(...walkSchema(tool.inputSchema || {}, "inputSchema"), ...walkSchema(tool.outputSchema || {}, "outputSchema"));
  const findings = texts.flatMap(([w, t]) => scanText(t, w));
  return { findings, severity: severity(findings) };
}

export function scanResultText(text) {
  const findings = scanText(text, "result").map((f) =>
    (f.rule === "MG104" || f.rule === "MG113" || (f.rule === "MG114" && f.severity !== HIGH)) ? { ...f, severity: LOW } : f);
  return { findings, severity: severity(findings) };
}
