"use strict";
// Case file explorer. No libraries: plain DOM and SVG built from data/case.json.

const $ = (s) => document.querySelector(s);
const SVGNS = "http://www.w3.org/2000/svg";

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "style") el.style.cssText = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
  return el;
}
function s(tag, attrs = {}, ...kids) {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  for (const kid of kids.flat()) if (kid != null) el.append(kid);
  return el;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const pad = (n) => String(n).padStart(2, "0");
// All case times are GMT, so read and print them in UTC regardless of the viewer's zone.
const hm = (d) => `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}` + (d.getUTCSeconds() ? `:${pad(d.getUTCSeconds())}` : "");
const FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dayLabel = (d) => `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${FULL[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
const dayKey = (d) => d.toISOString().slice(0, 10);

let C, byId = {}, lineById = {}, nameOf = {};
const state = { lines: new Set(), zoom: "all", artefact: null };

const ZOOMS = [
  { id: "all", label: "Whole case", from: "2023-02-09T12:00:00Z", to: "2023-03-23T12:00:00Z" },
  { id: "week", label: "10 to 17 Feb", from: "2023-02-10T00:00:00Z", to: "2023-02-18T00:00:00Z" },
  { id: "drops", label: "16 Feb morning", from: "2023-02-16T10:00:00Z", to: "2023-02-16T12:15:00Z" },
  { id: "search", label: "17 Feb afternoon", from: "2023-02-17T13:55:00Z", to: "2023-02-17T15:10:00Z" },
];

fetch("data/case.json")
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(init)
  .catch((e) => { $("#main").prepend(h("p", { class: "sheet", role: "alert" }, `Could not load the case data (${e.message}).`)); });

function init(data) {
  C = data;
  C.artefacts.forEach((a) => (byId[a.id] = a));
  C.lines.forEach((l) => (lineById[l.id] = l));
  [...C.people, ...C.nodes].forEach((p) => (nameOf[p.id] = p.name || p.label));
  C.events.forEach((e) => { e.t0 = new Date(e.start); e.t1 = e.end ? new Date(e.end) : null; });
  C.lines.forEach((l) => state.lines.add(l.id));
  overview(); chronologyControls(); renderChronology(); board(); graph(); method(); opinion(); glossary(); update(); openPoints();
  window.addEventListener("resize", debounce(renderStrip, 120));
}

function debounce(fn, ms) { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; }
const lineColour = (id) => `var(--l-${id})`;

/* A. Overview */
function overview() {
  const c = C.case, x = C.exhibit;
  const rows = [["Action", c.title], ["Court", c.court], ["Reference", h("span", { class: "mono" }, c.reference)], ["For", c.on_behalf_of],
    ["Instructed by", c.instructed_by], ["Field", c.field], ["Dated", c.dated], ["Subject (fictional)", c.subject], ["Interview", c.interview], ["Time zone", c.timezone]];
  $("#caption").append(...rows.flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, v)]));
  $("#questions").append(...C.questions.map((q) => h("li", {}, q)));
  const ex = [["Format", x.format], ["System", `${x.os}; ${x.timezone}`], ["Size", x.size], ["User account", x.user_account],
    ["Acquired", `${x.acquired} by ${x.acquired_by}`], ["MD5", h("span", { class: "hash" }, x.md5)], ["SHA1", h("span", { class: "hash" }, x.sha1)],
    ["SHA-256", x.sha256], ["Check", x.verification], ["Autopsy counts", `${Number(x.files).toLocaleString("en-GB")} files, ${Number(x.artifacts).toLocaleString("en-GB")} artifacts, ${x.tags} tags (Figure 1)`]];
  $("#exhibit-label").append(h("div", { class: "ref" }, `Exhibit ${x.reference}`),
    h("dl", {}, ex.flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, v)])));
  $("#tools").append(
    h("li", {}, `Examination tool: ${x.tool}. Image format: ${x.format}.`),
    h("li", {}, `Acquisition software recorded in Figure 1: ${x.acquiry_software}; case number ${x.case_number}, evidence number ${x.evidence_number}.`),
    h("li", {}, "Integrity: MD5 and SHA1 recomputed in Autopsy and compared with the acquisition record before examination."),
    h("li", {}, `Artefacts examined: ${C.artefacts.map((a) => a.title.split(" (")[0]).join(", ")}.`),
    h("li", {}, "Guidance followed: ACPO Good Practice Guide for Digital Evidence (2012), version 5."));
  const tb = $("#software tbody");
  C.software.forEach((r) => tb.append(h("tr", {}, h("td", {}, r.application), h("td", {}, r.installed), h("td", { class: "mono" }, r.figure_time), h("td", {}, r.significance))));
}

/* B. Chronology */
function chronologyControls() {
  const lf = $("#line-filters");
  C.lines.forEach((l) => {
    const inp = h("input", { type: "checkbox", checked: true, value: l.id, onchange: (e) => { e.target.checked ? state.lines.add(l.id) : state.lines.delete(l.id); renderChronology(); } });
    lf.append(h("label", { class: "chip", style: `--c:${lineColour(l.id)}` }, inp, h("span", { class: "sw", "aria-hidden": "true" }), l.label));
  });
  const z = $("#zoom");
  ZOOMS.forEach((zm) => z.append(h("button", { type: "button", class: "chip", "aria-pressed": String(zm.id === state.zoom), "data-z": zm.id,
    onclick: () => { state.zoom = zm.id; z.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.z === zm.id))); renderChronology(); } }, zm.label)));
}

function visibleEvents() {
  const zm = ZOOMS.find((z) => z.id === state.zoom);
  const from = new Date(zm.from), to = new Date(zm.to);
  return C.events.filter((e) => e.t0 < to && (e.t1 || e.t0) >= from
    && e.lines.some((l) => state.lines.has(l))
    && (!state.artefact || e.artefacts.includes(state.artefact)));
}

function renderChronology() {
  const evs = visibleEvents();
  const af = $("#artefact-filter");
  af.hidden = !state.artefact;
  af.replaceChildren();
  if (state.artefact) af.append(h("span", {}, "Showing only events linked to ", h("b", {}, `${state.artefact} ${byId[state.artefact].title}`), "."),
    h("button", { type: "button", class: "btn", onclick: () => { state.artefact = null; renderChronology(); } }, "Show all events"));
  $("#count").textContent = `Showing ${evs.length} of ${C.events.length} events.`;
  const ol = $("#events");
  ol.replaceChildren();
  let last = "";
  for (const e of evs) {
    const k = dayKey(e.t0);
    if (k !== last) { ol.append(h("li", { class: "day", "aria-hidden": "true" }, dayLabel(e.t0))); last = k; }
    const when = e.t1 ? `${hm(e.t0)}–${hm(e.t1)}` : hm(e.t0);
    ol.append(h("li", {}, h("button", { type: "button", class: "ev", style: `--c:${lineColour(e.lines[0])}`, onclick: () => openEvent(e),
      "aria-label": `${dayLabel(e.t0)}, ${when} GMT: ${e.title}` },
    h("time", { datetime: e.start }, when),
    h("span", {}, h("span", { class: "t" }, e.title),
      h("span", { class: "meta" }, e.lines.map((l) => h("span", { class: "tag", style: `--c:${lineColour(l)}` }, lineById[l].label)),
        e.artefacts.length ? h("span", { class: "ref" }, e.artefacts.join(" · ")) : null, h("span", {}, `Source: ${e.source}`))))));
  }
  if (!evs.length) ol.append(h("li", { class: "count" }, "No events match these filters."));
  renderStrip();
}

function renderStrip() {
  const box = $("#strip"), W = Math.max(280, box.clientWidth), H = 120, P = 16;
  const zm = ZOOMS.find((z) => z.id === state.zoom), t0 = +new Date(zm.from), t1 = +new Date(zm.to);
  const x = (t) => P + ((t - t0) / (t1 - t0)) * (W - 2 * P);
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" });
  const MIN = 6e4, HR = 36e5, DAY = 864e5;
  const steps = [MIN, 5 * MIN, 10 * MIN, 15 * MIN, 30 * MIN, HR, 3 * HR, 6 * HR, 12 * HR, DAY, 2 * DAY, 7 * DAY];
  const step = steps.find((st) => ((W - 2 * P) / ((t1 - t0) / st)) >= 64) || 7 * DAY;
  for (let t = Math.ceil(t0 / step) * step; t <= t1; t += step) {
    const d = new Date(t), X = x(t);
    const label = step >= DAY ? `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}` : hm(d);
    svg.append(s("g", { class: "tick" }, s("line", { x1: X, x2: X, y1: 8, y2: H - 30 }), s("text", { x: X, y: H - 10, "text-anchor": "middle" }, label)));
  }
  const placed = [], marks = [];
  for (const e of visibleEvents()) {
    const X = Math.max(P, x(+e.t0)), X2 = e.t1 ? Math.min(W - P, x(+e.t1)) : null;
    // Ranges sit on their own baseline; point events stack above it.
    marks.push({ e, X, X2, lane: X2 ? -1 : placed.filter((p) => Math.abs(p - X) < 9).length });
    if (!X2) placed.push(X);
  }
  const top = Math.max(1, ...marks.map((m) => m.lane)), gap = Math.min(11, (H - 66) / top);
  for (const { e, X, X2, lane } of marks) {
    const y = lane < 0 ? H - 36 : H - 52 - lane * gap, col = lineColour(e.lines[0]);
    const g = s("g", { class: "mark" }, s("title", {}, `${hm(e.t0)} ${e.title}`),
      X2 ? s("rect", { x: X, y: y - 3, width: Math.max(6, X2 - X), height: 6, rx: 2, fill: col }) : s("rect", { x: X - 3, y: y - 6, width: 6, height: 14, rx: 1.5, fill: col }));
    g.addEventListener("click", () => openEvent(e));
    svg.append(g);
  }
  box.replaceChildren(svg);
}

function artefactBlock(a) {
  const rows = [["Tool", a.tool], ["Access", a.access], ["Source or location", h("span", { class: "mono" }, a.source)], ["What it shows", a.shows], ["Report’s interpretation", a.interpretation], ["Report reference", a.location]];
  return h("section", { class: "d-art" }, h("div", { class: "card-label" }, h("span", {}, `Exhibit ${C.exhibit.reference}`), h("b", {}, a.id)),
    h("dl", {}, h("dt", {}, "Artefact"), h("dd", {}, h("b", {}, a.title)), rows.flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, v)])));
}

function openEvent(e) {
  const when = `${dayLabel(e.t0)}, ${e.t1 ? `${hm(e.t0)} to ${hm(e.t1)}` : hm(e.t0)} GMT`;
  const body = $("#d-body");
  body.replaceChildren(...[
    h("p", { class: "d-when" }, when),
    h("h2", { id: "d-title" }, e.title),
    h("p", { class: "meta" }, e.lines.map((l) => h("span", { class: "tag", style: `--c:${lineColour(l)};margin-right:.8rem` }, lineById[l].label))),
    h("p", {}, h("b", {}, "Source in report: "), e.source),
    e.note ? h("p", {}, h("b", {}, "Note: "), e.note) : null,
    e.quote ? h("blockquote", { class: "d-quote" }, `“${e.quote.text}”`, h("footer", {}, `${nameOf[e.quote.from]} to ${nameOf[e.quote.to]}, Appendix A4.7`)) : null,
    e.people.length ? h("p", {}, h("b", {}, "People: "), e.people.map((p) => nameOf[p]).join(", ")) : null,
    e.artefacts.length ? e.artefacts.map((id) => artefactBlock(byId[id])) : h("p", { class: "count" }, "No artefact is attached to this event in the report."),
  ].flat().filter(Boolean));
  const dlg = $("#detail");
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
$("#detail").addEventListener("click", (ev) => { if (ev.target === ev.currentTarget) ev.currentTarget.close(); });

/* C. Evidence board */
function board() {
  const b = $("#board");
  for (const a of C.artefacts) {
    const n = C.events.filter((e) => e.artefacts.includes(a.id)).length;
    b.append(h("article", { class: "card", "aria-labelledby": `card-${a.id}` },
      h("div", { class: "card-label" }, h("span", {}, "Item"), h("b", {}, a.id)),
      h("div", { class: "card-body" },
        h("h4", { id: `card-${a.id}` }, a.title),
        h("p", {}, a.shows),
        h("p", { class: "src" }, a.source),
        h("p", { class: "meta" }, a.lines.map((l) => h("span", { class: "tag", style: `--c:${lineColour(l)};margin-right:.7rem;font-size:.85rem` }, lineById[l].label)))),
      h("div", { class: "card-foot" },
        n ? h("button", { type: "button", class: "btn", onclick: () => { state.artefact = a.id; state.zoom = "all";
          document.querySelectorAll("#zoom button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.z === "all")));
          renderChronology(); $("#h-chron").focus(); } }, `Show ${n} event${n > 1 ? "s" : ""}`)
          : h("span", { class: "count" }, "No dated event"),
        a.people.map((p) => h("button", { type: "button", class: "pchip", onclick: () => selectNode(p, true) }, nameOf[p])))));
  }
  $("#email-summary").append(...C.emailSummary.flatMap((r) => [h("dt", {}, r.category), h("dd", {}, r.details)]));
  $("#bm").append(...C.bm.flatMap((r) => [h("dt", {}, r.indicator), h("dd", {}, r.evidence)]));
}

const POS = {
  "P-blogg": [250, 60], "D-image": [470, 60], "D-paulD": [700, 60],
  "D-drops": [770, 150], "D-gmail-paul": [90, 190], "P-paul": [280, 190], "P-stuart": [560, 190], "D-bank": [790, 270],
  "P-kevin": [670, 340], "D-gmail-denise": [90, 340], "P-denise": [280, 350], "P-reuben": [520, 410], "D-gmail-reuben": [770, 440],
  "D-wetransfer": [90, 480], "D-dropbox": [300, 490], "P-brahm": [520, 530], "D-gmail-brahm": [770, 530],
};
let selected = null;

function graph() {
  const g = $("#graph");
  const all = [...C.people.map((p) => ({ id: p.id, label: p.name, kind: p.kind, desc: `${p.role} (${p.identifier})` })),
    ...C.nodes.map((n) => ({ id: n.id, label: n.label, kind: n.kind, desc: n.note }))];
  for (const e of C.edges) {
    const [x1, y1] = POS[e.from], [x2, y2] = POS[e.to];
    g.append(s("line", { class: "edge", x1, y1, x2, y2, "data-a": e.from, "data-b": e.to }));
  }
  const fill = { suspect: "#8E2B57", additional: "#0B7A4B", officer: "#4E5B86", device: "#0F1B4D", account: "#1E56D6", service: "#2E3D70" };
  for (const n of all) {
    const [x, y] = POS[n.id];
    const person = n.kind in { suspect: 1, additional: 1, officer: 1 };
    const shape = person ? s("circle", { class: "shape", cx: x, cy: y, r: 11, fill: fill[n.kind] })
      : s("rect", { class: "shape", x: x - 10, y: y - 10, width: 20, height: 20, rx: 3, fill: fill[n.kind] });
    const ring = person ? s("circle", { class: "ring", cx: x, cy: y, r: 17, fill: "none" }) : s("rect", { class: "ring", x: x - 16, y: y - 16, width: 32, height: 32, rx: 5, fill: "none" });
    const node = s("g", { class: "node", tabindex: "0", role: "button", "data-id": n.id, "aria-label": `${n.label}: ${n.desc}` },
      ring, shape, s("text", { x, y: y + 31, "text-anchor": "middle" }, n.label));
    node.addEventListener("click", () => selectNode(n.id));
    node.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); selectNode(n.id); } });
    g.append(node);
  }
  const key = [["#8E2B57", "The Suspect", "50%"], ["#0B7A4B", "Further suspect", "50%"], ["#4E5B86", "Officer", "50%"],
    ["#0F1B4D", "Exhibit", "3px"], ["#1E56D6", "Account", "3px"], ["#2E3D70", "Service", "3px"]];
  const leg = h("div", { class: "legend" }, key.map(([c, t, r]) => h("span", { class: "lg" }, h("span", { class: "lgs", "aria-hidden": "true", style: `background:${c};border-radius:${r}` }), t)));
  g.after(leg);
  selectNode("P-paul");
}

function selectNode(id, scroll) {
  selected = id;
  const g = $("#graph");
  g.classList.add("has-sel");
  const on = new Set([id]);
  g.querySelectorAll(".edge").forEach((l) => {
    const hit = l.dataset.a === id || l.dataset.b === id;
    l.classList.toggle("on", hit);
    if (hit) { on.add(l.dataset.a); on.add(l.dataset.b); }
  });
  g.querySelectorAll(".node").forEach((n) => { n.classList.toggle("on", on.has(n.dataset.id)); n.classList.toggle("sel", n.dataset.id === id); n.setAttribute("aria-pressed", String(n.dataset.id === id)); });
  const p = C.people.find((x) => x.id === id), d = C.nodes.find((x) => x.id === id);
  const links = C.edges.filter((e) => e.from === id || e.to === id);
  $("#links").replaceChildren(
    h("h4", {}, nameOf[id]),
    h("p", { class: "count", style: "margin:0" }, p ? `${p.role} Identifier: ${p.identifier}. (${p.location})` : `${d.note}. (${d.location})`),
    h("ul", {}, links.map((e) => h("li", {}, h("b", {}, nameOf[e.from === id ? e.to : e.from]), `: ${e.label} `, h("span", { class: "ref" }, `[${e.location}]`)))));
  if (scroll) $("#h-rel").scrollIntoView({ block: "start" });
}

/* D. Method */
function method() {
  $("#flow").append(...C.method.map((m) => h("li", { class: m.stated === "no" ? "missing" : "" },
    h("h4", {}, m.title, m.stated === "no" ? h("span", { class: "badge" }, "Not stated") : null),
    h("p", {}, m.detail), m.location ? h("p", { class: "where" }, `Report: ${m.location}`) : null)));
  $("#acpo").append(...C.acpo.map((a) => h("li", {}, a)));
  const tb = $("#paths tbody");
  C.artefacts.forEach((a) => tb.append(h("tr", {}, h("td", { class: "ref" }, a.id), h("td", {}, a.title), h("td", {}, a.access), h("td", { class: "mono" }, a.source))));
}

/* E. Opinion, verbatim */
function opinion() {
  $("#opinions").append(...C.opinion.map((o) => h("article", { class: "op" },
    h("h3", {}, `Question ${o.q}: ${o.question}`),
    h("blockquote", {}, h("p", {}, o.answer), o.points.length ? h("ul", {}, o.points.map((p) => h("li", {}, p))) : null, o.closing ? h("p", {}, o.closing) : null))));
}

/* F. Glossary */
function glossary() {
  const dl = $("#gl"), q = $("#gl-q");
  const mk = (text, term) => {
    if (!term) return text;
    const i = text.toLowerCase().indexOf(term);
    return i < 0 ? text : [text.slice(0, i), h("mark", {}, text.slice(i, i + term.length)), text.slice(i + term.length)];
  };
  const draw = () => {
    const term = q.value.trim().toLowerCase();
    const hits = C.glossary.filter((g) => !term || (g.term + " " + g.definition).toLowerCase().includes(term));
    dl.replaceChildren(...hits.map((g) => h("div", {}, h("dt", {}, mk(g.term, term)), h("dd", {}, mk(g.definition, term)))));
    $("#gl-count").textContent = term ? `${hits.length} of ${C.glossary.length} terms match “${q.value.trim()}”.` : `${C.glossary.length} terms from Appendix A3.`;
  };
  q.addEventListener("input", draw);
  draw();
}

/* G. 2026 update */
function update() {
  const u = C.update2026;
  $("#up-note").textContent = `Not part of the 2025 report. ${u.note.replace("Not part of the original report. ", "")} Checked on ${u.checked}.`;
  $("#up").append(...u.items.map((it) => h("article", { class: "up" },
    h("h3", {}, it.title),
    h("div", { class: "up-cols" },
      h("div", {}, h("h4", {}, "What changed"), h("ul", {}, it.changed.map((c) => h("li", {}, c)))),
      h("div", { class: "would" }, h("h4", {}, "What this report would do differently"), h("ul", {}, it.differently.map((c) => h("li", {}, c))))),
    h("div", { class: "srcs" }, h("b", {}, "Sources: "), h("ul", {}, it.sources.map((x) => h("li", {}, h("a", { href: x.url, rel: "noopener" }, x.label), ` (accessed ${x.accessed})`)))))));
  $("#up-not").append(...u.not_verified.map((t) => h("li", {}, t, " Left out because I could not verify a source in time.")));
}

/* H. Open points */
function openPoints() {
  $("#open-list").append(...C.uncertain.map((p) => h("li", {}, p.point, " ", h("span", { class: "where" }, `(${p.location})`))));
}
