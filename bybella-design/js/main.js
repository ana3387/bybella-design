/* =====================================================================
   BYBELLA DESIGN — comportamento do site
   01 Utilidades · 02 WhatsApp · 03 Tema claro/escuro · 04 Cabeçalho
   05 Menu mobile · 06 Galeria · 07 Lightbox · 08 Serviços (toque)
   09 Depoimentos (carrossel) · 10 Animações GSAP · 11 Início
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- 01 UTILIDADES ---------- */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var rafThrottle = function (fn) {
    var t = false;
    return function () {
      if (t) return; t = true;
      requestAnimationFrame(function () { t = false; fn(); });
    };
  };

  /* ---------- 02 WHATSAPP ---------- */
  var WA_NUMBER = document.body.getAttribute('data-whatsapp') || '5511986467340';
  var WA_DEFAULT = 'Olá, Isabella! Vi o seu site e gostaria de agendar um horário.';
  function waLink(msg) { return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg || WA_DEFAULT); }
  function initWhatsApp() {
    $$('[data-wa]').forEach(function (a) {
      if (a.hasAttribute('data-gallery-cta')) return;
      a.href = waLink(a.getAttribute('data-msg'));
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------- 03 TEMA CLARO / ESCURO ---------- */
  function initTheme() {
    var KEY = 'bybella-theme';
    var buttons = $$('[data-theme-toggle]');
    var meta = $('meta[name="theme-color"]');
    var current = function () { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; };

    function paint(t) {
      root.setAttribute('data-theme', t);
      if (meta) meta.setAttribute('content', t === 'dark' ? '#1d110b' : '#4a2c1e');
      buttons.forEach(function (b) {
        b.setAttribute('aria-checked', t === 'dark' ? 'true' : 'false');
        b.setAttribute('aria-label', t === 'dark' ? 'Desativar modo noturno (voltar ao modo claro)' : 'Ativar modo noturno');
      });
      $$('[data-theme-label]').forEach(function (l) { l.textContent = t === 'dark' ? 'Modo claro' : 'Modo noturno'; });
    }
    function apply(t) {
      try { localStorage.setItem(KEY, t); } catch (e) { /* armazenamento indisponível */ }
      paint(t);
    }
    function toggle() {
      var next = current() === 'dark' ? 'light' : 'dark';
      if (reduceMQ.matches) { apply(next); return; }
      if (typeof document.startViewTransition === 'function') { document.startViewTransition(function () { apply(next); }); return; }
      var veil = document.createElement('div');
      veil.className = 'theme-veil';
      document.body.appendChild(veil);
      requestAnimationFrame(function () { veil.classList.add('is-on'); });
      setTimeout(function () { apply(next); veil.classList.remove('is-on'); }, 300);
      setTimeout(function () { veil.remove(); }, 650);
    }

    paint(current());
    buttons.forEach(function (b) { b.addEventListener('click', toggle); });
    window.addEventListener('storage', function (e) {
      if (e.key === KEY && (e.newValue === 'dark' || e.newValue === 'light')) paint(e.newValue);
    });
  }

  /* ---------- 04 CABEÇALHO ---------- */
  function initHeader() {
    var header = $('.site-header');
    var onScroll = rafThrottle(function () { header.classList.toggle('is-scrolled', window.scrollY > 24); });
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var links = $$('.nav__link');
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var sections = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove('is-current'); l.removeAttribute('aria-current'); });
        var l = map[en.target.id];
        if (l) { l.classList.add('is-current'); l.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { io.observe(s); });
    var passos = document.getElementById('passo-a-passo');
    if (passos) new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) links.forEach(function (l) { l.classList.remove('is-current'); l.removeAttribute('aria-current'); });
    }, { rootMargin: '-45% 0px -50% 0px' }).observe(passos);
  }

  /* ---------- 05 MENU MOBILE ---------- */
  function initMenu() {
    var toggle = $('.nav-toggle');
    var menu = $('#menu-mobile');
    if (!toggle || !menu) return;
    var focusables = function () {
      return [toggle].concat($$('a[href], button', menu).filter(function (el) { return !el.disabled; }));
    };
    function open() {
      menu.classList.add('is-open');
      menu.removeAttribute('inert');
      menu.setAttribute('aria-hidden', 'false');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Fechar menu');
      root.classList.add('menu-open');
      var first = $('a', menu); if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
    }
    function close(returnFocus) {
      menu.classList.remove('is-open');
      menu.setAttribute('inert', '');
      menu.setAttribute('aria-hidden', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menu');
      root.classList.remove('menu-open');
      if (returnFocus) toggle.focus();
    }
    toggle.addEventListener('click', function () {
      if (menu.classList.contains('is-open')) close(false); else open();
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { close(false); }); });
    document.addEventListener('keydown', function (e) {
      if (!menu.classList.contains('is-open')) return;
      if (e.key === 'Escape') { close(true); return; }
      if (e.key !== 'Tab') return;
      var list = focusables(), first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.matchMedia('(min-width: 1101px)').addEventListener('change', function (e) {
      if (e.matches && menu.classList.contains('is-open')) close(false);
    });
  }

  /* ---------- 06 GALERIA (abas + fileiras justificadas) ---------- */
  var galleryAPI = { layoutActive: function () {}, animateActive: function () {} };
  function initGallery() {
    var g = $('[data-gallery]');
    if (!g) return;
    var tabs = $$('[role="tab"]', g);
    var panels = $$('[role="tabpanel"]', g);
    var cta = $('[data-gallery-cta]', g);
    var ctaLabel = $('[data-gallery-cta-label]', g);

    function activePanel() { return panels.filter(function (p) { return !p.hidden; })[0]; }

    function layout(panel) {
      var grid = $('.gallery__grid', panel);
      var shots = $$('.shot', grid);
      var W = Math.floor(grid.clientWidth);
      if (!W || !shots.length) return;
      var cs = getComputedStyle(grid);
      var gap = parseFloat(cs.columnGap) || 12;
      var target = W < 520 ? W * 0.8 : (W < 900 ? W * 0.34 : Math.min(W * 0.29, 340));
      var items = shots.map(function (s) {
        var im = $('img', s);
        return { el: s, ar: (parseFloat(im.getAttribute('width')) || 1) / (parseFloat(im.getAttribute('height')) || 1) };
      });
      var rows = [], row = [], sum = 0;
      var rowH = function (r, s) { return (W - gap * (r.length - 1)) / s; };
      items.forEach(function (it) {
        var prevH = row.length ? rowH(row, sum) : Infinity;
        row.push(it); sum += it.ar;
        var h = rowH(row, sum);
        if (h <= target) {
          if (row.length > 1 && (prevH - target) < (target - h)) {
            row.pop(); sum -= it.ar;
            rows.push({ items: row, h: prevH });
            row = [it]; sum = it.ar;
          } else {
            rows.push({ items: row, h: h });
            row = []; sum = 0;
          }
        }
      });
      if (row.length) rows.push({ items: row, h: Math.min(rowH(row, sum), target * 1.3), last: true });
      grid.classList.add('is-justified');
      rows.forEach(function (r) {
        r.items.forEach(function (it) {
          it.el.style.width = Math.floor(it.ar * r.h) + 'px';
          it.el.style.height = Math.round(r.h) + 'px';
        });
      });
    }
    function layoutActive() { var p = activePanel(); if (p) layout(p); }
    galleryAPI.layoutActive = layoutActive;

    function updateCta(tab) {
      if (ctaLabel) ctaLabel.textContent = tab.getAttribute('data-cta');
      if (cta) { cta.href = waLink(tab.getAttribute('data-msg')); cta.target = '_blank'; cta.rel = 'noopener'; }
    }
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('tabindex', on ? '0' : '-1');
        t.classList.toggle('is-active', on);
      });
      panels.forEach(function (p) {
        var on = p.id === tab.getAttribute('aria-controls');
        p.hidden = !on; p.classList.toggle('is-active', on);
      });
      updateCta(tab);
      layoutActive();
      if (focus) tab.focus();
      galleryAPI.animateActive();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    updateCta(tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0]);
    layoutActive();
    var grids = $$('.gallery__grid', g);
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(rafThrottle(layoutActive));
      grids.forEach(function (gr) { ro.observe(gr); });
    } else { window.addEventListener('resize', rafThrottle(layoutActive)); }
    window.addEventListener('load', layoutActive);

    initLightbox(g, activePanel);
  }

  /* ---------- 07 LIGHTBOX ---------- */
  function initLightbox(gallery, activePanel) {
    var dlg = $('#lightbox');
    if (!dlg || typeof dlg.showModal !== 'function') return;
    var img = $('.lightbox__img', dlg), cap = $('[data-lb-cap]', dlg);
    var list = [], idx = 0;
    function show(i) {
      idx = (i + list.length) % list.length;
      var s = list[idx];
      img.src = s.getAttribute('data-full');
      img.alt = s.getAttribute('data-alt') || '';
      cap.textContent = (s.getAttribute('data-alt') || '') + '  ·  ' + (idx + 1) + ' / ' + list.length;
    }
    gallery.addEventListener('click', function (e) {
      var shot = e.target.closest('.shot');
      if (!shot) return;
      list = $$('.shot', activePanel());
      dlg.showModal();
      show(list.indexOf(shot));
    });
    $('[data-lb-close]', dlg).addEventListener('click', function () { dlg.close(); });
    $('[data-lb-prev]', dlg).addEventListener('click', function () { show(idx - 1); });
    $('[data-lb-next]', dlg).addEventListener('click', function () { show(idx + 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'ArrowRight') show(idx + 1);
    });
    var x0 = null;
    dlg.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    dlg.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 60) show(idx + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------- 08 SERVIÇOS (equivalente do hover no toque) ---------- */
  function initServices() {
    var cards = $$('.service');
    if (!cards.length) return;
    cards.forEach(function (c) {
      c.addEventListener('click', function () {
        if (!window.matchMedia('(hover: none)').matches) return;
        var on = c.classList.contains('is-active');
        cards.forEach(function (o) { o.classList.remove('is-active'); });
        if (!on) c.classList.add('is-active');
      });
    });
  }

  /* ---------- 09 DEPOIMENTOS (carrossel) ---------- */
  function initCarousel() {
    var car = $('[data-carousel]');
    if (!car) return;
    var track = $('.depo__track', car);
    var cards = $$('.depo__card', track);
    var dotsWrap = $('[data-carousel-dots]', car);
    var prev = $('[data-carousel-prev]', car), next = $('[data-carousel-next]', car);
    var positions = [], dots = [];

    function compute() {
      var max = track.scrollWidth - track.clientWidth;
      var pos = cards.map(function (c) { return Math.min(c.offsetLeft - cards[0].offsetLeft, max); });
      positions = pos.filter(function (p, i) { return i === 0 || Math.abs(p - pos[i - 1]) > 4; });
      dotsWrap.innerHTML = '';
      dots = positions.map(function (p, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'depo__dot';
        b.setAttribute('aria-label', 'Ir para o depoimento ' + (i + 1));
        b.addEventListener('click', function () { track.scrollTo({ left: p, behavior: reduceMQ.matches ? 'auto' : 'smooth' }); });
        dotsWrap.appendChild(b);
        return b;
      });
      update();
    }
    function nearest() {
      var x = track.scrollLeft, best = 0, d = Infinity;
      positions.forEach(function (p, i) { var k = Math.abs(p - x); if (k < d) { d = k; best = i; } });
      return best;
    }
    function update() {
      var i = nearest();
      dots.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      prev.disabled = i === 0; next.disabled = i === positions.length - 1;
      prev.style.opacity = prev.disabled ? .4 : ''; next.style.opacity = next.disabled ? .4 : '';
    }
    function go(step) {
      var i = Math.max(0, Math.min(positions.length - 1, nearest() + step));
      track.scrollTo({ left: positions[i], behavior: reduceMQ.matches ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', rafThrottle(update), { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    compute();
    window.addEventListener('resize', rafThrottle(compute));
    window.addEventListener('load', compute);
  }

  /* ---------- 10 ANIMAÇÕES (GSAP + ScrollTrigger) ---------- */
  function initAnimations() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined' || reduceMQ.matches) {
      root.classList.remove('anim');
      return;
    }
    var gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);

    /* entrada da Hero */
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: function () { root.classList.remove('anim'); } });
    tl.fromTo('.hero__photo', { scale: 1.09 }, { scale: 1, duration: 2.6, ease: 'power2.out' }, 0)
      .fromTo('.hero__curve', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut', stagger: 0.3 }, 0.15)
      .fromTo('[data-hero]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.05, stagger: 0.11, clearProps: 'transform' }, 0.3);

    /* revelações ao rolar */
    var once = { start: 'top 88%', once: true };
    $$('[data-reveal]').forEach(function (el) {
      if (el.getAttribute('data-reveal') === 'photo') {
        var im = $('img', el);
        gsap.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform', scrollTrigger: Object.assign({ trigger: el }, once) });
        if (im) gsap.fromTo(im, { scale: 1.14 }, { scale: 1, duration: 1.8, ease: 'power2.out', scrollTrigger: Object.assign({ trigger: el }, once) });
        return;
      }
      if (el.hasAttribute('data-gallery')) return;
      gsap.fromTo(el, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.95, ease: 'power3.out', clearProps: 'transform', scrollTrigger: Object.assign({ trigger: el }, once) });
    });
    $$('[data-reveal-stagger]').forEach(function (el) {
      gsap.fromTo(el.children, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', clearProps: 'transform', scrollTrigger: Object.assign({ trigger: el }, once) });
    });
    var gal = $('[data-gallery]');
    if (gal) gsap.fromTo(gal, { opacity: 0 }, { opacity: 1, duration: 0.9, scrollTrigger: Object.assign({ trigger: gal }, once) });

    /* cards de serviços */
    var grid = $('.servicos__grid');
    if (grid) gsap.fromTo($$('.service__inner', grid), { opacity: 0, y: 46 }, { opacity: 1, y: 0, duration: 0.95, stagger: 0.12, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: grid, start: 'top 85%', once: true } });

    /* passo a passo: apenas surgem (sem elevação) */
    var steps = $$('.passo');
    if (steps.length) gsap.fromTo(steps, { opacity: 0 }, { opacity: 1, duration: 1.1, stagger: 0.18, ease: 'power1.out', scrollTrigger: { trigger: '.passos__grid', start: 'top 85%', once: true } });

    /* galeria: surgimento ao trocar de aba */
    galleryAPI.animateActive = function () {
      var p = $('.gallery__panel:not([hidden])');
      if (!p) return;
      gsap.fromTo($$('.shot', p), { opacity: 0, y: 26, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.09, ease: 'power3.out', clearProps: 'transform' });
    };

    var mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', function () {
      gsap.to('.hero__photo', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__text', { y: -44, opacity: 0.35, ease: 'none', scrollTrigger: { trigger: '.hero', start: '35% top', end: 'bottom top', scrub: true } });
      gsap.to('.sobre__arch img', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.sobre__photo', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    mm.add('(max-width: 899px)', function () {
      gsap.to('.hero__photo', { yPercent: 3, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    });
    /* empilhamento dos cards no celular (equilibrado) */
    mm.add('(max-width: 640px)', function () {
      var cards = $$('.service');
      cards.forEach(function (c, i) {
        var nx = cards[i + 1];
        if (!nx) return;
        gsap.to($('.service__inner', c), { scale: 0.94, filter: 'brightness(0.8)', ease: 'none', scrollTrigger: { trigger: nx, start: 'top 82%', end: 'top 22%', scrub: true } });
      });
    });

    window.addEventListener('load', function () { ST.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  }

  /* ---------- 11 INÍCIO ---------- */
  function init() {
    initTheme();
    initWhatsApp();
    initHeader();
    initMenu();
    initGallery();
    initServices();
    initCarousel();
    initAnimations();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
