/* Theme toggle. head.html sets data-theme before paint from the saved choice
   or the OS preference; this is the only thing that writes 'bd-theme'. */
(function () {
  var btn = document.querySelector('.theme-toggle');
  if (!btn) return;

  var root = document.documentElement;

  // The visible word is CSS now (.on-light / .on-dark in main.css), so it is
  // already correct on the first frame. Only the accessible name is left.
  function label() {
    var dark = root.getAttribute('data-theme') === 'dark';
    btn.setAttribute('aria-label', dark ? 'Switch to the light theme' : 'Switch to the dark theme');
  }

  btn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('bd-theme', next); } catch (e) {}
    label();
  });

  label();
})();
