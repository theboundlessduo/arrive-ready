/* Section rail: scrollspy, and keeping anchor jumps clear of the sticky bars.
   Progressive enhancement — without JS the rail is still a working list of
   anchor links and <details> still opens on click; what is lost is the
   scrollspy and the auto-opening of a section an anchor points into. */
(function () {
  var toc = document.querySelector('.toc');
  if (!toc) return;

  var links = [].slice.call(toc.querySelectorAll('a[href^="#"]'));
  if (!links.length) return;

  var sections = links
    .map(function (a) {
      var el = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
      return el ? { el: el, link: a } : null;
    })
    .filter(Boolean);

  /* --- publish the strip's height so the filter bar can sit below it --- */

  var root = document.documentElement;

  function publishHeight() {
    // Only matters in the narrow layout, where the strip is sticky at top:0.
    var sticky = getComputedStyle(toc).position === 'sticky'
      && parseInt(getComputedStyle(toc).top, 10) === 0;
    root.style.setProperty('--toc-h', sticky ? toc.offsetHeight + 'px' : '0px');
  }

  publishHeight();
  if (window.ResizeObserver) new ResizeObserver(publishHeight).observe(toc);
  window.addEventListener('resize', publishHeight);

  /* --- scrollspy --- */

  var current = null;

  function mark(entry) {
    if (entry === current) return;
    if (current) current.link.removeAttribute('aria-current');
    if (entry) entry.link.setAttribute('aria-current', 'true');
    current = entry;

    // Keep the active item in view in the narrow scrolling strip.
    if (entry && toc.scrollWidth > toc.clientWidth) {
      entry.link.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  function update() {
    // The section whose top is nearest above the reading line wins.
    var line = (parseFloat(getComputedStyle(root).getPropertyValue('--toc-h')) || 0) + 120;
    // How much scroll is left. A heading sitting at `top` only reaches the
    // reading line after another (top - line) pixels of scrolling.
    var remaining = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight - window.scrollY
    );

    // Within a screenful-ish of the end there is no more scrolling to do, so
    // headings that never reached the line are still what is in front of the
    // reader. Bounded, so it cannot hijack the rail in the middle of the page.
    var atEnd = remaining < line;

    var best = null;
    sections.forEach(function (s) {
      var top = s.el.getBoundingClientRect().top;
      if (top <= line) { best = s; return; }
      // Collapsed sections are only a heading tall, so the last few on the
      // page can never be scrolled up to the line: the page runs out first,
      // and the rail would sit stuck on an earlier section. Once one of those
      // unreachable headings is on screen, it is what the reader is looking at.
      if (atEnd && top < window.innerHeight) best = s;
    });
    // Before the first heading, highlight nothing rather than lying.
    mark(best);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { update(); ticking = false; });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  /* --- a closed <details> cannot be scrolled to; open it first --- */

  function openTarget(hash) {
    if (!hash) return;
    var el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!el) return;
    var opened = false;
    if (el.tagName === 'DETAILS' && !el.open) { el.open = true; opened = true; }
    // Groups nest inside sections, so walk the whole ancestor chain: opening
    // only the nearest one still leaves the target inside something closed.
    var d = el.parentElement && el.parentElement.closest('details');
    while (d) {
      if (!d.open) { d.open = true; opened = true; }
      d = d.parentElement && d.parentElement.closest('details');
    }
    // The browser jumps to the anchor before any of this runs, so opening a
    // fold above the target pushes it off screen. Re-aim once it is laid out.
    if (opened) {
      requestAnimationFrame(function () {
        el.scrollIntoView({ block: 'start' });
      });
    }
  }

  links.forEach(function (a) {
    a.addEventListener('click', function () {
      openTarget(a.getAttribute('href'));
    });
  });

  window.addEventListener('hashchange', function () { openTarget(location.hash); });
  openTarget(location.hash);
})();
