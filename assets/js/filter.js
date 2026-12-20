/* Filter the timetable by tag.
   Chips are additive within a group and the groups are ANDed:
   pick "Free" and "Kids" and you get free things that suit kids.
   No dependencies, and the page is fully usable with JS off. */

(function () {
  var bar = document.getElementById('filters');
  if (!bar) return;

  var ENTRY = ['free', 'ticket', 'meal'];
  var chips = Array.prototype.slice.call(bar.querySelectorAll('.chip'));
  var places = Array.prototype.slice.call(document.querySelectorAll('.place'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('.section'));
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
      var any = Array.prototype.some.call(
        list.querySelectorAll('.place'),
        function (p) { return !p.hidden; }
      );
      var head = list.querySelector('.places-head');
      if (head) head.hidden = !any;
      var empty = section.querySelector('.no-matches');
      if (empty) empty.hidden = any;
    });

    if (count) {
      count.textContent = on.length
        ? shown + ' of ' + bar.dataset.total + ' places'
        : '';
    }
  }

  apply();
})();
