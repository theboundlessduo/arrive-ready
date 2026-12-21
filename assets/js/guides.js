/* Index search and filters.
 *
 * The controls are BUILT here rather than written into index.md, so that a
 * reader without JavaScript is never shown a search box that cannot search.
 * The list itself is already complete and grouped in the HTML; this only ever
 * hides rows. If the script fails, the page degrades to the full list, which is
 * the correct fallback.
 */
(function () {
  var mount = document.querySelector('[data-guide-find]');
  if (!mount) return;

  var items = [].slice.call(document.querySelectorAll('.guide-item'));
  if (items.length < 2) return; // Nothing to sift through yet.

  var empty = document.querySelector('[data-guide-empty]');

  // Only offer a kind chip for kinds that actually exist, so the row does not
  // advertise "Islands" on a site that has none.
  var kinds = [];
  items.forEach(function (li) {
    var k = li.getAttribute('data-kind');
    if (k && kinds.indexOf(k) === -1) kinds.push(k);
  });
  kinds.sort();

  // "City" does not pluralise by adding an s, and a chip reading "Citys" looks
  // like a bug to every reader. Anything not listed falls back to + "s".
  var PLURAL = { city: 'Cities', island: 'Islands', region: 'Regions' };

  var LENGTHS = [
    { id: 'short', label: 'A weekend', test: function (n) { return n <= 2; } },
    { id: 'long',  label: 'Long weekend', test: function (n) { return n >= 3 && n <= 4; } },
    { id: 'week',  label: 'A week or more', test: function (n) { return n >= 5; } }
  ];

  // "2-3" means a guide sized for two to three nights; match a band if the
  // range overlaps it at all, so a 3-5 guide answers both "long weekend" and
  // "a week or more" rather than falling between them.
  function nightsOf(li) {
    var raw = (li.getAttribute('data-nights') || '').replace(/\u2013|\u2014/g, '-');
    if (!raw) return null;
    var parts = raw.split('-').map(function (p) { return parseInt(p, 10); })
                   .filter(function (p) { return !isNaN(p); });
    if (!parts.length) return null;
    return { min: parts[0], max: parts[parts.length - 1] };
  }

  // Nobody types the accent: a search for "cordoba" has to find the guide
  // spelled Córdoba, so both the haystack and the query lose their
  // diacritics before they are compared.
  function plain(str) {
    return str.normalize ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : str;
  }

  var state = { q: '', kind: 'any', length: 'any' };

  function chip(label, pressed) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = label;
    b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    return b;
  }

  function group(labelText, options, key) {
    var wrap = document.createElement('div');
    wrap.className = 'guide-chips';
    var label = document.createElement('span');
    label.className = 'guide-chips-label';
    label.textContent = labelText;
    wrap.appendChild(label);

    options.forEach(function (opt) {
      var b = chip(opt.label, opt.id === state[key]);
      b.addEventListener('click', function () {
        state[key] = opt.id;
        [].forEach.call(wrap.querySelectorAll('.chip'), function (other) {
          other.setAttribute('aria-pressed', other === b ? 'true' : 'false');
        });
        apply();
      });
      wrap.appendChild(b);
    });
    return wrap;
  }

  // --- search box -----------------------------------------------------------
  var field = document.createElement('div');
  field.className = 'guide-search';
  var id = 'guide-search';
  var label = document.createElement('label');
  label.className = 'guide-chips-label';
  label.setAttribute('for', id);
  label.textContent = 'Find';
  var input = document.createElement('input');
  input.type = 'search';
  input.id = id;
  input.placeholder = 'A city or a country';
  input.autocomplete = 'off';
  input.addEventListener('input', function () {
    state.q = plain(input.value.trim().toLowerCase());
    apply();
  });
  field.appendChild(label);
  field.appendChild(input);
  mount.appendChild(field);

  // --- chips ----------------------------------------------------------------
  var lengthOpts = [{ id: 'any', label: 'Any' }].concat(
    LENGTHS.map(function (l) { return { id: l.id, label: l.label }; })
  );
  mount.appendChild(group('How long', lengthOpts, 'length'));

  if (kinds.length > 1) {
    var kindOpts = [{ id: 'any', label: 'Any' }].concat(
      kinds.map(function (k) {
        return { id: k, label: PLURAL[k] || k.charAt(0).toUpperCase() + k.slice(1) + 's' };
      })
    );
    mount.appendChild(group('What kind', kindOpts, 'kind'));
  }

  var count = document.createElement('p');
  count.className = 'guide-count';
  count.setAttribute('role', 'status');
  mount.appendChild(count);

  mount.hidden = false;

  // --- filtering ------------------------------------------------------------
  function matches(li) {
    if (state.q) {
      var hay = plain(li.getAttribute('data-name') + ' ' + li.getAttribute('data-country'));
      if (hay.indexOf(state.q) === -1) return false;
    }
    if (state.kind !== 'any' && li.getAttribute('data-kind') !== state.kind) return false;
    if (state.length !== 'any') {
      var band = LENGTHS.filter(function (l) { return l.id === state.length; })[0];
      var n = nightsOf(li);
      // A guide that does not say how long it is for cannot be ruled in.
      if (!n || !band) return false;
      var hit = false;
      for (var v = n.min; v <= n.max; v++) { if (band.test(v)) { hit = true; break; } }
      if (!hit) return false;
    }
    return true;
  }

  function apply() {
    var shown = 0;
    items.forEach(function (li) {
      var ok = matches(li);
      li.hidden = !ok;
      if (ok) shown++;
    });

    // Hide a country heading and its list when everything under it is filtered
    // out, otherwise the page keeps a row of empty headings.
    [].forEach.call(document.querySelectorAll('.guide-list'), function (ul) {
      var any = [].slice.call(ul.querySelectorAll('.guide-item'))
                  .some(function (li) { return !li.hidden; });
      ul.hidden = !any;
      var head = ul.previousElementSibling;
      if (head && head.classList.contains('guide-country')) head.hidden = !any;
    });

    [].forEach.call(document.querySelectorAll('.guide-group'), function (sec) {
      var any = [].slice.call(sec.querySelectorAll('.guide-item'))
                  .some(function (li) { return !li.hidden; });
      sec.hidden = !any;
    });

    if (empty) empty.hidden = shown !== 0;
    count.textContent = shown === items.length
      ? items.length + ' guides'
      : shown + ' of ' + items.length + ' guides';
  }

  apply();
})();
