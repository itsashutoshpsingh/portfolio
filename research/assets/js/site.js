(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Mobile menu */
  const toggle = $(".nav__toggle"), menu = $("#menu");
  const behind = [$(".skip"), $("main"), $("footer")];
  const isOpen = () => menu.classList.contains("open");
  const setMenu = (open) => {
    if (open === isOpen()) return;
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("open", open);
    document.documentElement.classList.toggle("menu-open", open);
    // inert keeps Tab and screen readers inside the nav and the menu while it covers the page
    behind.forEach((el) => { el.inert = open; });
    menu.querySelectorAll("a").forEach((a, i) => { a.style.transitionDelay = open ? `${Math.min(i * 60, 400)}ms` : "0ms"; });
  };
  toggle.addEventListener("click", () => setMenu(!isOpen()));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) { setMenu(false); toggle.focus(); } });
  // the same width at which the CSS swaps the toggle for the full nav
  matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

  /* Current section in nav */
  const navLinks = [...document.querySelectorAll(".nav__links a")];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === `#${en.target.id}` ? "true" : "false"));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["work", "method", "misses", "published", "faq", "contact"].forEach((id) => { const el = document.getElementById(id); if (el) spy.observe(el); });

  /* Scroll reveal, once per element. "is-on" is the class ../fx.css grows the result bars on. */
  const riser = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in", "is-on"); riser.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  const watchRise = (root = document) => root.querySelectorAll(".rise:not(.in), .vz:not(.is-on)").forEach((el) => riser.observe(el));

  /* Tagline: one word at a time as it crosses the trigger line */
  const tagline = $("#tagline");
  (function splitWords(node) {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(part);
          const s = document.createElement("span");
          s.className = "w" + (node.classList && node.classList.contains("accent") ? " accent" : "");
          s.textContent = part;
          frag.append(s);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) splitWords(child);
    });
  })(tagline);
  if (!reduced) {
    const words = [...tagline.querySelectorAll(".w")];
    const wordObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("on"); wordObs.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -38% 0px" });
    words.forEach((w) => wordObs.observe(w));
  } else tagline.querySelectorAll(".w").forEach((w) => w.classList.add("on"));

  /* Terminal replay of real headline lines: typed once, then left as it is */
  const typeTerminal = async (lines) => {
    const term = $("#term");
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    if (reduced) {
      term.innerHTML = lines.map((l) => `<span class="p">$ </span>${esc(l.cmd)}\n${l.out.map((o) => `<span class="o">${esc(o)}</span>`).join("\n")}`).join("\n\n");
      return;
    }
    // the box has a fixed height, so follow the newest line the way a terminal does
    const follow = () => { term.scrollTop = term.scrollHeight; };
    term.innerHTML = "";
    for (const [i, l] of lines.entries()) {
      const row = document.createElement("span");
      row.innerHTML = '<span class="p">$ </span>';
      term.append(row);
      const cursor = document.createElement("span"); cursor.className = "cursor";
      for (const ch of l.cmd) { row.append(ch); row.append(cursor); follow(); await sleep(8 + Math.random() * 6); }
      cursor.remove();
      await sleep(120);
      for (const o of l.out) {
        const out = document.createElement("span");
        out.className = "o";
        out.textContent = "\n" + o;
        term.append(out);
        follow();
        await sleep(60);
      }
      if (i < lines.length - 1) { term.append("\n\n"); await sleep(250); }
    }
  };

  /* Cards, proof strip and limits are written into the page by scripts/sync_research.py.
     Here: chart tabs, the result bars from window.fx, and the terminal replay. */
  $("#projects").addEventListener("click", (e) => {
    const b = e.target.closest(".figure__tabs button");
    if (!b) return;
    const fig = b.closest("figure"), d = b.dataset;
    Object.assign(fig.querySelector("img"), { src: d.src, alt: d.alt, width: +d.w, height: +d.h });
    fig.querySelector("a").href = d.src;
    fig.querySelector("figcaption").textContent = d.alt;
    fig.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  });

  fetch("data/projects.json", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      if (window.fx) (data.projects || []).forEach((p) => {
        const card = document.getElementById(p.slug);
        if (card && (p.viz || []).length) card.insertAdjacentHTML("beforeend", `<div class="project__viz">${p.viz.map(window.fx.chart).join("")}</div>`);
      });
      watchRise();
      if (!reduced && data.terminal) typeTerminal(data.terminal);
      // the bars above a deep-linked card push it down, so go there again
      const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) { target.classList.remove("rise"); target.scrollIntoView({ behavior: "instant" }); }
    })
    .catch(() => {});  // the page already holds every result; the bars are extra
  watchRise();

})();
