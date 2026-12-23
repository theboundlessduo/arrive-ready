/* Filter the timetable by tag.
   Chips are additive within a group and the groups are ANDed:
   pick "Free" and "Kids" and you get free things that suit kids.
   No dependencies, and the page is fully usable with JS off. */

(function () {
  var bar = document.getElementById('filters');
  if (!bar) return;

  var ENTRY = ['free', 'ticket', 'meal'];
  // Scoped to the part the bar sits in, not the whole document. The guide now
  // has a second part of places - the food - that the bar cannot reach: it is
  // sticky inside its own containing block, so it has scrolled away long
  // before that part arrives. Filtering places it cannot show, and counting
  // them in its total, would both be lies the reader can see.
  var part = bar.closest('.part') || document;

  var chips = Array.prototype.slice.call(bar.querySelectorAll('.chip'));
  var places = Array.prototype.slice.call(part.querySelectorAll('.place'));
  var sections = Array.prototype.slice.call(part.querySelectorAll('.section'));
  var count = bar.querySelector('.filters-count');

  chips.forEach(function (chip) {
    chip.setAttribute('aria-pressed', 'false');
    chip.addEventListener('click', function () {
      var on = chip.getAttribute('aria-pressed') === 'true';
      chip.setAttribute('aria-pressed', on ? 'false' : 'true');
      apply();
    });
  });

  function active() {
    return chips
      .filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; })
      .map(function (c) { return c.dataset.filter; });
  }

  function apply() {
    var on = active();
    var entryWanted = on.filter(function (t) { return ENTRY.indexOf(t) > -1; });
    var tagWanted = on.filter(function (t) { return ENTRY.indexOf(t) === -1; });
    var shown = 0;

    places.forEach(function (place) {
      var tags = (place.dataset.tags || '').split(/\s+/);
      var entryOk = !entryWanted.length || entryWanted.some(function (t) {
        return tags.indexOf(t) > -1;
      });
      var tagOk = !tagWanted.length || tagWanted.some(function (t) {
        return tags.indexOf(t) > -1;
      });
      var match = entryOk && tagOk;
      place.hidden = !match;
      if (match) shown++;
    });

    // Hide a section that has nothing left, and say so.
    sections.forEach(function (section) {
      var list = section.querySelector('.places');
      if (!list) return;
      var all = Array.prototype.slice.call(list.querySelectorAll('.place'));
      var left = all.filter(function (p) { return !p.hidden; }).length;
      var any = left > 0;

      var head = list.querySelector('.places-head');
      if (head) head.hidden = !any;
      var empty = section.querySelector('.no-matches');
      if (empty) empty.hidden = any;

      // Filtering and folding are two ways to hide the same row, so keep them
      // from contradicting each other: the counts follow the filter, and a
      // section holding matches opens itself rather than hiding them again.
      var n = on.length ? left : all.length;
      var badge = section.querySelector(':scope > summary > .fold-count');
      if (badge) badge.textContent = n;
      var tocCount = document.querySelector(
        '.toc a[href="#' + section.id + '"] .toc-count'
      );
      if (tocCount) tocCount.textContent = n;

      if (on.length && any && section.tagName === 'DETAILS') section.open = true;
    });

    if (count) {
      count.textContent = on.length
        ? shown + ' of ' + bar.dataset.total + ' places'
        : '';
    }
  }

  apply();
})();
