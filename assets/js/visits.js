/* Visitor counter for the footer.
   Uses Abacus (https://abacus.jasoncameron.dev), a free counting API that needs no account or key.
   A visit is counted once per browser session; reloads in the same tab session only read the total.
   If the service can't be reached the pill stays hidden, so the footer looks as it did before. */
(function () {
  'use strict';

  var el = document.getElementById('visits');
  var num = document.getElementById('visits-num');
  if (!el || !num || !window.fetch) return;

  var API = 'https://abacus.jasoncameron.dev';
  var NS = 'shubhamgiri.web.app';
  var KEY = 'visits';
  var FLAG = 'visit-counted';

  var counted = false;
  try { counted = sessionStorage.getItem(FLAG) === '1'; } catch (e) {}
  var action = counted ? 'get' : 'hit';

  function show(value) {
    var fmt = typeof Intl !== 'undefined' ? new Intl.NumberFormat('en-IN') : null;
    var target = Math.max(0, Math.round(+value || 0));
    var render = function (v) { num.textContent = fmt ? fmt.format(v) : String(v); };
    el.hidden = false;
    el.setAttribute('aria-label', target + ' visits to this site');
    var reduce = document.documentElement.classList.contains('no-motion');
    if (reduce || !window.requestAnimationFrame || target < 10) { render(target); return; }
    var start = null, dur = 1400;
    requestAnimationFrame(function step(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      render(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    });
  }

  var ctrl = window.AbortController ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 6000) : null;

  fetch(API + '/' + action + '/' + NS + '/' + KEY, ctrl ? { signal: ctrl.signal } : undefined)
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      if (timer) clearTimeout(timer);
      if (!data || typeof data.value !== 'number') return;
      if (action === 'hit') { try { sessionStorage.setItem(FLAG, '1'); } catch (e) {} }
      show(data.value);
    })
    .catch(function () { /* service unavailable: keep the pill hidden */ });
})();
