/* NebulaPalooza – programme filters: text, category, day, venue (all combine) */
(function () {
  'use strict';

  var form = document.getElementById('programme-filters');
  if (!form) { return; }

  var rows = Array.prototype.slice.call(document.querySelectorAll('.event-row'));
  var days = Array.prototype.slice.call(document.querySelectorAll('section[id^="day"]:not([id*="-"])'));
  var status = document.getElementById('filter-status');
  var resetBtn = document.getElementById('filter-reset');
  var total = rows.length;

  function norm(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  rows.forEach(function (r) { r._text = norm(r.textContent); });

  function value(name) {
    var el = form.elements[name];
    if (!el) { return ''; }
    if (el.value !== undefined && !el.length) { return el.value; }
    for (var i = 0; i < el.length; i++) { if (el[i].checked) { return el[i].value; } }
    return '';
  }

  function apply() {
    var tokens = norm(value('q')).split(/\s+/).filter(Boolean);
    var tag = value('tag').toLowerCase();
    var day = value('day');
    var venue = value('venue');
    var shown = 0;

    rows.forEach(function (row) {
      var ok = tokens.every(function (t) { return row._text.indexOf(t) !== -1; }) &&
        (!tag || row.getAttribute('data-tag').toLowerCase() === tag) &&
        (!day || row.getAttribute('data-day') === day) &&
        (!venue || row.getAttribute('data-venue') === venue);
      row.hidden = !ok;
      if (ok) { shown++; }
    });

    days.forEach(function (section) {
      var n = section.querySelectorAll('.event-row:not([hidden])').length;
      section.hidden = n === 0;
    });

    var active = tokens.length || tag || day || venue;
    status.textContent = shown === 0
      ? 'No events match your filters.'
      : (active ? shown + ' of ' + total + ' events shown.' : 'All ' + total + ' events shown.');
    resetBtn.hidden = !active;

    // keep the state in the address so a filtered view can be shared or bookmarked
    var p = new URLSearchParams();
    if (value('q').trim()) { p.set('q', value('q').trim()); }
    if (tag) { p.set('tag', value('tag')); }
    if (day) { p.set('day', day); }
    if (venue) { p.set('venue', venue); }
    try {
      history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p.toString() : '') + location.hash);
    } catch (e) { /* file:// in some browsers */ }
  }

  function readParams() {
    var p = new URLSearchParams(location.search);
    if (p.get('q')) { form.elements.q.value = p.get('q'); }
    if (p.get('tag')) { form.elements.tag.value = p.get('tag'); }
    ['day', 'venue'].forEach(function (name) {
      var v = p.get(name);
      if (!v) { return; }
      var radios = form.querySelectorAll('input[name="' + name + '"]');
      Array.prototype.forEach.call(radios, function (r) { r.checked = (r.value === v); });
    });
  }

  form.addEventListener('input', apply);
  form.addEventListener('change', apply);
  form.addEventListener('submit', function (e) { e.preventDefault(); apply(); });
  resetBtn.addEventListener('click', function () {
    form.reset();
    apply();
    form.elements.q.focus();
  });

  // on phones the filter block starts closed so that the schedule is reached sooner
  var box = document.getElementById('filters-details');
  if (box && window.matchMedia && window.matchMedia('(max-width: 680px)').matches && !location.search) { box.open = false; }
  readParams();
  apply();

  // a link such as programme.html#E18 must still reach a row that a filter had hidden
  if (location.hash && document.querySelector(location.hash) && document.querySelector(location.hash).hidden) {
    resetBtn.click();
  }
  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) { target.scrollIntoView(); }
  }
})();
