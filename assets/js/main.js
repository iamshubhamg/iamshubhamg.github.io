/* Shubham Giri: portfolio interactions
   GSAP + ScrollTrigger for motion, Lenis for smooth scroll, tsParticles for the hero network.
   Everything degrades gracefully: with reduced motion or missing libraries, content is simply shown. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = root.classList.contains('no-motion');
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var isSmall = window.matchMedia('(max-width: 720px)').matches;
  var motion = !reduceMotion && hasGsap;

  if (!motion) {
    root.classList.remove('motion');
    root.classList.add('no-motion');
  }

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ------------------------------------------------------------------ */
  /* Utilities                                                          */
  /* ------------------------------------------------------------------ */
  function splitChars(el) {
    var text = el.textContent;
    el.textContent = '';
    text.split('').forEach(function (ch) {
      var span = document.createElement('span');
      span.className = 'char';
      span.textContent = ch === ' ' ? ' ' : ch;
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

  /* ------------------------------------------------------------------ */
  /* Small things that always run                                       */
  /* ------------------------------------------------------------------ */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  var timeEl = $('.local-time');
  function tick() {
    if (!timeEl) return;
    try {
      timeEl.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date());
    } catch (e) { timeEl.textContent = ''; }
  }
  tick();
  setInterval(tick, 30000);

  // Mobile nav
  var toggle = $('.nav-toggle');
  var links = $('#nav-links');
  function setNav(open) {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { setNav(!links.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });

  // Header: solid after scrolling, hides on scroll down
  var header = $('.site-header');
  var lastY = 0;
  function onScroll(y) {
    header.classList.toggle('scrolled', y > 20);
    var goingDown = y > lastY && y > 400 && !links.classList.contains('open');
    header.classList.toggle('hidden', goingDown);
    lastY = y;
  }

  // Active nav link
  var navAnchors = $$('#nav-links a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navAnchors.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navAnchors.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) spy.observe(s); });
  }

  // Role rotator (works with or without GSAP)
  var roles = $$('.role');
  var roleIndex = 0;
  function nextRole() {
    var current = roles[roleIndex];
    roleIndex = (roleIndex + 1) % roles.length;
    var next = roles[roleIndex];
    if (motion) {
      gsap.to(current, { yPercent: -100, opacity: 0, duration: .7, ease: 'power3.inOut', onComplete: function () { current.classList.remove('is-active'); } });
      gsap.fromTo(next, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, ease: 'power3.inOut', onStart: function () { next.classList.add('is-active'); } });
    } else {
      current.classList.remove('is-active');
      next.classList.add('is-active');
    }
  }
  if (roles.length > 1) {
    if (motion) gsap.set(roles, { y: 0, yPercent: 0 });
    setInterval(nextRole, 2800);
  }

  // Lightbox
  var dialog = $('.lightbox');
  if (dialog && typeof dialog.showModal === 'function') {
    var dImg = $('img', dialog);
    var dCap = $('.lightbox-caption', dialog);
    $$('.moment').forEach(function (item) {
      item.addEventListener('click', function () {
        dImg.src = item.getAttribute('data-full');
        dImg.alt = $('img', item).alt;
        dCap.textContent = $('span', item).textContent;
        dialog.showModal();
        if (lenis) lenis.stop();
      });
    });
    dialog.addEventListener('close', function () { if (lenis) lenis.start(); });
    $('.lightbox-close', dialog).addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  }

  // Spotlight cards: pass cursor position to CSS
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
  /* No-motion path                                                     */
  /* ------------------------------------------------------------------ */
  var lenis = null;

  if (!motion) {
    root.classList.add('loaded');
    var pre = $('.preloader');
    if (pre) pre.remove();
    window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
    $('.moments').classList.add('is-static');
    $$('[data-count]').forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
    return;
  }

  /* ------------------------------------------------------------------ */
  /* Motion path                                                        */
  /* ------------------------------------------------------------------ */
  gsap.registerPlugin(ScrollTrigger);

  // Smooth scroll
  if (typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    lenis.on('scroll', function (e) { ScrollTrigger.update(); onScroll(e.scroll); });
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  } else {
    window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
  }

  // Anchor links through Lenis
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) { id = '#top'; }
      var target = id === '#top' ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      setNav(false);
      if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
      else window.scrollTo({ top: target === 0 ? 0 : target.offsetTop, behavior: 'smooth' });
    });
  });

  // Custom cursor
  if (finePointer) {
    root.classList.add('has-cursor');
    var dot = $('.cursor-dot');
    var ring = $('.cursor-ring');
    var dx = gsap.quickTo(dot, 'x', { duration: .12, ease: 'power3' });
    var dy = gsap.quickTo(dot, 'y', { duration: .12, ease: 'power3' });
    var rx = gsap.quickTo(ring, 'x', { duration: .5, ease: 'power3' });
    var ry = gsap.quickTo(ring, 'y', { duration: .5, ease: 'power3' });
    window.addEventListener('pointermove', function (e) { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    document.addEventListener('pointerover', function (e) { if (e.target.closest('a, button, [data-tilt]')) ring.classList.add('is-hover'); });
    document.addEventListener('pointerout', function (e) { if (e.target.closest('a, button, [data-tilt]')) ring.classList.remove('is-hover'); });
    document.addEventListener('mouseleave', function () { gsap.to([dot, ring], { opacity: 0, duration: .3 }); });
    document.addEventListener('mouseenter', function () { gsap.to([dot, ring], { opacity: 1, duration: .3 }); });

    // Hero glow follows the cursor
    var hero = $('#hero');
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });

    // Magnetic elements
    $$('[data-magnetic]').forEach(function (el) {
      var mx = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1, .4)' });
      var my = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1, .4)' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * .3);
        my((e.clientY - (r.top + r.height / 2)) * .4);
      });
      el.addEventListener('pointerleave', function () { mx(0); my(0); });
    });

    // 3D tilt
    $$('[data-tilt]').forEach(function (el) {
      var rotX = gsap.quickTo(el, 'rotationX', { duration: .6, ease: 'power3' });
      var rotY = gsap.quickTo(el, 'rotationY', { duration: .6, ease: 'power3' });
      gsap.set(el, { transformPerspective: 1200 });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - .5;
        var py = (e.clientY - r.top) / r.height - .5;
        rotY(px * 8);
        rotX(-py * 8);
      });
      el.addEventListener('pointerleave', function () { rotX(0); rotY(0); });
    });
  }

  // Particle network
  function startParticles() {
    if (typeof window.tsParticles === 'undefined' || typeof window.loadSlim !== 'function') return;
    loadSlim(tsParticles).then(function () {
      return tsParticles.load('particles', {
        fullScreen: { enable: false },
        fpsLimit: 60,
        detectRetina: true,
        pauseOnOutsideViewport: true,
        pauseOnBlur: true,
        particles: {
          number: { value: isSmall ? 34 : 80, density: { enable: true, area: 1000 } },
          color: { value: ['#38bdf8', '#a78bfa', '#e2e8f0'] },
          opacity: { value: { min: .25, max: .75 } },
          size: { value: { min: .8, max: 2.2 } },
          links: { enable: true, distance: isSmall ? 110 : 150, color: '#7dd3fc', opacity: .16, width: 1 },
          move: { enable: true, speed: .55, outModes: { default: 'out' } }
        },
        interactivity: {
          detectsOn: 'window',
          events: { onHover: { enable: finePointer, mode: ['grab', 'bubble'] }, onClick: { enable: true, mode: 'push' }, resize: true },
          modes: {
            grab: { distance: 200, links: { opacity: .55, color: '#38bdf8' } },
            bubble: { distance: 160, size: 3, opacity: 1, duration: 2 },
            push: { quantity: 3 }
          }
        }
      });
    }).catch(function () {});
  }

  // Split hero name
  var heroChars = [];
  $$('.hero-name .split').forEach(function (el) { heroChars = heroChars.concat(splitChars(el)); });

  // Intro sequence: preloader -> hero reveal
  function intro() {
    var pre = $('.preloader');
    var num = $('.preloader-num');
    var bar = $('.preloader-bar span');
    var counter = { v: 0 };
    var tl = gsap.timeline({
      defaults: { ease: 'power4.out' },
      onComplete: function () { root.classList.add('loaded'); if (pre) pre.remove(); }
    });
    if (lenis) lenis.stop();
    tl.to(counter, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: function () { num.textContent = Math.round(counter.v); } })
      .to(bar, { scaleX: 1, duration: 1.3, ease: 'power2.inOut' }, 0)
      .to(pre, { yPercent: -100, duration: 1, ease: 'expo.inOut', onStart: function () { if (lenis) lenis.start(); } }, '+=.1')
      .from(heroChars, { yPercent: 115, rotate: 6, duration: 1.3, stagger: .035 }, '-=.45')
      .from('.name-dot', { scale: 0, duration: .8, ease: 'back.out(3)' }, '-=.7')
      .from('[data-hero-fade]', { y: 30, opacity: 0, duration: 1, stagger: .1 }, '-=1')
      .add(startParticles, '-=1.2')
      .from('.hero-particles', { opacity: 0, duration: 1.5, ease: 'power2.out' }, '<');
  }
  intro();

  // Hero parallax on scroll
  gsap.to('.hero-name', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.core', { yPercent: -25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-inner', { opacity: .15, ease: 'none', scrollTrigger: { trigger: '.hero', start: '40% top', end: 'bottom top', scrub: true } });

  // Horizontal moments gallery (desktop), swipe carousel on small screens
  var mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', function () {
    var section = $('.moments');
    var trackEl = $('.moments-track');
    section.classList.remove('is-static');
    var dist = function () { return Math.max(0, trackEl.scrollWidth - window.innerWidth); };
    var tween = gsap.to(trackEl, {
      x: function () { return -dist(); },
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    $$('.moment img').forEach(function (img) {
      gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentNode, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
    });
  });
  mm.add('(max-width: 900px)', function () { $('.moments').classList.add('is-static'); });

  // Generic reveals
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%',
    once: true,
    onEnter: function (batch) {
      gsap.fromTo(batch, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', stagger: .08, overwrite: true });
    }
  });
  gsap.set('.reveal', { opacity: 0 });

  // Logo tiles pop in with a stagger
  $$('.logo-grid').forEach(function (grid) {
    gsap.from(grid.children, { y: 30, opacity: 0, scale: .9, duration: .8, ease: 'back.out(1.6)', stagger: .05, clearProps: 'transform,opacity', scrollTrigger: { trigger: grid, start: 'top 88%' } });
  });

  // Section titles: line mask reveal
  $$('.title, .contact-title').forEach(function (t) {
    gsap.fromTo(t, { clipPath: 'inset(0 0 100% 0)', y: 40 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.3, ease: 'power4.out', scrollTrigger: { trigger: t, start: 'top 85%' } });
  });

  // Statement: words light up as you scroll
  $$('[data-scrub-words]').forEach(function (el) {
    var words = splitWords(el);
    gsap.to(words, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });

  // Portrait parallax
  gsap.to('.portrait-frame img', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.portrait', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Counters
  $$('[data-count]').forEach(function (el) {
    var target = +el.getAttribute('data-count');
    var o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: function () { gsap.to(o, { v: target, duration: 2, ease: 'power3.out', onUpdate: function () { el.textContent = Math.round(o.v); } }); }
    });
  });

  // Timeline progress line
  gsap.to('.timeline-progress', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 65%', end: 'bottom 65%', scrub: true } });

  // Marquee speed reacts to scroll velocity
  var track = $('.marquee-track');
  if (track) {
    ScrollTrigger.create({
      trigger: '.marquee', start: 'top bottom', end: 'bottom top',
      onUpdate: function (self) {
        var v = Math.min(Math.abs(self.getVelocity()) / 400, 4);
        gsap.to(track, { skewX: self.direction * -v * 1.5, duration: .4, overwrite: 'auto', onComplete: function () { gsap.to(track, { skewX: 0, duration: .6 }); } });
      }
    });
  }

  // Contact glow breathes with scroll
  gsap.fromTo('.contact-glow', { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'center center', scrub: true } });

  // Refresh once fonts and images settle
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
