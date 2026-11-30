/* NebulaPalooza – My Programme page: renders saved events with day, time and venue */
(function () {
  'use strict';

  var N = window.NEBULA;
  var list = document.getElementById('saved-list');
  if (!N || !list || !window.Fav) { return; }

  var summary = document.getElementById('saved-summary');
  var clearBtn = document.getElementById('clear-all');
  var empty = document.getElementById('saved-empty');
  var perfById = {}, venueById = {}, evById = {};
  N.performers.forEach(function (p) { perfById[p.id] = p; });
  N.venues.forEach(function (v) { venueById[v.id] = v; });
  N.events.forEach(function (e) { evById[e.id] = e; });

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text) { e.textContent = text; }
    return e;
  }

  function render() {
    while (list.firstChild) { list.removeChild(list.firstChild); }
    var saved = window.Fav.all().map(function (id) { return evById[id]; }).filter(Boolean);
    saved.sort(function (a, b) { return a.startsAt < b.startsAt ? -1 : (a.startsAt > b.startsAt ? 1 : 0); });

    empty.hidden = saved.length > 0;
    clearBtn.hidden = saved.length === 0;
    summary.textContent = saved.length === 0
      ? 'You have not saved any events yet.'
      : saved.length + ' event' + (saved.length === 1 ? '' : 's') + ' in your programme, sorted by start time.';

    var lastDay = null, ul = null;
    saved.forEach(function (e) {
      if (e.day !== lastDay) {
        lastDay = e.day;
        var sec = el('section', 'result-group');
        var h = el('h2', '', N.days[e.day - 1].label);
        sec.appendChild(h);
        ul = el('ul', 'perf-list');
        sec.appendChild(ul);
        list.appendChild(sec);
      }
      var li = el('li');
      var t = el('time', '', e.time + (e.end ? '–' + e.end : ''));
      t.setAttribute('datetime', e.startsAt);
      li.appendChild(t);

      var d = el('div');
      var h4 = el('h3');
      var a = el('a', '', e.title);
      a.href = 'programme.html#' + e.id;
      h4.appendChild(a);
      d.appendChild(h4);

      var meta = el('p');
      var pa = el('a', '', perfById[e.performer].name);
      pa.href = perfById[e.performer].url;
      var va = el('a', '', venueById[e.venue].name);
      va.href = venueById[e.venue].url;
      meta.appendChild(va);
      meta.appendChild(document.createTextNode(' · '));
      meta.appendChild(pa);
      d.appendChild(meta);

      var clash = saved.filter(function (o) { return o.id !== e.id && o.startsAt === e.startsAt; });
      if (clash.length) {
        d.appendChild(el('p', 'notice', 'Same start time as: ' + clash.map(function (c) { return c.title; }).join(', ') + '.'));
      }
      li.appendChild(d);

      var rm = el('button', 'save-btn', 'Remove');
      rm.type = 'button';
      rm.setAttribute('aria-label', 'Remove ' + e.title + ' from My Programme');
      rm.addEventListener('click', function () { window.Fav.remove(e.id); });
      li.appendChild(rm);
      ul.appendChild(li);
    });
  }

  clearBtn.addEventListener('click', function () {
    if (window.confirm('Remove all saved events?')) { window.Fav.clear(); }
  });
  document.addEventListener('nebula:saved-changed', render);
  render();
})();
