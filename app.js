/* Mokaabat Center — interactions */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------- language */
  var TITLES = {
    ar: 'مركز مكعبات للتدخل المبكر | المعادي',
    en: 'Mokaabat Center for Early Intervention | Maadi'
  };
  var DESCS = {
    ar: 'مركز مكعبات للتدخل المبكر في المعادي: تقييم نفسي وتربوي، تشخيص دقيق لصعوبات التعلم، برامج تدخل مبكر، لغة وتواصل، علاج وظيفي، تعديل سلوك، تكامل حسي، ومهارات اجتماعية وحياتية، مع د. أمل صابر عبد الحكيم.',
    en: 'Mokaabat Center for Early Intervention in Maadi: psycho-educational assessment, learning-difficulty diagnosis, early intervention programs, language and communication, occupational therapy, behaviour modification and sensory integration with Dr. Amal Saber Abdel Hakim.'
  };

  function applyLang(lang) {
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = TITLES[lang];
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', DESCS[lang]);

    var nodes = document.querySelectorAll('[data-ar]');
    for (var i = 0; i < nodes.length; i++) {
      var v = nodes[i].getAttribute('data-' + lang);
      if (v !== null) nodes[i].innerHTML = v;
    }

    var lb = document.getElementById('langBtn');
    if (lb) lb.textContent = lang === 'ar' ? 'EN' : 'ع';
    var tb = document.getElementById('themeBtn');
    if (tb) tb.setAttribute('aria-label', lang === 'ar' ? 'تبديل الوضع الليلي' : 'Toggle dark mode');
    var bg = document.getElementById('burger');
    if (bg) bg.setAttribute('aria-label', lang === 'ar' ? 'القائمة' : 'Menu');

    try { localStorage.setItem('mk-lang', lang); } catch (e) {}
  }

  var savedLang = 'ar';
  try { savedLang = localStorage.getItem('mk-lang') || 'ar'; } catch (e) {}
  applyLang(savedLang === 'en' ? 'en' : 'ar');

  var langBtn = document.getElementById('langBtn');
  if (langBtn) {
    langBtn.addEventListener('click', function () {
      applyLang(root.lang === 'ar' ? 'en' : 'ar');
    });
  }

  /* ------------------------------------------------------------- theme */
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    var sun = document.querySelector('.ico-sun');
    var moon = document.querySelector('.ico-moon');
    if (sun && moon) {
      sun.style.display = t === 'dark' ? 'none' : 'block';
      moon.style.display = t === 'dark' ? 'block' : 'none';
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#131010' : '#FFF7EE');
    try { localStorage.setItem('mk-theme', t); } catch (e) {}
  }

  var savedTheme = null;
  try { savedTheme = localStorage.getItem('mk-theme'); } catch (e) {}
  if (!savedTheme) {
    savedTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  setTheme(savedTheme);

  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ------------------------------------------------------- mobile menu */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobileMenu');
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('open');
    if (burger) {
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    }
    document.body.style.overflow = '';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = !menu.classList.contains('open');
      menu.classList.toggle('open', open);
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* -------------------------------------------------- header + progress */
  var header = document.getElementById('header');
  var bar = document.getElementById('progressBar');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('scrolled', y > 20);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ----------------------------------------------------------- reveal */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ------------------------------------------------------- active nav */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var sections = navLinks.map(function (a) {
    var id = a.getAttribute('href');
    return id && id.length > 1 ? document.querySelector(id) : null;
  });
  if ('IntersectionObserver' in window && navLinks.length) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) navIO.observe(s); });
  }

  /* ---------------------------------------------------------- marquee */
  var track = document.getElementById('marqueeTrack');
  if (track && !reduce) {
    track.innerHTML = track.innerHTML + track.innerHTML;
  }

  /* -------------------------------------------------------- 3D cube */
  var stage = document.getElementById('cubeStage');
  var cube = document.getElementById('cube');
  if (stage && cube && !reduce) {
    var rx = -16, ry = 28;
    var vx = 0, vy = 0;
    var dragging = false;
    var lastX = 0, lastY = 0;
    var visible = true;
    var pointerId = null;

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(stage);
    }

    function frame() {
      if (!dragging && visible) {
        ry += 0.16 + vy;
        rx += vx;
        vy *= 0.94;
        vx *= 0.9;
        rx = Math.max(-52, Math.min(52, rx));
      }
      cube.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    stage.addEventListener('pointerdown', function (e) {
      dragging = true;
      pointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      stage.classList.add('dragging');
      try { stage.setPointerCapture(pointerId); } catch (err) {}
    });

    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      ry += dx * 0.55;
      rx -= dy * 0.4;
      rx = Math.max(-52, Math.min(52, rx));
      vy = dx * 0.012;
      vx = -dy * 0.006;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    function endDrag() {
      dragging = false;
      stage.classList.remove('dragging');
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('pointerleave', function () { if (dragging) endDrag(); });
  }

  /* ------------------------------------------------------ cursor glow */
  var glow = document.getElementById('glow');
  if (glow && window.matchMedia('(hover: hover)').matches && !reduce) {
    var gx = 0, gy = 0, tx = 0, ty = 0, raf = null;
    function loop() {
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      glow.style.transform = 'translate(' + gx + 'px,' + gy + 'px) translate(-50%,-50%)';
      raf = requestAnimationFrame(loop);
    }
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX;
      ty = e.clientY;
      if (!glow.classList.contains('on')) {
        glow.classList.add('on');
        gx = tx; gy = ty;
        if (!raf) raf = requestAnimationFrame(loop);
      }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { glow.classList.remove('on'); });
  }
})();
