/* Mokaabat Center — interactions */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- theme ---------- */
  var THEME_KEY = 'mkb-theme';
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'dark' ? '#131010' : '#FBF5EE');
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
  if (saved) setTheme(saved);
  else if (window.matchMedia('(prefers-color-scheme: dark)').matches) setTheme('dark');

  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ---------- language ---------- */
  var LANG_KEY = 'mkb-lang';
  var TITLES = {
    ar: 'مركز مكعبات للتدخل المبكر | المعادي',
    en: 'Mokaabat Center for Early Intervention | Maadi'
  };
  var ARIA = {
    ar: { theme: 'تبديل الوضع الليلي', lang: 'Switch language', menu: 'القائمة', close: 'إغلاق القائمة' },
    en: { theme: 'Toggle dark mode', lang: 'التبديل إلى العربية', menu: 'Menu', close: 'Close menu' }
  };
  function applyLang(lang) {
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.title = TITLES[lang];
    var nodes = document.querySelectorAll('[data-ar][data-en]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var txt = el.getAttribute(lang === 'ar' ? 'data-ar' : 'data-en');
      if (txt) el.textContent = txt;
    }
    var langBtn = document.getElementById('langBtn');
    if (langBtn) {
      langBtn.textContent = lang === 'ar' ? 'EN' : 'ع';
      langBtn.setAttribute('aria-label', ARIA[lang].lang);
    }
    if (themeBtn) themeBtn.setAttribute('aria-label', ARIA[lang].theme);
    if (burger) {
      burger.setAttribute('aria-label', menuOpen ? ARIA[lang].close : ARIA[lang].menu);
    }
    var alts = document.querySelectorAll('img[data-alt-ar][data-alt-en]');
    for (var j = 0; j < alts.length; j++) {
      alts[j].alt = alts[j].getAttribute(lang === 'ar' ? 'data-alt-ar' : 'data-alt-en');
    }
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  }
  var savedLang = null;
  try { savedLang = localStorage.getItem(LANG_KEY); } catch (e) {}
  var langBtnEl = document.getElementById('langBtn');

  /* ---------- header ---------- */
  var hdr = document.getElementById('hdr');
  var progress = document.getElementById('progress');
  var lastY = window.pageYOffset;
  function onScroll() {
    var y = window.pageYOffset;
    if (hdr) hdr.classList.toggle('scrolled', y > 24);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  function showAll() { for (var i = 0; i < revealEls.length; i++) revealEls[i].classList.add('in'); }
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    for (var r = 0; r < revealEls.length; r++) {
      var d = revealEls[r].getAttribute('data-d');
      if (d) revealEls[r].style.setProperty('--d', d);
      io.observe(revealEls[r]);
    }
  } else showAll();

  /* ---------- active nav ---------- */
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = document.querySelectorAll('.nav a');
  if ('IntersectionObserver' in window && navLinks.length) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          for (var k = 0; k < navLinks.length; k++) {
            navLinks[k].classList.toggle('active', navLinks[k].getAttribute('href') === '#' + en.target.id);
          }
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    for (var s = 0; s < sections.length; s++) navIO.observe(sections[s]);
  }

  /* ---------- menu ---------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  var menuOpen = false;
  function openMenu() {
    if (!menu) return;
    menu.hidden = false;
    document.body.classList.add('menu-open');
    menuOpen = true;
    if (burger) { burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', ARIA[root.getAttribute('lang') || 'ar'].close); }
    var first = menu.querySelector('a');
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 300);
  }
  function closeMenu() {
    if (!menu) return;
    document.body.classList.remove('menu-open');
    menuOpen = false;
    if (burger) { burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', ARIA[root.getAttribute('lang') || 'ar'].menu); }
    setTimeout(function () { if (!menuOpen) menu.hidden = true; }, 650);
  }
  if (burger) burger.addEventListener('click', function () { menuOpen ? closeMenu() : openMenu(); });
  if (menu) {
    menu.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (a) closeMenu();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuOpen) closeMenu();
  });

  /* ---------- language button ---------- */
  if (langBtnEl) {
    langBtnEl.addEventListener('click', function () {
      applyLang(root.getAttribute('lang') === 'ar' ? 'en' : 'ar');
    });
  }
  if (savedLang === 'en') applyLang('en');

  /* ---------- marquee ---------- */
  var track = document.getElementById('stripTrack');
  if (track && !reduce) {
    track.innerHTML = track.innerHTML + track.innerHTML;
  }

  /* ---------- photo cube ---------- */
  var stage = document.getElementById('cubeStage');
  var cube = document.getElementById('cube');
  if (stage && cube && !reduce) {
    var rx = -16, ry = -28, vx = 0, vy = 0, dragging = false, px = 0, py = 0, visible = true, raf = null;
    var auto = 0.16;
    function frame() {
      if (!dragging) {
        ry += auto + vy;
        rx += vx;
        vx *= 0.94; vy *= 0.94;
        if (Math.abs(vx) < 0.01) vx = 0;
        if (Math.abs(vy) < 0.01) vy = 0;
        rx = Math.max(-60, Math.min(60, rx));
      }
      cube.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      raf = visible ? requestAnimationFrame(frame) : null;
    }
    function start() { if (!raf) raf = requestAnimationFrame(frame); }
    stage.addEventListener('pointerdown', function (e) {
      dragging = true; px = e.clientX; py = e.clientY;
      stage.setPointerCapture(e.pointerId);
      stage.style.cursor = 'grabbing';
      start();
    });
    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - px, dy = e.clientY - py;
      px = e.clientX; py = e.clientY;
      ry += dx * 0.45; rx -= dy * 0.35;
      rx = Math.max(-60, Math.min(60, rx));
      vx = -dy * 0.06; vy = dx * 0.08;
      cube.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
    });
    function endDrag() { dragging = false; stage.style.cursor = 'grab'; }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('pointerleave', function () { if (dragging) endDrag(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) start();
      }, { threshold: 0.05 }).observe(stage);
    }
    start();
  }

  /* ---------- details: keep one open per group ---------- */
  var groups = [document.querySelectorAll('.svc-more'), document.querySelectorAll('.qa')];
  groups.forEach(function (list) {
    for (var i = 0; i < list.length; i++) {
      list[i].addEventListener('toggle', function () {
        if (!this.open) return;
        for (var k = 0; k < list.length; k++) {
          if (list[k] !== this && list[k].open) list[k].open = false;
        }
      });
    }
  });

  /* ---------- smooth anchor with header offset ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id === '#' || id.length < 2) return;
    var el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    var top = el.getBoundingClientRect().top + window.pageYOffset - (hdr ? hdr.offsetHeight - 8 : 0);
    window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });
})();
