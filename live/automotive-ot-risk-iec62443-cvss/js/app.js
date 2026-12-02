(function () {
  "use strict";
  const C = window.CVSS;
  const D = window.RISK;
  const $ = (s, r = document) => r.querySelector(s);

  function h(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) n.append(k.nodeType ? k : String(k));
    return n;
  }
  const put = (node, ...kids) => node.replaceChildren(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false));
  const brk = (v) => v.replace(/\//g, "/\u200B"); // allow line breaks after slashes in vectors
  const fmt = (n) => (n === null || n === undefined ? "–" : Number(n).toFixed(1));
  const badge = (level) => h("span", { class: "badge b-" + level, text: level });
  const primary = (row) => row.cves.find((c) => c.primary) || row.cves[0];
  const zoneName = (id) => (D.zones.find((z) => z.id === id) || {}).name || id;

  // Precompute scores once; the register shows published values, the calculator shows edits.
  for (const r of D.rows) for (const c of r.cves) {
    c.s31 = C.score31(c.vector).base;
    c.s40 = C.score40(c.v40).base;
  }

  const state = { q: "", level: "", zone: "", cell: null, sort: { key: "id", dir: 1 }, selected: null, cveIdx: 0 };

  // ---------- Register ----------
  const zoneSel = $("#f-zone");
  for (const z of D.zones) if (D.rows.some((r) => r.zone === z.id)) zoneSel.append(h("option", { value: z.id, text: z.name }));

  function filtered() {
    const q = state.q.trim().toLowerCase();
    return D.rows.filter((r) => {
      if (state.level && r.level !== state.level) return false;
      if (state.zone && r.zone !== state.zone) return false;
      if (state.cell && (r.L !== state.cell.L || r.I !== state.cell.I)) return false;
      if (q) {
        const hay = [r.asset, r.role, r.threat, r.vulnerability, r.mitigation, ...r.cves.map((c) => c.id)].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  const sortVal = {
    id: (r) => r.id, asset: (r) => r.asset.toLowerCase(), cve: (r) => primary(r).id,
    v31: (r) => primary(r).s31, v40: (r) => primary(r).s40, R: (r) => r.R,
    level: (r) => ["Low", "Medium", "High", "Critical"].indexOf(r.level) * 100 + r.R,
  };

  function renderRegister() {
    const rows = filtered().sort((a, b) => {
      const f = sortVal[state.sort.key];
      const x = f(a), y = f(b);
      return (x < y ? -1 : x > y ? 1 : a.id - b.id) * state.sort.dir;
    });
    const tb = $("#reg tbody");
    put(tb, ...rows.map((r) => {
      const p = primary(r);
      const reportTxt = p.reportScoreText || fmt(p.reportScore);
      const match = p.reportScore === p.s31;
      const tr = h("tr", { "data-id": r.id, "aria-selected": String(state.selected === r.id) },
        h("td", { class: "num" }, r.id),
        h("td", {}, h("button", { class: "asset-btn", type: "button", "aria-label": `Open calculator for ${r.asset}` }, r.asset), h("span", { class: "asset-role" }, r.role)),
        h("td", {}, r.threat),
        h("td", {}, r.cves.map((c) => h("div", {}, h("span", { class: "cve-id" }, c.id), h("span", { class: "vec" }, brk(c.vector.replace("CVSS:3.1/", "")))))),
        h("td", { class: "num" }, h("span", { class: "score" }, fmt(p.s31)),
          match ? null : h("span", { class: "flag", title: `Report states ${reportTxt}` }, "report " + reportTxt),
          r.cves.length > 1 ? h("span", { class: "asset-role" }, `+${r.cves.length - 1} more`) : null),
        h("td", { class: "num" }, h("span", { class: "score" }, fmt(p.s40)), h("span", { class: "asset-role" }, p.v40Source === "published" ? "CNA" : "derived")),
        h("td", { class: "num" }, `${r.L} × ${r.I} = `, h("b", {}, r.R)),
        h("td", {}, badge(r.level)),
        h("td", {}, r.mitigation, h("span", { class: "residual" }, "Residual: " + r.residual)),
      );
      tr.addEventListener("click", () => select(r.id, true));
      return tr;
    }));
    const bits = [];
    if (state.cell) bits.push(`heatmap cell L${state.cell.L} × I${state.cell.I}`);
    if (state.level) bits.push(state.level);
    if (state.zone) bits.push(zoneName(state.zone));
    if (state.q) bits.push(`"${state.q}"`);
    $("#f-status").textContent = `Showing ${rows.length} of ${D.rows.length} technologies` + (bits.length ? " · filtered by " + bits.join(", ") : "");
    document.querySelectorAll("#reg th[data-key]").forEach((th) => {
      if (th.dataset.key === state.sort.key) th.setAttribute("aria-sort", state.sort.dir > 0 ? "ascending" : "descending");
      else th.removeAttribute("aria-sort");
    });
  }

  document.querySelectorAll("#reg th[data-key] button").forEach((b) => b.addEventListener("click", () => {
    const key = b.parentElement.dataset.key;
    state.sort = { key, dir: state.sort.key === key ? -state.sort.dir : key === "id" || key === "asset" || key === "cve" ? 1 : -1 };
    renderRegister();
  }));
  $("#f-q").addEventListener("input", (e) => { state.q = e.target.value; renderRegister(); });
  $("#f-level").addEventListener("change", (e) => { state.level = e.target.value; renderRegister(); });
  zoneSel.addEventListener("change", (e) => { state.zone = e.target.value; renderRegister(); });
  $("#f-clear").addEventListener("click", () => {
    Object.assign(state, { q: "", level: "", zone: "", cell: null });
    $("#f-q").value = ""; $("#f-level").value = ""; zoneSel.value = "";
    renderHeat(); renderRegister();
  });

  // ---------- Calculator ----------
  const V31_LABELS = { AV: "Attack vector", AC: "Attack complexity", PR: "Privileges required", UI: "User interaction", S: "Scope", C: "Confidentiality", I: "Integrity", A: "Availability" };
  const V40_LABELS = { AV: "Attack vector", AC: "Attack complexity", AT: "Attack requirements", PR: "Privileges required", UI: "User interaction", VC: "Vuln. confidentiality", VI: "Vuln. integrity", VA: "Vuln. availability", SC: "Subseq. confidentiality", SI: "Subseq. integrity", SA: "Subseq. availability", E: "Exploit maturity (threat)" };
  const V40_VALUES = { AV: "NALP", AC: "LH", AT: "NP", PR: "NLH", UI: "NPA", VC: "HLN", VI: "HLN", VA: "HLN", SC: "HLN", SI: "HLN", SA: "HLN", E: "XAPU" };
  let calc = null; // { row, cve, m31, m40 }

  function select(id, scroll) {
    state.selected = id;
    state.cveIdx = 0;
    const row = D.rows.find((r) => r.id === id);
    const idx = row.cves.findIndex((c) => c.primary);
    state.cveIdx = idx < 0 ? 0 : idx;
    loadCve();
    renderRegister();
    const box = $("#calc").getBoundingClientRect();
    if (scroll && (box.top < 0 || box.top > window.innerHeight - 120)) $("#calc").scrollIntoView({ block: "start" });
  }

  function loadCve() {
    const row = D.rows.find((r) => r.id === state.selected);
    const cve = row.cves[state.cveIdx];
    const m40 = C.parse40(cve.v40);
    const v4 = {};
    for (const k of Object.keys(V40_VALUES)) v4[k] = m40[k];
    v4.E = cve.E;
    calc = { row, cve, m31: C.parse31(cve.vector), m40: v4 };
    renderCalc();
  }

  function seg(name, label, values, current, assumed, onChange) {
    return h("fieldset", { class: "metric" },
      h("legend", {}, label, assumed ? h("span", { class: "as", title: assumed }, "assumed") : null),
      h("div", { class: "seg" }, values.split("").map((v) =>
        h("label", {},
          h("input", { type: "radio", name, value: v, checked: v === current, class: assumed ? "assumed" : null, onchange: () => onChange(v), "aria-label": `${label}: ${v}` }),
          h("span", { "aria-hidden": "true" }, v)))));
  }

  function renderCalc() {
    const { row, cve } = calc;
    const box = $("#calc");
    const tabs = row.cves.length > 1 ? h("div", { class: "cve-tabs", role: "group", "aria-label": "Vulnerabilities for this asset" },
      row.cves.map((c, i) => h("button", { type: "button", "aria-pressed": String(i === state.cveIdx), onclick: () => { state.cveIdx = i; loadCve(); } }, c.id))) : null;

    const v31Box = h("section", { class: "ver", "aria-label": "CVSS v3.1" });
    const v40Box = h("section", { class: "ver", "aria-label": "CVSS v4.0" });
    put(box, 
      h("h3", { id: "calc-title" }, `#${row.id} ${row.asset}`),
      h("p", { class: "calc-asset" }, row.role, " · ", badge(row.level)),
      tabs,
      cve.flag ? h("p", { class: "flagnote" }, cve.flag) : null,
      h("div", { class: "calc-body" }, v31Box, v40Box),
    );
    drawV31(v31Box);
    drawV40(v40Box);
  }

  function drawV31(box) {
    const { cve, m31 } = calc;
    const r = C.score31(m31);
    const vec = C.vector31(m31);
    const edited = vec !== cve.vector;
    const rep = cve.reportScore;
    let cmp;
    if (edited) cmp = h("p", { class: "cmp" }, "Edited. The published vector scores ", h("b", {}, fmt(cve.s31)), ". ", h("button", { type: "button", class: "btn-quiet", onclick: () => { calc.m31 = C.parse31(cve.vector); drawV31(box); } }, "Reset"));
    else if (rep === null) cmp = h("p", { class: "cmp" }, "The report states no score for this CVE.");
    else if (rep === r.base) cmp = h("p", { class: "cmp good" }, `Report states ${fmt(rep)}: reproduced exactly.`);
    else cmp = h("p", { class: "cmp bad" }, `Report states ${cve.reportScoreText || fmt(rep)}; the official formula on the published vector gives ${fmt(r.base)}. Both shown, nothing changed.`);
    put(box, 
      h("div", { class: "ver-head" }, h("h4", {}, "CVSS v3.1 base"), h("p", { class: "src" }, cve.vectorSource)),
      h("div", { class: "readout", "aria-live": "polite" },
        h("span", { class: "big" }, fmt(r.base)), badge(r.severity),
        h("span", { class: "readout-meta" }, `Impact ${fmt(r.impact)} · Exploitability ${fmt(r.exploitability)}`)),
      cmp,
      h("div", { class: "vecline" }, brk(vec)),
      h("div", { class: "metric-grid" }, C.V31_ORDER.map((k) => seg("m31-" + k, V31_LABELS[k], C.V31_VALUES[k], m31[k], null, (v) => { calc.m31[k] = v; drawV31(box); }))),
    );
  }

  function drawV40(box) {
    const { cve, m40 } = calc;
    const vec = "CVSS:4.0/" + C.V40_BASE.map((k) => k + ":" + m40[k]).join("/") + (m40.E !== "X" ? "/E:" + m40.E : "");
    const r = C.score40(vec);
    const baseVec = "CVSS:4.0/" + C.V40_BASE.map((k) => k + ":" + m40[k]).join("/");
    const edited = baseVec !== cve.v40 || m40.E !== cve.E;
    const assumed = cve.v40Assumed || {};
    const notes = [...new Set(Object.values(assumed))];
    put(box, 
      h("div", { class: "ver-head" }, h("h4", {}, "CVSS v4.0"), h("p", { class: "src" }, cve.v40Source === "published" ? "Published by the CNA" : "Derived from the v3.1 vector")),
      h("div", { class: "readout", "aria-live": "polite" },
        h("span", { class: "big" }, fmt(r.base)), badge(r.severity),
        h("span", { class: "readout-meta" }, "CVSS-B (base)", m40.E !== "X" ? h("br") : null, m40.E !== "X" ? `${r.nomenclature} with E:${m40.E}: ${fmt(r.score)} (${r.scoreSeverity})` : null)),
      edited ? h("p", { class: "cmp" }, "Edited. ", h("button", { type: "button", class: "btn-quiet", onclick: () => { loadCve(); } }, "Reset")) : null,
      h("div", { class: "vecline" }, brk(vec)),
      h("div", { class: "metric-grid" }, Object.keys(V40_VALUES).map((k) =>
        seg("m40-" + k, V40_LABELS[k], V40_VALUES[k], m40[k], k === "E" ? cve.eNote : assumed[k], (v) => { calc.m40[k] = v; drawV40(box); }))),
      h("details", { open: true },
        h("summary", {}, "Assumptions in this v4.0 vector"),
        h("ul", { class: "assume-list" },
          cve.v40SourceNote ? h("li", {}, cve.v40SourceNote) : null,
          notes.map((n) => h("li", {}, n)),
          h("li", {}, cve.eNote),
          h("li", {}, "Supplemental metrics (Safety, Automatable, Recovery, Value Density, Response Effort, Urgency) are left unset; they never change the score. Safety would be relevant to the robot rows, but no source sets it."))),
    );
  }

  // ---------- Heatmap ----------
  const bandOf = (R) => D.bands.find((b) => R >= b.min && R <= b.max).level;
  function renderHeat() {
    const g = $("#heat");
    const kids = [];
    for (let L = 5; L >= 1; L--) {
      kids.push(h("div", { class: "ax" }, L));
      for (let I = 1; I <= 5; I++) {
        const R = L * I, band = bandOf(R);
        const here = D.rows.filter((r) => r.L === L && r.I === I);
        const pressed = state.cell && state.cell.L === L && state.cell.I === I;
        const label = `Likelihood ${L}, impact ${I}, R ${R}, ${band}` + (here.length ? `: ${here.map((r) => "#" + r.id + " " + r.asset).join(", ")}` : ": no technologies");
        kids.push(h("button", {
          type: "button", class: `cell b-${band}` + (here.length ? "" : " empty"), "aria-pressed": String(!!pressed), "aria-label": label, title: label,
          disabled: here.length ? null : true,
          onclick: () => { state.cell = pressed ? null : { L, I }; renderHeat(); renderRegister(); if (!pressed) $("#register").scrollIntoView({ block: "start" }); },
        }, h("span", { class: "r" }, h("span", {}, band[0]), h("span", {}, "R " + R)), h("span", { class: "ids" }, here.map((r) => h("b", {}, "#" + r.id)))));
      }
    }
    kids.push(h("div", {}));
    for (let I = 1; I <= 5; I++) kids.push(h("div", { class: "ax" }, I));
    put(g, ...kids);
  }

  // ---------- Zones ----------
  const layout = [
    { label: "Level 4 · Enterprise", zones: ["enterprise"], conduits: ["C1"] },
    { label: "Level 3.5 · Demilitarised zones", zones: ["dmz", "telematics", "external"], conduits: ["C2", "C5"] },
    { label: "Level 3 · Operations and engineering", zones: ["engineering"], conduits: ["C3", "C4"] },
    { label: "Levels 1–2 · Cells and areas", zones: ["cell", "qc", "surveillance", "charging"], conduits: ["C6"] },
    { label: "Product · Vehicle", zones: ["vehicle"], conduits: [] },
  ];
  let activeZone = null;
  function renderZones() {
    const map = $("#zone-map");
    const kids = [];
    layout.forEach((lv, i) => {
      kids.push(h("div", { class: "lvl" }, h("div", { class: "lvl-label" }, lv.label),
        h("div", { class: "lvl-zones" }, lv.zones.map((zid) => {
          if (zid === "external") return h("div", { class: "zone ext" }, h("span", { class: "zid" }, "EXT"), h("span", { class: "zname" }, "Cellular network and customer fleet"), h("span", { class: "zsl" }, "Outside the plant; reached only through conduit C5"));
          const z = D.zones.find((x) => x.id === zid);
          const rs = D.rows.filter((r) => r.zone === zid);
          const n = D.zones.indexOf(z) + 1;
          return h("button", { type: "button", class: "zone", "aria-pressed": String(activeZone === zid), onclick: () => { activeZone = zid; renderZones(); renderZoneDetail(); },
            "aria-label": `Zone ${z.name}, ${z.sl}, ${rs.length} assessed assets` },
          h("span", { class: "zid" }, "Z-" + String(n).padStart(2, "0")),
          h("span", { class: "zname" }, z.name),
          h("span", { class: "zsl" }, z.sl),
          h("span", { class: "zassets" }, rs.length ? rs.map((r) => h("span", { class: r.level === "Critical" ? "c" : null }, `#${r.id} ${r.level[0]}`)) : h("span", {}, "No assessed asset")));
        }))));
      if (lv.conduits.length) kids.push(h("div", { class: "conduits" }, lv.conduits.map((cid) => {
        const c = D.conduits.find((x) => x.id === cid);
        return h("div", { class: "conduit" + (c.none ? " none" : "") }, h("b", {}, c.id), c.text);
      })));
    });
    put(map, ...kids);
  }
  function renderZoneDetail() {
    const z = D.zones.find((x) => x.id === activeZone);
    const rs = D.rows.filter((r) => r.zone === z.id);
    const cs = D.conduits.filter((c) => c.from === z.id || c.to === z.id);
    put($("#zone-detail"), 
      h("h3", {}, z.name), h("p", { class: "zsl" }, `${z.level} · ${z.sl}`),
      h("p", { class: "basis" }, z.basis),
      rs.length ? h("ul", {}, rs.map((r) => h("li", {},
        h("button", { type: "button", onclick: () => select(r.id, true) }, `#${r.id} ${r.asset}`), " ", badge(r.level),
        h("div", { class: "asset-role" }, `${r.cves.map((c) => c.id).join(", ")} · R ${r.R} · residual ${r.residual}`)))) : h("p", { class: "calc-empty" }, "No assessed asset sits in this zone; it exists to broker traffic between zones."),
      cs.length ? h("p", { class: "basis" }, h("b", {}, "Conduits: "), cs.map((c) => `${c.id} ${c.text}`).join(" ")) : null,
    );
  }

  // ---------- Frameworks ----------
  function renderFrameworks() {
    const pips = (v) => { const n = { Low: 1, Moderate: 2, High: 3 }[v]; return h("span", { class: "pips", "aria-hidden": "true" }, [1, 2, 3].map((i) => h("i", { class: i <= n ? "on" : null }))); };
    put($("#fw"), 
      h("caption", { class: "sr", style: "position:absolute;left:-9999px" }, "Comparative evaluation of risk management frameworks (report Table 1)"),
      h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "Criterion"), D.frameworks.columns.map((c) => h("th", { scope: "col" }, c)))),
      h("tbody", {}, D.frameworks.criteria.map(([crit, ...vals]) => h("tr", {}, h("th", { scope: "row" }, crit), vals.map((v) => h("td", { class: "rate" }, pips(v), v))))),
    );
    put($("#fw-notes"), ...D.frameworks.notes.map((n) => h("div", { class: "fw-note" }, h("h3", {}, n.name), h("p", {}, h("span", { class: "p" }, "For: "), n.plus), h("p", {}, h("span", { class: "m" }, "Against: "), n.minus))));
    put($("#fw-why"), ...D.frameworks.why.map((w) => h("li", {}, w)));
  }

  // ---------- Roadmap ----------
  function renderRoad() {
    const pct = (d) => (d / 365) * 100 + "%";
    const scale = h("div", { class: "road-scale", "aria-hidden": "true" }, [0, 30, 90, 180, 365].map((d) => h("span", { style: `left:${pct(d)}` + (d === 365 ? ";transform:translateX(-100%)" : "") }, d === 365 ? "365 days" : d)));
    const hz = h("div", { class: "road-hz", "aria-hidden": "true" }, D.horizons.map((x) => h("div", { style: `left:${pct(x.from)};width:${pct(x.to - x.from)}` }, x.name)));
    const rows = D.recommendations.map((r) => h("div", { class: "road-row" },
      h("div", { class: "road-lab" }, h("b", {}, r.ref), r.title, h("small", {}, `${r.owner} · days ${r.start}–${r.end}`)),
      h("div", { class: "road-track" }, h("div", { class: "road-bar p-" + r.priority, style: `left:${pct(r.start)};width:${pct(r.end - r.start)}`, title: `${r.ref} ${r.priority}, days ${r.start}–${r.end}` }, r.priority)),
      h("p", { class: "road-why" }, r.why)));
    put($("#road"), scale, hz, ...rows);
  }

  // ---------- 2026 scenario ----------
  function renderIntel() {
    const list = D.rows.flatMap((r) => r.cves.map((c) => ({ r, c, e: D.intel.epss[c.id] })));
    const act = (x) => D.intel.kev.listed.includes(x.c.id) || x.e[0] >= 0.1;
    put($("#intel"), 
      h("thead", {}, h("tr", {}, ["#", "CVE", "Asset", "Report rating", "In KEV", "EPSS", "Percentile", "CISA SSVC", "Scenario"].map((t) => h("th", { scope: "col" }, t)))),
      h("tbody", {}, list.map((x) => h("tr", {},
        h("td", { class: "num" }, x.r.id), h("td", { class: "cve-id" }, x.c.id), h("td", {}, x.r.asset), h("td", {}, badge(x.r.level)),
        h("td", {}, D.intel.kev.listed.includes(x.c.id) ? "Yes" : "No"),
        h("td", { class: "num" }, (x.e[0] * 100).toFixed(2) + "%"), h("td", { class: "num" }, (x.e[1] * 100).toFixed(1)),
        h("td", {}, x.c.ssvc ? `${x.c.ssvc.exploitation} / ${x.c.ssvc.automatable} / ${x.c.ssvc.technicalImpact}` : "none published"),
        h("td", {}, act(x) ? h("b", {}, x.r.level === "Critical" ? "Act now (already critical)" : "Act now (escalated)") : "No change")))),
    );
    put($("#intel-outcome"), h("strong", {}, "Outcome. "),
      `No CVE in the register is in KEV (catalogue ${D.intel.kev.catalogVersion}). Two pass the EPSS threshold: FLIR AX8 (CVE-2022-37061, ${(D.intel.epss["CVE-2022-37061"][0] * 100).toFixed(1)}%), already critical and in R1, so the scenario confirms the report; and FANUC VRC (CVE-2019-13585, ${(D.intel.epss["CVE-2019-13585"][0] * 100).toFixed(1)}%), rated Medium (R 9). Under the scenario FANUC joins the emergency cycle. With no vendor patch, that means the report's compensating controls (firewall TCP 8090, authentication) move from the medium to the immediate horizon. SSVC columns read exploitation / automatable / technical impact.`);
  }

  // ---------- Score checks ----------
  function renderChecks() {
    const list = D.rows.flatMap((r) => r.cves.map((c) => ({ r, c })));
    put($("#chk"), 
      h("thead", {}, h("tr", {}, ["#", "CVE", "Report vector", "Full vector used", "Report", "Computed", "Result"].map((t) => h("th", { scope: "col" }, t)))),
      h("tbody", {}, list.map(({ r, c }) => {
        const res = c.reportScore === null ? h("span", {}, "Not stated in report") : c.reportScore === c.s31 ? h("span", { class: "ok" }, "Match") : h("span", { class: "flag" }, "Mismatch");
        return h("tr", {}, h("td", { class: "num" }, r.id), h("td", { class: "cve-id" }, c.id), h("td", { class: "vec" }, c.reportVector), h("td", {}, h("span", { class: "vec" }, brk(c.vector)), h("span", { class: "asset-role" }, c.vectorSource)),
          h("td", { class: "num" }, c.reportScoreText || fmt(c.reportScore)), h("td", { class: "num" }, h("b", {}, fmt(c.s31))), h("td", {}, res));
      })),
    );
    const rowsOk = D.rows.filter((r) => r.cves.every((c) => c.reportScore === null || c.reportScore === c.s31)).length;
    $("#kpi-repro").textContent = `${rowsOk}/${D.rows.length}`;
  }

  renderRegister();
  renderHeat();
  renderZones();
  renderFrameworks();
  renderRoad();
  renderIntel();
  renderChecks();
  activeZone = "cell"; renderZones(); renderZoneDetail();
  select(5);
})();
