/* Shubham Giri: portfolio interactions
   GSAP + ScrollTrigger for motion, Lenis for smooth scroll, tsParticles for the hero network.
   The HTML is complete and visible on its own. This script only enhances it, and anything it
   hides it hides itself (never via CSS defaults), so a failed or missing script leaves a readable page. */
(function () {
  'use strict';

  var VERSION = '20261203';
  window.__SITE_JS_VERSION = VERSION;

  var root = document.documentElement;
  var reduceMotion = root.classList.contains('no-motion') ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var isSmall = window.matchMedia('(max-width: 720px)').matches;
  var motion = !reduceMotion && hasGsap;

  root.classList.add('js-ready');
  root.classList.toggle('motion', motion);
  root.classList.toggle('no-motion', !motion);

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var lenis = null;

  /* ------------------------------------------------------------------ */
  /* Helpers                                                            */
  /* ------------------------------------------------------------------ */
  function splitChars(el) {
    var text = el.textContent;
    el.textContent = '';
    text.split('').forEach(function (ch) {
      var span = document.createElement('span');
      span.className = 'char';
      span.textContent = ch;
      el.appendChild(span);
    });
    return $$('.char', el);
  }

  function splitWords(el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (w, i) {
      var span = document.createElement('span');
      span.className = 'w';
      span.textContent = w;
      el.appendChild(span);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    return $$('.w', el);
  }

  function headerOffset() { return -($('.site-header').offsetHeight || 0) + 1; }

  function scrollToTarget(target) {
    if (lenis) { lenis.scrollTo(target, { offset: target === 0 ? 0 : headerOffset(), duration: 1.2 }); return; }
    var top = target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY + headerOffset();
    window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------------------------ */
  /* Always-on behaviour                                                */
  /* ------------------------------------------------------------------ */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Local time in Hyderabad (hidden until we can fill it)
  var clock = $('.clock');
  var timeEl = $('.local-time');
  function tick() {
    try {
      timeEl.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date());
      clock.hidden = false;
    } catch (e) { clock.hidden = true; }
  }
  if (clock && timeEl) { tick(); setInterval(tick, 30000); }

  // Header + mobile menu
  var header = $('.site-header');
  var toggle = $('.nav-toggle');
  var links = $('#nav-links');
  var menuOpen = false;

  function setNav(open) {
    menuOpen = open;
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    header.classList.remove('hidden');
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
  }
  toggle.addEventListener('click', function () { setNav(!menuOpen); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) setNav(false); });
  window.matchMedia('(min-width: 901px)').addEventListener('change', function (e) { if (e.matches && menuOpen) setNav(false); });

  var lastY = window.scrollY;
  function onScroll(y) {
    header.classList.toggle('scrolled', y > 20);
    if (menuOpen || y < 100) header.classList.remove('hidden');
    else if (y > lastY + 4) header.classList.add('hidden');
    else if (y < lastY - 4) header.classList.remove('hidden');
    lastY = y;
  }

  // Anchor links: close the menu and scroll with a header offset
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      var target = (id === '#' || id === '#top') ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      if (menuOpen) setNav(false);
      scrollToTarget(target);
      if (target !== 0 && history.replaceState) history.replaceState(null, '', id);
    });
  });

  // Active nav link; sections without a nav item clear the highlight
  var navAnchors = $$('#nav-links a[href^="#"]:not(.btn)');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navAnchors.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach(function (s) { spy.observe(s); });
  }

  // Role rotator
  var roles = $$('.role');
  var roleIndex = 0;
  function nextRole() {
    var current = roles[roleIndex];
    roleIndex = (roleIndex + 1) % roles.length;
    var next = roles[roleIndex];
    if (motion) {
      gsap.to(current, { yPercent: -100, opacity: 0, duration: .6, ease: 'power3.inOut', onComplete: function () { current.classList.remove('is-active'); } });
      next.classList.add('is-active');
      gsap.fromTo(next, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: 'power3.inOut' });
    } else {
      current.classList.remove('is-active');
      next.classList.add('is-active');
    }
  }
  if (roles.length > 1 && !reduceMotion) setInterval(nextRole, 2800);

  // Lightbox
  var dialog = $('.lightbox');
  if (dialog && typeof dialog.showModal === 'function') {
    var dImg = $('img', dialog);
    var dCap = $('.lightbox-caption', dialog);
    var shots = $$('.moment');
    var shotIndex = 0;
    var showShot = function (i) {
      shotIndex = (i + shots.length) % shots.length;
      var item = shots[shotIndex];
      dImg.src = item.getAttribute('data-full');
      dImg.alt = $('img', item).alt;
      dCap.textContent = $('span', item).textContent + '  ·  ' + (shotIndex + 1) + ' / ' + shots.length;
    };
    shots.forEach(function (item, i) {
      item.addEventListener('click', function () {
        showShot(i);
        dialog.showModal();
        if (lenis) lenis.stop();
      });
    });
    $('.lightbox-prev', dialog).addEventListener('click', function () { showShot(shotIndex - 1); });
    $('.lightbox-next', dialog).addEventListener('click', function () { showShot(shotIndex + 1); });
    dialog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') showShot(shotIndex - 1);
      if (e.key === 'ArrowRight') showShot(shotIndex + 1);
    });
    dialog.addEventListener('close', function () { if (lenis) lenis.start(); dImg.removeAttribute('src'); });
    $('.lightbox-close', dialog).addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  }

  // Work filters
  var filterBtns = $$('.work-filters .chip-btn');
  var projects = $$('.projects .project');
  function layoutProjects() {
    // A card left alone on a row spans the full width, so the grid never has a gap.
    var visible = projects.filter(function (p) { return !p.hidden; });
    var run = [];
    var flush = function () { if (run.length % 2 === 1) run[run.length - 1].classList.add('project--wide'); run = []; };
    visible.forEach(function (p) {
      p.classList.remove('project--wide');
      if (p.classList.contains('project--feature')) { flush(); } else { run.push(p); }
    });
    flush();
  }
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { var on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      projects.forEach(function (p) { p.hidden = !(f === 'all' || p.getAttribute('data-domain') === f); });
      layoutProjects();
      if (motion) {
        var shown = projects.filter(function (p) { return !p.hidden; });
        gsap.fromTo(shown, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'power3.out', stagger: .05, overwrite: true });
      }
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });
  layoutProjects();

  // Friendly bits: emoji bursts, wiggles and draggable stickers
  var burstPics = ['sparkles', 'star', 'heart', 'zap', 'cloud'];
  function burst(x, y, count) {
    if (!motion) return;
    for (var i = 0; i < (count || 14); i++) {
      var img = document.createElement('img');
      img.src = 'assets/img/3d/' + burstPics[i % burstPics.length] + '.webp';
      img.alt = '';
      img.className = 'burst';
      img.style.left = (x - 17) + 'px';
      img.style.top = (y - 17) + 'px';
      document.body.appendChild(img);
      var ang = Math.random() * Math.PI * 2;
      var dist = 70 + Math.random() * 130;
      gsap.fromTo(img, { scale: .2, opacity: 1, rotate: 0 }, {
        x: Math.cos(ang) * dist, y: Math.sin(ang) * dist - 40, scale: .6 + Math.random() * .7, rotate: (Math.random() - .5) * 220,
        duration: .9 + Math.random() * .5, ease: 'power3.out',
        onComplete: (function (el) { return function () { gsap.to(el, { y: '+=60', opacity: 0, duration: .5, ease: 'power1.in', onComplete: function () { el.remove(); } }); }; })(img)
      });
    }
  }
  function centerOf(el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  $$('.wave-btn, .cs').forEach(function (btn) {
    btn.addEventListener('click', function () { var c = centerOf(btn); burst(c[0], c[1], btn.classList.contains('cs--heart') ? 18 : 14); });
  });
  $$('.eyebrow-sticker').forEach(function (img) {
    img.addEventListener('click', function () {
      img.classList.remove('is-wiggle'); void img.offsetWidth; img.classList.add('is-wiggle');
    });
  });

  // Theme toggle (the initial theme is set in <head> before first paint)
  var themeBtn = $('.theme-toggle');
  var themeListeners = [];
  function currentTheme() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function syncThemeButton() {
    if (themeBtn) themeBtn.setAttribute('aria-label', currentTheme() === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
  }
  syncThemeButton();
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      syncThemeButton();
      themeListeners.forEach(function (fn) { fn(next); });
    });
  }

  // Spotlight cards
  if (finePointer) {
    $$('[data-spotlight]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--x', (e.clientX - r.left) + 'px');
        el.style.setProperty('--y', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Static path: reduced motion or libraries unavailable               */
  /* ------------------------------------------------------------------ */
  if (!motion) {
    var pre = $('.preloader');
    if (pre) pre.remove();
    root.classList.add('loaded');
    window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
    return;
  }

  /* ------------------------------------------------------------------ */
  /* Motion path                                                        */
  /* ------------------------------------------------------------------ */
  gsap.registerPlugin(ScrollTrigger);

  if (typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.1, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    lenis.on('scroll', function (e) { ScrollTrigger.update(); onScroll(e.scroll); });
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  } else {
    window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
  }

  // Custom cursor (fine pointers only, hidden until the first move)
  if (finePointer) {
    root.classList.add('has-cursor');
    var dot = $('.cursor-dot');
    var ring = $('.cursor-ring');
    var dx = gsap.quickTo(dot, 'x', { duration: .12, ease: 'power3' });
    var dy = gsap.quickTo(dot, 'y', { duration: .12, ease: 'power3' });
    var rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' });
    var ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    var seen = false;
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (!seen) { seen = true; gsap.set([dot, ring], { x: e.clientX, y: e.clientY }); root.classList.add('cursor-on'); }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    });
    document.addEventListener('pointerover', function (e) { if (e.target.closest('a, button, [data-tilt]')) ring.classList.add('is-hover'); });
    document.addEventListener('pointerout', function (e) { if (e.target.closest('a, button, [data-tilt]')) ring.classList.remove('is-hover'); });
    document.documentElement.addEventListener('mouseleave', function () { root.classList.remove('cursor-on'); seen = false; });

    var hero = $('#hero');
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });

    $$('[data-magnetic]').forEach(function (el) {
      var mx = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1, .4)' });
      var my = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1, .4)' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * .25);
        my((e.clientY - (r.top + r.height / 2)) * .35);
      });
      el.addEventListener('pointerleave', function () { mx(0); my(0); });
    });

    $$('[data-tilt]').forEach(function (el) {
      var rotX = gsap.quickTo(el, 'rotationX', { duration: .6, ease: 'power3' });
      var rotY = gsap.quickTo(el, 'rotationY', { duration: .6, ease: 'power3' });
      gsap.set(el, { transformPerspective: 1200 });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        rotY(((e.clientX - r.left) / r.width - .5) * 6);
        rotX(-((e.clientY - r.top) / r.height - .5) * 6);
      });
      el.addEventListener('pointerleave', function () { rotX(0); rotY(0); });
    });
  }

  // Particle network
  var particlesStarted = false;
  function particlePalette() {
    return currentTheme() === 'light'
      ? { dots: ['#0284c7', '#7c3aed', '#64748b'], link: '#0284c7', grab: '#0284c7', linkOpacity: .16 }
      : { dots: ['#38bdf8', '#a78bfa', '#e2e8f0'], link: '#7dd3fc', grab: '#38bdf8', linkOpacity: .14 };
  }
  themeListeners.push(function () { if (particlesStarted) startParticles(); });
  function startParticles() {
    if (typeof window.tsParticles === 'undefined' || typeof window.loadSlim !== 'function') return;
    particlesStarted = true;
    var pal = particlePalette();
    loadSlim(tsParticles).then(function () {
      return tsParticles.load('particles', {
        fullScreen: { enable: false },
        fpsLimit: 60,
        detectRetina: true,
        pauseOnOutsideViewport: true,
        pauseOnBlur: true,
        particles: {
          number: { value: isSmall ? 30 : 70, density: { enable: true, area: 1000 } },
          color: { value: pal.dots },
          opacity: { value: { min: .2, max: .65 } },
          size: { value: { min: .8, max: 2 } },
          links: { enable: true, distance: isSmall ? 110 : 150, color: pal.link, opacity: pal.linkOpacity, width: 1 },
          move: { enable: true, speed: .5, outModes: { default: 'out' } }
        },
        interactivity: {
          detectsOn: 'window',
          events: { onHover: { enable: finePointer, mode: 'grab' }, onClick: { enable: true, mode: 'push' }, resize: true },
          modes: { grab: { distance: 190, links: { opacity: .5, color: pal.grab } }, push: { quantity: 3 } }
        }
      });
    }).catch(function () {});
  }

  // Prepare hidden states (only now that we know the animations will run)
  var nameChars = [];
  $$('.hero-name .split:not(.accent)').forEach(function (el) { nameChars = nameChars.concat(splitChars(el)); });
  gsap.set('.reveal', { opacity: 0, y: 40 });
  var counters = $$('[data-count]');
  counters.forEach(function (el) { el.textContent = '0'; });

  // Intro: preloader (about 1.6 s total) then the hero
  function intro() {
    var pre = $('.preloader');
    var num = $('.preloader-num');
    var bar = $('.preloader-bar span');
    var counter = { v: 0 };
    if (lenis) lenis.stop();
    var tl = gsap.timeline({
      defaults: { ease: 'power4.out' },
      onComplete: function () { root.classList.add('loaded'); }
    });
    if (pre) {
      tl.to(counter, { v: 100, duration: .9, ease: 'power2.inOut', onUpdate: function () { num.textContent = Math.round(counter.v); } })
        .to(bar, { scaleX: 1, duration: .9, ease: 'power2.inOut' }, 0)
        .to(pre, { yPercent: -100, duration: .7, ease: 'expo.inOut', onComplete: function () { pre.remove(); } }, '+=.05');
    }
    tl.add(function () { if (lenis) lenis.start(); }, '-=.4')
      .from(nameChars, { yPercent: 110, duration: 1, stagger: .03 }, '-=.35')
      .from('.hero-name .accent, .hero-name .name-dot', { yPercent: 110, duration: 1, stagger: .08 }, '-=.75')
      .from('[data-hero-fade]', { y: 24, opacity: 0, duration: .9, stagger: .08 }, '-=.8')
      .add(startParticles, '-=.9')
      .from('.hero-particles', { opacity: 0, duration: 1.2, ease: 'power2.out' }, '<');
  }
  intro();

  // Hero parallax
  gsap.to('.hero-copy', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.core', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // Hero stickers: pop in, follow the mouse a little, and can be flung around
  gsap.from('.hero-sticker', { scale: 0, opacity: 0, duration: .9, ease: 'back.out(2)', stagger: .12, delay: $('.preloader') ? 2.2 : .6 });
  var hint = $('.drag-hint');
  $$('.hs-drag').forEach(function (el) {
    var startX = 0, startY = 0, ox = 0, oy = 0, dragging = false;
    el.addEventListener('pointerdown', function (e) {
      dragging = true; el.setPointerCapture(e.pointerId);
      startX = e.clientX; startY = e.clientY;
      ox = gsap.getProperty(el, 'x'); oy = gsap.getProperty(el, 'y');
      gsap.killTweensOf(el);
      gsap.to(el, { scale: 1.15, duration: .25 });
      if (hint) hint.classList.add('is-gone');
    });
    el.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      gsap.set(el, { x: ox + e.clientX - startX, y: oy + e.clientY - startY, rotate: (e.clientX - startX) * .08 });
    });
    var end = function (e) {
      if (!dragging) return;
      dragging = false;
      var moved = Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY);
      if (moved < 6) { var c = centerOf(el); burst(c[0], c[1], 10); }
      gsap.to(el, { x: 0, y: 0, rotate: 0, scale: 1, duration: 1.2, ease: 'elastic.out(1, .45)' });
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  });
  if (finePointer) {
    var heroEl = $('.hero');
    var stickers = $$('.hero-sticker');
    heroEl.addEventListener('pointermove', function (e) {
      var nx = e.clientX / window.innerWidth - .5, ny = e.clientY / window.innerHeight - .5;
      stickers.forEach(function (s) { var d = +s.getAttribute('data-depth') || 10; s.style.translate = (nx * d) + 'px ' + (ny * d) + 'px'; });
    });
  }

  // Section stickers pop when their section arrives
  $$('.eyebrow-sticker, .tile-sticker, .cs').forEach(function (el) {
    gsap.from(el, { scale: 0, rotate: -30, duration: .9, ease: 'back.out(2.2)', scrollTrigger: { trigger: el, start: 'top 92%' } });
  });

  // Face reveal: as you scroll past the name, the globe folds away and the photo opens up inside the rings
  gsap.set('.core-avatar', { scale: .35, opacity: 0, rotate: -25, clipPath: 'circle(0% at 50% 50%)' });
  // Desktop: scrubbed with the scroll. Small screens: the globe sits above the name and would scroll away
  // mid-reveal, so the reveal plays as soon as scrolling starts (and rewinds at the very top).
  var faceTl = window.matchMedia('(min-width: 901px)').matches
    ? gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: function () { return '+=' + Math.round(window.innerHeight * .32); }, scrub: .8 } })
    : gsap.timeline({ paused: true, defaults: { duration: .9 }, scrollTrigger: { trigger: '.hero', start: 'top+=24 top', toggleActions: 'play none none reverse' } });
  faceTl.to('.core-scene', { scale: .55, opacity: 0, rotate: 40, ease: 'power2.in', duration: .6 }, 0)
    .to('.core-avatar', { scale: 1, opacity: 1, rotate: 0, clipPath: 'circle(50% at 50% 50%)', ease: 'power3.out', duration: .8 }, .2)
    .to('.core-ring--inner', { scale: 1.08, borderColor: 'rgba(56,189,248,.35)', ease: 'none', duration: .8 }, .2)
    .to('.core-tag', { scale: .9, opacity: .75, stagger: .05, duration: .5 }, .3);

  // Moments: album grid fades in row by row
  gsap.set('.moment', { y: 28, opacity: 0 });
  ScrollTrigger.batch('.moment', {
    start: 'top 92%',
    once: true,
    onEnter: function (batch) { gsap.to(batch, { y: 0, opacity: 1, duration: .8, ease: 'power3.out', stagger: .08, clearProps: 'transform,opacity' }); }
  });

  // Reveals
  ScrollTrigger.batch('.reveal', {
    start: 'top 90%',
    once: true,
    onEnter: function (batch) { gsap.to(batch, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: .07, overwrite: true }); }
  });

  $$('.logo-grid').forEach(function (grid) {
    gsap.from(grid.children, { y: 24, opacity: 0, duration: .7, ease: 'back.out(1.6)', stagger: .04, clearProps: 'transform,opacity', scrollTrigger: { trigger: grid, start: 'top 92%' } });
  });

  $$('.title, .contact-title').forEach(function (t) {
    gsap.fromTo(t, { clipPath: 'inset(0 0 100% 0)', y: 30 }, { clipPath: 'inset(0 0 -10% 0)', y: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: t, start: 'top 90%' } });
  });

  $$('[data-scrub-words]').forEach(function (el) {
    var words = splitWords(el);
    gsap.set(words, { opacity: .16 });
    gsap.to(words, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 50%', scrub: true } });
  });


  counters.forEach(function (el) {
    var target = +el.getAttribute('data-count');
    var o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 95%', once: true,
      onEnter: function () { gsap.to(o, { v: target, duration: 1.8, ease: 'power3.out', onUpdate: function () { el.textContent = Math.round(o.v); } }); }
    });
  });

  gsap.fromTo('.timeline-progress', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 65%', end: 'bottom 65%', scrub: true } });

  gsap.fromTo('.contact-glow', { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'center center', scrub: true } });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
