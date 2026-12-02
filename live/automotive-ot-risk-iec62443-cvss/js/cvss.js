/*
 * CVSS scoring for the risk register.
 *
 * v3.1: implemented from the FIRST CVSS v3.1 Specification (sections 7.1 to 7.4
 * and Appendix A, the Roundup function).
 * v4.0: thin wrapper around FIRST's official calculator logic, vendored unmodified
 * in docs/vendor/cvss-v4/ (BSD-2-Clause, see the LICENSE file there).
 *
 * Works as a classic browser script (exposes window.CVSS) and as a Node module.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    // Node: load the vendored FIRST v4.0 files into the global scope, as a browser would.
    const fs = require("fs");
    const path = require("path");
    const vm = require("vm");
    const dir = path.join(__dirname, "..", "vendor", "cvss-v4");
    for (const f of ["metrics.js", "cvss_lookup.js", "max_composed.js", "max_severity.js", "cvss_score.js"]) {
      vm.runInThisContext(fs.readFileSync(path.join(dir, f), "utf8"), { filename: f });
    }
    module.exports = factory(globalThis);
  } else {
    root.CVSS = factory(root);
  }
})(typeof self !== "undefined" ? self : this, function (g) {
  "use strict";

  // ---------- v3.1 ----------
  const V31 = {
    AV: { N: 0.85, A: 0.62, L: 0.55, P: 0.2 },
    AC: { L: 0.77, H: 0.44 },
    PR: { N: 0.85, L: 0.62, H: 0.27 },
    PRC: { N: 0.85, L: 0.68, H: 0.5 }, // privileges required when scope is changed
    UI: { N: 0.85, R: 0.62 },
    CIA: { H: 0.56, L: 0.22, N: 0 },
  };
  const V31_ORDER = ["AV", "AC", "PR", "UI", "S", "C", "I", "A"];
  const V31_VALUES = { AV: "NALP", AC: "LH", PR: "NLH", UI: "NR", S: "UC", C: "HLN", I: "HLN", A: "HLN" };

  // Appendix A: avoids floating-point artefacts such as Roundup(4.000000000000001) = 4.1.
  function roundup(x) {
    const i = Math.round(x * 100000);
    return i % 10000 === 0 ? i / 100000 : (Math.floor(i / 10000) + 1) / 10;
  }

  function parse31(vector) {
    const parts = String(vector).trim().split("/");
    if (!/^CVSS:3\.[01]$/.test(parts[0])) throw new Error("Not a CVSS v3.x vector: " + vector);
    const m = {};
    for (const p of parts.slice(1)) {
      const [k, v] = p.split(":");
      if (!(k in V31_VALUES)) continue; // temporal/environmental metrics are ignored for the base score
      if (!V31_VALUES[k].includes(v) || v.length !== 1) throw new Error("Bad value " + p);
      if (k in m) throw new Error("Duplicate metric " + k);
      m[k] = v;
    }
    for (const k of V31_ORDER) if (!(k in m)) throw new Error("Missing base metric " + k);
    return m;
  }

  function score31(vectorOrMetrics) {
    const m = typeof vectorOrMetrics === "string" ? parse31(vectorOrMetrics) : vectorOrMetrics;
    const changed = m.S === "C";
    const iss = 1 - (1 - V31.CIA[m.C]) * (1 - V31.CIA[m.I]) * (1 - V31.CIA[m.A]);
    const impact = changed ? 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15) : 6.42 * iss;
    const exploitability = 8.22 * V31.AV[m.AV] * V31.AC[m.AC] * (changed ? V31.PRC : V31.PR)[m.PR] * V31.UI[m.UI];
    let base;
    if (impact <= 0) base = 0;
    else if (changed) base = roundup(Math.min(1.08 * (impact + exploitability), 10));
    else base = roundup(Math.min(impact + exploitability, 10));
    return {
      base,
      impact: impact <= 0 ? 0 : Math.round(impact * 10) / 10,
      exploitability: Math.round(exploitability * 10) / 10,
      severity: severity(base),
    };
  }

  function vector31(m) {
    return "CVSS:3.1/" + V31_ORDER.map((k) => k + ":" + m[k]).join("/");
  }

  // ---------- v4.0 ----------
  const V40_BASE = ["AV", "AC", "AT", "PR", "UI", "VC", "VI", "VA", "SC", "SI", "SA"];

  function parse40(vector) {
    const order = g.expectedMetricOrder;
    const parts = String(vector).trim().split("/");
    if (parts[0] !== "CVSS:4.0") throw new Error("Not a CVSS v4.0 vector: " + vector);
    const sel = {};
    for (const k of Object.keys(order)) sel[k] = "X";
    const seen = new Set();
    for (const p of parts.slice(1)) {
      const [k, v] = p.split(":");
      if (!(k in order) || !order[k].includes(v)) throw new Error("Bad metric " + p);
      if (seen.has(k)) throw new Error("Duplicate metric " + k);
      seen.add(k);
      sel[k] = v;
    }
    for (const k of V40_BASE) if (!seen.has(k)) throw new Error("Missing base metric " + k);
    return sel;
  }

  function run40(sel) {
    const mv = g.macroVector(sel);
    return { score: g.cvss_score(sel, g.cvssLookup_global, g.maxSeverity, mv), macroVector: mv };
  }

  // Returns the CVSS-B score (base metrics only, as CNAs publish it) and, when threat or
  // environmental metrics are present, the full score under FIRST's nomenclature (CVSS-BT, -BE, -BTE).
  function score40(vector) {
    const sel = parse40(vector);
    const baseOnly = {};
    for (const k of Object.keys(sel)) baseOnly[k] = V40_BASE.includes(k) ? sel[k] : "X";
    const b = run40(baseOnly);
    const hasT = sel.E !== "X";
    const envKeys = ["CR", "IR", "AR", "MAV", "MAC", "MAT", "MPR", "MUI", "MVC", "MVI", "MVA", "MSC", "MSI", "MSA"];
    const hasE = envKeys.some((k) => sel[k] !== "X");
    const nomenclature = "CVSS-B" + (hasT ? "T" : "") + (hasE ? "E" : "");
    const full = hasT || hasE ? run40(sel) : b;
    return {
      base: b.score,
      macroVector: b.macroVector,
      severity: severity(b.score),
      score: full.score,
      scoreMacroVector: full.macroVector,
      scoreSeverity: severity(full.score),
      nomenclature,
    };
  }

  // Same bands for v3.1 and v4.0.
  function severity(s) {
    if (s === 0) return "None";
    if (s < 4) return "Low";
    if (s < 7) return "Medium";
    if (s < 9) return "High";
    return "Critical";
  }

  return { roundup, parse31, score31, vector31, V31_ORDER, V31_VALUES, parse40, score40, V40_BASE, severity };
});
