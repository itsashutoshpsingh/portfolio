/* Light and dark themes. The choice is remembered; without one the system setting decides (see the
   inline script in <head>, which sets it before the first paint). Switching reveals the new theme
   in a circle that grows from the toggle; under reduced motion it switches at once. */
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
    if (meta) meta.content = t === 'dark' ? '#0B1F1A' : '#FAF6EC';
    try { localStorage.setItem('theme', t); } catch (e) {}
    document.querySelectorAll('.theme').forEach(sync);
    dispatchEvent(new Event('themechange'));
  };
  document.querySelectorAll('.theme').forEach(function (btn) {
    sync(btn);
    btn.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      if (!document.startViewTransition || calm.matches) { apply(next); return; }
      var b = btn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
      var r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.startViewTransition(function () { apply(next); }).ready.then(function () {
        root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 560, easing: 'cubic-bezier(.23,1,.32,1)', pseudoElement: '::view-transition-new(root)' });
      });
    });
  });
})();
