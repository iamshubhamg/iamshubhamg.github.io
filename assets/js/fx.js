/* Shubham Giri: FX layer
   Runs after main.js. Adds the ambient light that changes colour per section, art that draws
   itself on first view, floating decor parallax, a cursor aura, click ripples, a marquee that
   leans with scroll speed, and rising particles in the contact section.
   Everything here is decoration: if this file fails the page still works. */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var motion = root.classList.contains('motion') && typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!hasIO) return;
  if (!reduce) root.classList.add('fx-on');

  /* Art draws / grows the first time it scrolls into view ------------------ */
  var artObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('seen');
      artObs.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  $$('.tile-art, .project-art, .stat-viz').forEach(function (el) { artObs.observe(el); });

  /* Pause CSS animations in sections that are off screen ------------------- */
  var bands = $$('main > section, .marquee');
  var offObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle('is-off', !e.isIntersecting); });
  }, { rootMargin: '200px 0px' });
  bands.forEach(function (el) { offObs.observe(el); });

  /* Ambient light changes colour with the section in view ------------------ */
  var palette = {
    hero: ['rgba(56,189,248,.14)', 'rgba(167,139,250,.12)'],
    about: ['rgba(45,212,191,.13)', 'rgba(56,189,248,.11)'],
    expertise: ['rgba(56,189,248,.14)', 'rgba(251,191,36,.09)'],
    journey: ['rgba(167,139,250,.15)', 'rgba(45,212,191,.09)'],
    work: ['rgba(56,189,248,.12)', 'rgba(251,191,36,.11)'],
    toolkit: ['rgba(45,212,191,.14)', 'rgba(167,139,250,.11)'],
    moments: ['rgba(251,191,36,.10)', 'rgba(251,113,133,.10)'],
    contact: ['rgba(56,189,248,.17)', 'rgba(167,139,250,.16)']
  };
  var ambient = $('.ambient');
  if (ambient) {
    var ambObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var p = palette[e.target.id];
        if (!p) return;
        ambient.style.setProperty('--amb1', p[0]);
        ambient.style.setProperty('--amb2', p[1]);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach(function (s) { ambObs.observe(s); });
  }

  /* Click ripples on buttons and chips ------------------------------------- */
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest('.btn, .chip-btn, .socials a, .nav-cta');
    if (!el || reduce) return;
    var r = el.getBoundingClientRect();
    var size = Math.max(r.width, r.height);
    var dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.width = dot.style.height = size + 'px';
    dot.style.left = (e.clientX - r.left - size / 2) + 'px';
    dot.style.top = (e.clientY - r.top - size / 2) + 'px';
    el.appendChild(dot);
    setTimeout(function () { dot.remove(); }, 800);
  });

  /* Cursor aura: a soft light that trails the pointer ---------------------- */
  var aura = $('.cursor-aura');
  if (aura && fine && !reduce) {
    var ax = window.innerWidth / 2, ay = window.innerHeight / 2, tx = ax, ty = ay, running = false;
    var step = function () {
      ax += (tx - ax) * .08; ay += (ty - ay) * .08;
      aura.style.transform = 'translate3d(' + ax.toFixed(1) + 'px,' + ay.toFixed(1) + 'px,0)';
      if (Math.abs(tx - ax) + Math.abs(ty - ay) > .5) requestAnimationFrame(step); else running = false;
    };
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      if (!running) { running = true; requestAnimationFrame(step); }
    }, { passive: true });
  }

  /* Holographic profile tilts toward the cursor ---------------------------- */
  var holo = $('.holo');
  if (holo && fine && motion) {
    var hx = gsap.quickTo(holo, 'rotationY', { duration: .8, ease: 'power3' });
    var hy = gsap.quickTo(holo, 'rotationX', { duration: .8, ease: 'power3' });
    gsap.set(holo, { transformPerspective: 800 });
    holo.addEventListener('pointermove', function (e) {
      var r = holo.getBoundingClientRect();
      hx(((e.clientX - r.left) / r.width - .5) * 22);
      hy(-((e.clientY - r.top) / r.height - .5) * 22);
    });
    holo.addEventListener('pointerleave', function () { hx(0); hy(0); });
  }


  /* Hero: hello bubble, draggable stickers, layered tilt ------------------- */
  var hello = $('.hv-hello');
  if (hello) {
    var lines = [['👋', "Hi, I'm Shubham!"], ['🙏', 'Namaste!'], ['⚡', 'Apex or Allegro?'], ['☕', 'Coffee first?'], ['🚀', "Let's build something"]];
    var li = 0, txt = $('.hv-hello-text', hello), wave = $('.hv-wave', hello);
    hello.addEventListener('click', function () {
      li = (li + 1) % lines.length;
      wave.textContent = lines[li][0];
      txt.textContent = lines[li][1];
      hello.classList.remove('is-pop'); void hello.offsetWidth; hello.classList.add('is-pop');
    });
  }

  $$('.hv-sticker').forEach(function (el) {
    var sx = 0, sy = 0, dx = 0, dy = 0, dragging = false;
    el.addEventListener('pointerdown', function (e) {
      dragging = true; el.setPointerCapture(e.pointerId); el.classList.add('is-drag');
      sx = e.clientX - dx; sy = e.clientY - dy; e.preventDefault();
    });
    el.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      dx = e.clientX - sx; dy = e.clientY - sy;
      el.style.setProperty('--dx', dx + 'px'); el.style.setProperty('--dy', dy + 'px');
    });
    var end = function () { if (!dragging) return; dragging = false; el.classList.remove('is-drag'); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('dblclick', function () { dx = dy = 0; el.style.setProperty('--dx', '0px'); el.style.setProperty('--dy', '0px'); });
  });

  var hstage = $('.hv-stage');
  var heroEl = $('#hero');
  if (hstage && heroEl && fine && !reduce) {
    var layers = $$('[data-layer]', hstage);
    heroEl.addEventListener('pointermove', function (e) {
      var nx = e.clientX / window.innerWidth - .5, ny = e.clientY / window.innerHeight - .5;
      layers.forEach(function (l) {
        var d = parseFloat(l.getAttribute('data-layer')) * 10;
        l.style.setProperty('--px', (-nx * d).toFixed(1) + 'px');
        l.style.setProperty('--py', (-ny * d).toFixed(1) + 'px');
      });
    });
    heroEl.addEventListener('pointerleave', function () { layers.forEach(function (l) { l.style.setProperty('--px', '0px'); l.style.setProperty('--py', '0px'); }); });
  }

  if (!motion) return;

  /* Hero visual pops in after the intro */
  gsap.from('.hv-card', { y: 40, rotate: -10, opacity: 0, duration: 1.2, ease: 'expo.out', delay: 1.9, clearProps: 'all' });
  gsap.from('.hv-code', { x: 40, opacity: 0, duration: 1.2, ease: 'expo.out', delay: 2.05, clearProps: 'all' });
  gsap.from('.hv-hello', { scale: 0, opacity: 0, duration: .8, ease: 'back.out(2)', delay: 2.4, clearProps: 'all' });
  gsap.from('.hv-sticker', { scale: 0, opacity: 0, duration: .7, ease: 'back.out(2.4)', delay: 2.55, stagger: .1, clearProps: 'transform,opacity' });

  /* Parallax for floating decor and the big section numbers ---------------- */
  $$('[data-depth]').forEach(function (el) {
    var d = parseFloat(el.getAttribute('data-depth')) || 0;
    var sec = el.closest('section') || el.parentNode;
    gsap.fromTo(el, { y: -d * 260 }, { y: d * 260, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('.sec-num').forEach(function (el) {
    var sec = el.closest('section');
    gsap.fromTo(el, { yPercent: -20, opacity: 0 }, { yPercent: 30, opacity: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Marquee leans with scroll speed ---------------------------------------- */
  var mInner = $('.marquee-inner');
  if (mInner) {
    var skew = gsap.quickTo(mInner, 'skewX', { duration: .5, ease: 'power3' });
    var lastY = window.scrollY, lastT = performance.now();
    gsap.ticker.add(function () {
      var y = window.__lenis ? window.__lenis.scroll : window.scrollY;
      var t = performance.now();
      var v = (y - lastY) / Math.max(16, t - lastT);
      lastY = y; lastT = t;
      skew(gsap.utils.clamp(-10, 10, -v * 6));
    });
  }

  /* Staggered pop-ins for chips and tags ----------------------------------- */
  $$('.project .tags, .chips, .offclock ul, .lifecycle').forEach(function (list) {
    gsap.from(list.children, {
      y: 14, opacity: 0, scale: .92, duration: .6, ease: 'back.out(1.8)', stagger: .04, clearProps: 'transform,opacity',
      scrollTrigger: { trigger: list, start: 'top 92%', once: true }
    });
  });

  /* Orbit and gyroscope ease in -------------------------------------------- */
  gsap.from('.orbit', { scale: .6, opacity: 0, rotate: -40, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.toolkit', start: 'top 75%', once: true } });
  gsap.fromTo('.gyro', { scale: .5, opacity: 0 }, { scale: 1, opacity: .65, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'center center', scrub: true } });

  /* Moments mosaic: each tile drifts at its own speed ---------------------- */
  if (window.matchMedia('(min-width: 721px)').matches) {
    $$('.moment').forEach(function (m, i) {
      var amt = [-18, 12, -8, 16, -14, 10, -10, 14][i % 8];
      gsap.to(m.querySelector('img'), { yPercent: amt * .4, scale: 1.08, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* Contact: slow rising particles ----------------------------------------- */
  var cp = $('#contact-particles');
  if (cp && !reduce) {
    ScrollTrigger.create({
      trigger: '.contact', start: 'top 85%', once: true,
      onEnter: function () {
        if (typeof window.tsParticles === 'undefined' || typeof window.loadSlim !== 'function') return;
        loadSlim(tsParticles).then(function () {
          return tsParticles.load('contact-particles', {
            fullScreen: { enable: false }, fpsLimit: 60, detectRetina: true, pauseOnOutsideViewport: true,
            particles: {
              number: { value: window.innerWidth < 720 ? 26 : 55, density: { enable: true, area: 900 } },
              color: { value: ['#38bdf8', '#a78bfa', '#2dd4bf'] },
              opacity: { value: { min: .15, max: .7 }, animation: { enable: true, speed: .6, sync: false } },
              size: { value: { min: .8, max: 2.4 } },
              move: { enable: true, direction: 'top', speed: { min: .3, max: 1 }, straight: false, outModes: { default: 'out' } },
              links: { enable: false }
            },
            interactivity: { detectsOn: 'window', events: { onHover: { enable: fine, mode: 'repulse' }, resize: true }, modes: { repulse: { distance: 110, speed: .4 } } }
          });
        }).catch(function () {});
      }
    });
  }

  ScrollTrigger.refresh();
})();
