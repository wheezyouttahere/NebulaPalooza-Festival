/* NebulaPalooza – site search (client-side, searches performers, events, venues and info pages) */
(function () {
  'use strict';

  var N = window.NEBULA;
  var out = document.getElementById('search-results');
  var summary = document.getElementById('search-summary');
  var input = document.getElementById('search-q');
  if (!N || !out) { return; }

  var params = new URLSearchParams(location.search);
  var query = (params.get('q') || '').trim();
  input.value = query;

  function norm(s) {
    return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }
  var tokens = norm(query).split(/\s+/).filter(Boolean);

  function matches(hay) {
    var h = norm(hay);
    return tokens.every(function (t) { return h.indexOf(t) !== -1; });
  }

  // Wrap matched words in <mark> using DOM nodes only (no innerHTML).
  function highlight(el, text) {
    var map = [];
    var flat = '';
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      for (var k = 0; k < c.length; k++) { flat += c.charAt(k); map.push(i); }
    }
    var marks = new Array(text.length + 1).join('0').split('');
    tokens.forEach(function (t) {
      var from = 0, at;
      while ((at = flat.indexOf(t, from)) !== -1) {
        for (var j = at; j < at + t.length; j++) { marks[map[j]] = '1'; }
        from = at + t.length;
      }
    });
    var buf = '', on = false;
    function flush() {
      if (!buf) { return; }
      if (on) { var m = document.createElement('mark'); m.textContent = buf; el.appendChild(m); }
      else { el.appendChild(document.createTextNode(buf)); }
      buf = '';
    }
    for (var n = 0; n < text.length; n++) {
      var flag = marks[n] === '1';
      if (flag !== on) { flush(); on = flag; }
      buf += text.charAt(n);
    }
    flush();
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text) { e.textContent = text; }
    return e;
  }

  function dayLabel(n) { return N.days[n - 1].short; }
  var perfById = {}, venueById = {};
  N.performers.forEach(function (p) { perfById[p.id] = p; });
  N.venues.forEach(function (v) { venueById[v.id] = v; });

  function link(href, text) {
    var a = el('a');
    a.href = href;
    highlight(a, text);
    return a;
  }

  function group(title, items) {
    if (!items.length) { return 0; }
    var sec = el('section', 'result-group');
    sec.setAttribute('aria-labelledby', 'g-' + title.toLowerCase());
    var h = el('h2', '', title + ' (' + items.length + ')');
    h.id = 'g-' + title.toLowerCase();
    sec.appendChild(h);
    var list = el('ul');
    items.forEach(function (render) { list.appendChild(render()); });
    sec.appendChild(list);
    out.appendChild(sec);
    return items.length;
  }

  var count = 0;

  if (!tokens.length) {
    summary.textContent = 'Type a name, a topic or a venue to search the festival.';
  } else {
    document.title = 'Search results for “' + query + '” – NebulaPalooza 2026';

    var perfItems = N.performers.filter(function (p) {
      return matches(p.name + ' ' + p.specialty + ' ' + p.groupLabel);
    }).map(function (p) {
      return function () {
        var li = el('li', 'result');
        li.appendChild(el('span', 'tag', p.groupLabel));
        var d = el('div');
        var h = el('h3'); h.appendChild(link(p.url, p.name)); d.appendChild(h);
        d.appendChild(el('p', '', p.specialty));
        li.appendChild(d);
        return li;
      };
    });

    var eventItems = N.events.filter(function (e) {
      var p = perfById[e.performer];
      return matches(e.title + ' ' + e.tag + ' ' + p.name + ' ' + p.specialty + ' ' + venueById[e.venue].name + ' ' + N.days[e.day - 1].label);
    }).map(function (e) {
      return function () {
        var li = el('li', 'result');
        var t = el('time', '', dayLabel(e.day) + ' · ' + e.time + (e.end ? '–' + e.end : ''));
        t.setAttribute('datetime', e.startsAt);
        li.appendChild(t);
        var d = el('div');
        var h = el('h3'); h.appendChild(link('programme.html#' + e.id, e.title)); d.appendChild(h);
        var p = perfById[e.performer];
        var meta = el('p');
        meta.appendChild(document.createTextNode(venueById[e.venue].name + ' · ' + e.tag + ' · '));
        meta.appendChild(link(p.url, p.name));
        d.appendChild(meta);
        li.appendChild(d);
        var b = el('button', 'save-btn', '★ Save');
        b.type = 'button';
        b.setAttribute('data-id', e.id);
        b.setAttribute('aria-label', 'Save ' + e.title + ' to My Programme');
        b.setAttribute('aria-pressed', 'false');
        li.appendChild(b);
        return li;
      };
    });

    var venueItems = N.venues.filter(function (v) {
      return matches(v.name + ' ' + v.type + ' ' + v.keywords);
    }).map(function (v) {
      return function () {
        var li = el('li', 'result');
        li.appendChild(el('span', 'tag tag-cyan', v.type));
        var d = el('div');
        var h = el('h3'); h.appendChild(link(v.url, v.name)); d.appendChild(h);
        d.appendChild(el('p', '', v.address));
        li.appendChild(d);
        return li;
      };
    });

    var pageItems = N.pages.filter(function (p) {
      return matches(p.title + ' ' + p.keywords);
    }).map(function (p) {
      return function () {
        var li = el('li', 'result');
        li.appendChild(el('span', 'tag', 'Info'));
        var d = el('div');
        var h = el('h3'); h.appendChild(link(p.url, p.title)); d.appendChild(h);
        d.appendChild(el('p', '', p.summary));
        li.appendChild(d);
        return li;
      };
    });

    count += group('Events', eventItems);
    count += group('Performers', perfItems);
    count += group('Venues', venueItems);
    count += group('Info', pageItems);

    if (count) {
      summary.textContent = count + ' result' + (count === 1 ? '' : 's') + ' for “' + query + '”.';
    } else {
      summary.textContent = 'No results for “' + query + '”.';
      var tip = el('p', '', 'Check the spelling or try one of these:');
      out.appendChild(tip);
      var links = el('p', 'chip-links');
      ['drone', 'synth', 'workshop', 'telescope', 'tickets', 'shuttle'].forEach(function (w) {
        var a = el('a', '', w);
        a.href = 'search.html?q=' + encodeURIComponent(w);
        links.appendChild(a);
      });
      out.appendChild(links);
    }
  }
  if (window.Fav) { window.Fav.refresh(); }
})();
