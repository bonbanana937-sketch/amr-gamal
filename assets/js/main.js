/* Amr Gamal — portfolio interactions */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- neon cursor: always on, never hides ---------- */
  (function neonCursor() {
    /* touch-only devices keep their native pointer; everything with a mouse or trackpad gets the neon one */
    var coarse = window.matchMedia('(any-pointer:coarse)').matches;
    var fine = window.matchMedia('(any-pointer:fine)').matches;
    if (coarse && !fine) return;

    var el = document.createElement('div');
    el.className = 'neon-cursor';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="nc-ring"></span><span class="nc-dot"></span>';
    document.body.appendChild(el);

    var dot = el.querySelector('.nc-dot');
    var ring = el.querySelector('.nc-ring');
    var tx = Math.round(window.innerWidth * 0.5);
    var ty = Math.round(window.innerHeight * 0.42);
    var rx = tx, ry = ty, moved = false;
    var ease = reduce ? 1 : 0.22;

    function place(node, x, y) {
      node.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
    }

    /* visible from the first paint, before the pointer moves at all */
    html.classList.add('neon-on');
    el.classList.add('on');
    place(dot, tx, ty);
    place(ring, rx, ry);

    function track(x, y) {
      tx = x; ty = y;
      if (!moved) { moved = true; rx = x; ry = y; }
      place(dot, tx, ty);
    }

    function fromEvent(e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      track(e.clientX, e.clientY);
    }

    window.addEventListener('mousemove', fromEvent, { passive: true });
    document.addEventListener('pointermove', fromEvent, { passive: true });

    (function loop() {
      rx += (tx - rx) * ease;
      ry += (ty - ry) * ease;
      place(ring, rx, ry);
      requestAnimationFrame(loop);
    })();

    document.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      track(e.clientX, e.clientY);
      el.classList.add('is-down');
      var rip = document.createElement('span');
      rip.className = 'nc-ripple';
      rip.style.left = e.clientX + 'px';
      rip.style.top = e.clientY + 'px';
      document.body.appendChild(rip);
      setTimeout(function () { if (rip.parentNode) rip.parentNode.removeChild(rip); }, 620);
    });
    document.addEventListener('pointerup', function () { el.classList.remove('is-down'); });
    document.addEventListener('pointercancel', function () { el.classList.remove('is-down'); });
    document.addEventListener('pointerover', function (e) {
      var t = e.target;
      el.classList.toggle('is-hot', !!(t && t.closest && t.closest('a,button,[role="button"],.shot')));
    });

    /* keyboard scrolling moves the page, not the pointer: the cursor stays put and stays visible.
       Leaving the window does not hide it either, so it is there when the pointer comes back. */
    window.addEventListener('resize', function () {
      tx = Math.min(Math.max(tx, 0), window.innerWidth);
      ty = Math.min(Math.max(ty, 0), window.innerHeight);
    }, { passive: true });
  })();

  /* ---------- Egyptian greeting by voice, no gate ---------- */
  (function greeting() {
    var synth = window.speechSynthesis;
    if (!synth) return;

    var SCRIPT = {
      ar: [
        '\u0623\u0647\u0644\u0627\u064b \u0628\u064a\u0643 \u0641\u064a \u0645\u0648\u0642\u0639\u0646\u0627.',
        '\u0623\u0646\u0627 \u0639\u0645\u0631\u0648 \u062c\u0645\u0627\u0644\u060c \u0645\u0628\u0631\u0645\u062c \u0648\u0645\u0635\u0645\u0645. \u0628\u0628\u0646\u064a \u062a\u0637\u0628\u064a\u0642\u0627\u062a \u0648\u0623\u0646\u0638\u0645\u0629 \u0643\u0627\u0634\u064a\u0631 \u0648\u0623\u062f\u0648\u0627\u062a \u0623\u062a\u0645\u062a\u0629 \u0648\u0645\u062d\u062a\u0648\u0649 \u0641\u064a\u062f\u064a\u0648\u060c \u0645\u0646 \u0627\u0644\u0641\u0643\u0631\u0629 \u0644\u062d\u062f \u0645\u0627 \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062c \u064a\u0634\u062a\u063a\u0644 \u0642\u062f\u0627\u0645\u0643.',
        '\u0648\u062a\u0642\u062f\u0631 \u062a\u062a\u0648\u0627\u0635\u0644 \u0645\u0639\u0627\u0646\u0627 \u0639\u0644\u0649 \u0627\u0644\u0648\u0627\u062a\u0633\u0627\u0628 \u062f\u0644\u0648\u0642\u062a\u064a.'
      ],
      en: [
        'Welcome to my site.',
        'I am Amr Gamal, a developer and designer. I build apps, POS systems, automation tools and video content, from the first idea until the software runs in front of you.',
        'And you can reach us on WhatsApp right now.'
      ]
    };

    var spoken = false, armed = false, tries = 0;
    var GESTURES = ['pointerdown', 'pointerup', 'mousemove', 'touchstart', 'keydown', 'wheel', 'scroll'];

    function lang() { return html.getAttribute('data-lang') === 'en' ? 'en' : 'ar'; }

    function pickVoice(code) {
      var voices = synth.getVoices() || [];
      var exact = code === 'en' ? /^en([-_]|$)/i : /^ar[-_]EG/i;
      var loose = code === 'en' ? /^en/i : /^ar/i;
      var best = null, any = null;
      for (var i = 0; i < voices.length; i++) {
        var v = voices[i];
        if (!v || !v.lang) continue;
        if (exact.test(v.lang) && !best) best = v;
        if (!any && loose.test(v.lang)) any = v;
      }
      return best || any;
    }

    function speak() {
      if (spoken) return false;
      var code = lang();
      var voice = pickVoice(code);
      if (!voice) return false;
      try { synth.cancel(); } catch (e) {}
      var lines = SCRIPT[code] || SCRIPT.ar;
      var started = 0;
      for (var i = 0; i < lines.length; i++) {
        try {
          var u = new SpeechSynthesisUtterance(lines[i]);
          try { if (voice) u.voice = voice; } catch (e2) {}
          u.lang = (voice && voice.lang) || (code === 'en' ? 'en-US' : 'ar-EG');
          u.rate = code === 'en' ? 0.97 : 0.95;
          u.pitch = 1.02;
          u.volume = 1;
          synth.speak(u);
          started++;
        } catch (e3) {
          break;
        }
      }
      if (!started) return false;
      spoken = true;
      try { if (synth.paused) synth.resume(); } catch (e4) {}
      return true;
    }

    function disarm() {
      if (!armed) return;
      armed = false;
      GESTURES.forEach(function (n) { window.removeEventListener(n, onGesture); });
    }

    function onGesture() {
      if (spoken) { disarm(); return; }
      if (speak()) {
        disarm();
        confirm();
      }
    }

    function arm() {
      if (armed || spoken) return;
      armed = true;
      GESTURES.forEach(function (n) {
        window.addEventListener(n, onGesture, { passive: true });
      });
    }

    /* a browser can report success and stay silent until the visitor interacts */
    function confirm() {
      setTimeout(function () {
        if (spoken && !synth.speaking && !synth.pending) { spoken = false; arm(); }
      }, 650);
    }

    function attempt() {
      if (speak()) { confirm(); return; }
      if (tries < 6) { tries++; setTimeout(attempt, 220); return; }
      arm();   // no voice on this device yet: wait for the first interaction
    }

    arm();     // ready from the first moment, in case autoplay is refused
    if (document.readyState === 'complete') setTimeout(attempt, 80);
    else window.addEventListener('load', function () { setTimeout(attempt, 80); });

    window.addEventListener('pagehide', function () {
      try { synth.cancel(); } catch (e) {}
    });
  })();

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
    layoutCloud();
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

  /* ---------- word band: each word slides sideways inside its own red neon frame ---------- */

  function layoutCloud() {
    var cloud = document.getElementById('cloud');
    if (!cloud) return;
    var words = Array.prototype.slice.call(cloud.querySelectorAll('.wc'));
    if (!words.length) return;

    var W = cloud.clientWidth, H = cloud.clientHeight;
    if (!W || !H) return;

    var narrow = W < 620;
    var maxAmp = narrow ? 11 : 22;
    var pad = maxAmp + 8;
    var gap = maxAmp * 2 + 2;

    /* stable layout for a given viewport, so a resize does not reshuffle the cloud */
    var seed = 0x9e3779b9 ^ (W * 31 + H);
    function rnd() {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    function shuffle(arr) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(rnd() * (i + 1));
        var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      }
      return arr;
    }
    function hits(list, x, y, w, h, g) {
      for (var i = 0; i < list.length; i++) {
        var r = list[i];
        if (x < r.x + r.w + g && x + w + g > r.x && y < r.y + r.h + g && y + h + g > r.y) return true;
      }
      return false;
    }

    /* a coarse grid gives the cloud an even spread; jitter keeps it from looking like a table */
    var cols = Math.max(2, Math.round(Math.sqrt(words.length * W / H)));
    var rows = Math.max(1, Math.ceil(words.length / cols));
    var cw = W / cols, ch = H / rows;
    var cells = [];
    for (var c = 0; c < cols; c++) {
      for (var r = 0; r < rows; r++) cells.push({ c: c, r: r });
    }
    shuffle(cells);

    var placed = [];
    var order = words.slice().sort(function (a, b) {
      return (b.offsetWidth * b.offsetHeight) - (a.offsetWidth * a.offsetHeight);
    });

    order.forEach(function (el, idx) {
      var w = el.offsetWidth, h = el.offsetHeight;
      var maxX = Math.max(0, W - w - pad * 2);
      var maxY = Math.max(0, H - h - pad * 2);
      var x = pad + rnd() * maxX, y = pad + rnd() * maxY;
      var fits = false;

      var cell = cells[idx % cells.length];
      var cx0 = cell.c * cw, cy0 = cell.r * ch;
      for (var i = 0; i < 60 && !fits; i++) {
        var jx = cx0 + Math.max(0, (cw - w) / 2) + (rnd() - 0.5) * Math.max(0, cw - w) * 0.9;
        var jy = cy0 + Math.max(0, (ch - h) / 2) + (rnd() - 0.5) * Math.max(0, ch - h) * 0.9;
        x = Math.min(Math.max(jx, pad), Math.max(pad, W - w - pad));
        y = Math.min(Math.max(jy, pad), Math.max(pad, H - h - pad));
        fits = !hits(placed, x, y, w, h, gap);
      }
      for (var j = 0; j < 240 && !fits; j++) {
        x = pad + rnd() * maxX;
        y = pad + rnd() * maxY;
        fits = !hits(placed, x, y, w, h, gap);
      }
      if (!fits) {
        /* systematic sweep with a tightening gap, so a crowded screen still lands without overlap */
        var gaps = [gap, gap * 0.5, 2, 0];
        for (var g = 0; g < gaps.length && !fits; g++) {
          for (var sy = pad; sy <= pad + maxY + 0.5 && !fits; sy += 3) {
            for (var sx = pad; sx <= pad + maxX + 0.5; sx += 6) {
              if (!hits(placed, sx, sy, w, h, gaps[g])) { x = sx; y = sy; fits = true; break; }
            }
          }
        }
      }

      el.style.left = Math.round(x) + 'px';
      el.style.top = Math.round(y) + 'px';
      placed.push({ x: x, y: y, w: w, h: h });

      /* sideways only, medium speed: each word covers its swing in about five to seven seconds */
      var amp = maxAmp * (0.7 + rnd() * 0.3);
      var dur = 4.6 + rnd() * 2;
      el.style.setProperty('--amp', amp.toFixed(1) + 'px');
      el.style.setProperty('--dur', dur.toFixed(2) + 's');
      el.style.setProperty('--delay', (-rnd() * dur).toFixed(2) + 's');
    });

    cloud.classList.add('cloud-on');
  }

  (function startCloud() {
    layoutCloud();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(layoutCloud).catch(function () {});
    }
    window.addEventListener('load', layoutCloud);
    var t = null;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(layoutCloud, 180);
    }, { passive: true });
  })();

})();
