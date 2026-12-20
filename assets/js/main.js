/* Amr Gamal — portfolio interactions */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- language ---------- */
  var TITLES = {
    ar: 'عمرو جمال — تطبيقات وأنظمة ومحتوى',
    en: 'Amr Gamal — Apps, systems and content'
  };
  var DESCS = {
    ar: 'عمرو جمال — مبرمج ومصمم. تطبيقات، أنظمة كاشير، أدوات أتمتة، ومحتوى فيديو. من الفكرة للتسليم.',
    en: 'Amr Gamal — developer and designer. Apps, POS systems, automation tools and video content. From idea to delivery.'
  };
  var langBtn = document.getElementById('langBtn');
  var langLabel = langBtn ? langBtn.querySelector('.lang-current') : null;

  function applyLang(lang, save) {
    var isAr = lang !== 'en';
    html.setAttribute('data-lang', isAr ? 'ar' : 'en');
    html.setAttribute('lang', isAr ? 'ar' : 'en');
    html.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    document.title = isAr ? TITLES.ar : TITLES.en;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', isAr ? DESCS.ar : DESCS.en);
    if (langLabel) langLabel.textContent = isAr ? 'EN' : 'ع';
    if (save) {
      try { localStorage.setItem('ag-lang', isAr ? 'ar' : 'en'); } catch (e) {}
    }
  }

  var saved = null;
  try { saved = localStorage.getItem('ag-lang'); } catch (e) {}
  if (saved === 'en' || saved === 'ar') applyLang(saved, false);
  else applyLang('ar', false);

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      applyLang(html.getAttribute('data-lang') === 'ar' ? 'en' : 'ar', true);
    });
  }

  /* ---------- nav ---------- */
  var nav = document.getElementById('nav');
  var bar = document.getElementById('progress');
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 24);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
    }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobileMenu');
  function closeMenu() {
    if (!menu || !burger) return;
    menu.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = !menu.classList.contains('open');
      menu.classList.toggle('open', open);
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var group = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = Math.min(group, 6) * 70 + 'ms';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function runCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduce) { el.textContent = String(target); return; }
    var start = performance.now();
    var dur = 1400;
    function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCount(entry.target);
        co.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(runCount);
  }

  /* ---------- spotlight + card glow ---------- */
  if (!reduce && window.matchMedia('(pointer: fine)').matches) {
    var spot = document.querySelector('.spotlight');
    if (spot) {
      var raf = null, mx = 0, my = 0;
      window.addEventListener('pointermove', function (e) {
        mx = e.clientX; my = e.clientY;
        spot.style.opacity = '1';
        if (raf) return;
        raf = requestAnimationFrame(function () {
          spot.style.transform = 'translate(' + (mx - 260) + 'px,' + (my - 260) + 'px)';
          raf = null;
        });
      }, { passive: true });
    }
    document.querySelectorAll('.bento-card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- placeholder links stay put ---------- */
  document.querySelectorAll('[data-placeholder]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (a.getAttribute('href') === '#') e.preventDefault();
    });
  });

  /* ---------- pos gallery lightbox ---------- */
  var shots = document.querySelectorAll('.pos-gallery .shot');
  if (shots.length) {
    var lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.innerHTML = '<button class="lb-close" type="button" aria-label="إغلاق">\u00d7</button><img alt="">';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector('img');
    var closeLb = function () {
      lb.classList.remove('on');
      document.documentElement.style.overflow = '';
    };
    shots.forEach(function (fig) {
      fig.addEventListener('click', function () {
        var img = fig.querySelector('img');
        lbImg.src = fig.getAttribute('data-full') || img.currentSrc || img.src;
        lbImg.alt = img.alt || '';
        lb.classList.add('on');
        document.documentElement.style.overflow = 'hidden';
      });
    });
    lb.addEventListener('click', closeLb);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLb();
    });
  }

  /* ---------- footer year ---------- */
  document.querySelectorAll('.year').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
