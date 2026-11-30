/* NebulaPalooza – shared behaviour: saved events (My Programme) and header badge */
(function () {
  'use strict';

  var KEY = 'nebula.saved';
  var LEGACY_KEY = 'myFavourites'; // Seminar 4 stored event titles

  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
  }
  function normTitle(s) {
    return String(s).replace(/[–—]/g, '-').replace(/\s+talk$/i, '').trim().toLowerCase();
  }

  var Fav = {
    all: function () {
      var a = read(KEY);
      return Array.isArray(a) ? a : [];
    },
    has: function (id) { return Fav.all().indexOf(id) !== -1; },
    toggle: function (id) {
      var a = Fav.all();
      var i = a.indexOf(id);
      if (i === -1) { a.push(id); } else { a.splice(i, 1); }
      write(KEY, a);
      Fav.refresh();
      return i === -1;
    },
    remove: function (id) {
      write(KEY, Fav.all().filter(function (x) { return x !== id; }));
      Fav.refresh();
    },
    clear: function () { write(KEY, []); Fav.refresh(); },

    // Titles saved by the Seminar 4 version are converted to event ids.
    migrate: function () {
      var old = read(LEGACY_KEY);
      if (!Array.isArray(old) || !window.NEBULA) { return; }
      var byTitle = {};
      window.NEBULA.events.forEach(function (e) { byTitle[normTitle(e.title)] = e.id; });
      var a = Fav.all();
      old.forEach(function (t) {
        var id = byTitle[normTitle(t)];
        if (id && a.indexOf(id) === -1) { a.push(id); }
      });
      write(KEY, a);
      try { localStorage.removeItem(LEGACY_KEY); } catch (e) { /* ignore */ }
    },

    refresh: function () {
      var saved = Fav.all();
      var badge = document.getElementById('saved-count');
      if (badge) {
        badge.textContent = saved.length;
        badge.hidden = saved.length === 0;
        badge.setAttribute('aria-label', saved.length + ' saved events');
      }
      var buttons = document.querySelectorAll('.save-btn[data-id]');
      for (var i = 0; i < buttons.length; i++) {
        var on = saved.indexOf(buttons[i].getAttribute('data-id')) !== -1;
        buttons[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        buttons[i].textContent = on ? '✓ Saved' : '★ Save';
      }
      document.dispatchEvent(new CustomEvent('nebula:saved-changed'));
    }
  };

  window.Fav = Fav;

  // One delegated listener serves every save button on every page.
  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('.save-btn[data-id]') : null;
    if (btn) { Fav.toggle(btn.getAttribute('data-id')); }
  });

  window.addEventListener('storage', function (ev) {
    if (ev.key === KEY) { Fav.refresh(); }
  });

  document.addEventListener('DOMContentLoaded', function () {
    Fav.migrate();
    Fav.refresh();
  });
})();
