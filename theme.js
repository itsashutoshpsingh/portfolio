/* Light and dark themes. The choice is remembered; without one the system setting decides (see the
   inline script in <head>, which sets it before the first paint). Switching crossfades the whole
   page (see tokens.css); under reduced motion it switches at once. */
(function () {
  var root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
  var meta = document.querySelector('meta[name="theme-color"]');
  var sync = function (btn) {
    var dark = root.dataset.theme === 'dark';
    btn.setAttribute('aria-pressed', String(dark));
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  var apply = function (t) {
    root.dataset.theme = t;
    if (meta) meta.content = t === 'dark' ? '#0A0F1C' : '#F7F8FA';
    try { localStorage.setItem('theme', t); } catch (e) {}
    document.querySelectorAll('.theme').forEach(sync);
    dispatchEvent(new Event('themechange'));
  };
  document.querySelectorAll('.theme').forEach(function (btn) {
    sync(btn);
    btn.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      if (calm.matches) { apply(next); return; }
      if (document.startViewTransition) { document.startViewTransition(function () { apply(next); }); return; }
      root.classList.add('theme-fade');
      apply(next);
      setTimeout(function () { root.classList.remove('theme-fade'); }, 650);
    });
  });
})();
