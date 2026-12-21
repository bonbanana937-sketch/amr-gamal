/* Amr Gamal — portfolio interactions */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- neon cursor ---------- */
  (function neonCursor() {
    var el = document.createElement('div');
    el.className = 'neon-cursor';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="nc-ring"></span><span class="nc-dot"></span>';
    document.body.appendChild(el);

    var dot = el.querySelector('.nc-dot');
    var ring = el.querySelector('.nc-ring');
    var tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    var rx = tx, ry = ty, seen = false, enabled = false;
    var ease = reduce ? 1 : 0.2;

    function place(node, x, y) {
      node.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
    }
    function enable() {
      if (enabled) return;
      enabled = true;
      html.classList.add('neon-on');
      el.classList.add('on');
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      enable();
      tx = e.clientX; ty = e.clientY;
      place(dot, tx, ty);
      if (!seen) { seen = true; rx = tx; ry = ty; }
    }, { passive: true });

    (function loop() {
      if (enabled) {
        rx += (tx - rx) * ease;
        ry += (ty - ry) * ease;
        place(ring, rx, ry);
      }
      requestAnimationFrame(loop);
    })();

    document.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      enable();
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
    document.addEventListener('pointerleave', function () { el.classList.remove('on'); seen = false; });
    document.addEventListener('pointerover', function (e) {
      var t = e.target;
      el.classList.toggle('is-hot', !!(t && t.closest && t.closest('a,button,[role="button"],.shot')));
    });
  })();

  /* ---------- welcome overlay + Egyptian greeting ---------- */
  (function welcome() {
    var box = document.getElementById('welcome');
    if (!box) return;
    var startBtn = document.getElementById('welcomeStart');
    var closeBtn = document.getElementById('welcomeClose');
    var note = document.getElementById('welcomeNote');
    var synth = window.speechSynthesis || null;
    var spoken = false;
    var noVoice = false;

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

    function lang() { return html.getAttribute('data-lang') === 'en' ? 'en' : 'ar'; }

    function pickVoice(code) {
      if (!synth) return null;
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

    function showNoVoice() {
      noVoice = true;
      if (note) note.hidden = false;
      if (startBtn) {
        var ar = startBtn.querySelector('.ar'), en = startBtn.querySelector('.en');
        if (ar) ar.textContent = '\u062f\u062e\u0648\u0644 \u0627\u0644\u0645\u0648\u0642\u0639';
        if (en) en.textContent = 'Enter site';
      }
    }

    function speakNow(code, voice) {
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

    function start(tries) {
      tries = tries || 0;
      if (!synth) { showNoVoice(); return; }
      var code = lang();
      var voice = pickVoice(code);
      if (!voice && tries < 18) {
        // voices can arrive a moment after load
        setTimeout(function () { start(tries + 1); }, 120);
        return;
      }
      if (!voice) { showNoVoice(); return; }
      if (!speakNow(code, voice)) { showNoVoice(); return; }
      setTimeout(close, 850);
    }

    function close() {
      html.classList.remove('welcome-on');
      box.classList.remove('show');
      try { sessionStorage.setItem('ag-welcome', '1'); } catch (e) {}
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      if (startBtn) startBtn.blur();
    }

    var seen = false;
    try { seen = sessionStorage.getItem('ag-welcome') === '1'; } catch (e) {}
    if (!seen) {
      html.classList.add('welcome-on');
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { box.classList.add('show'); });
      });
    }

    if (startBtn) {
      startBtn.addEventListener('click', function () {
        if (noVoice) { close(); return; }
        if (!spoken) start(0);
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && html.classList.contains('welcome-on')) close();
    });
    window.addEventListener('pagehide', function () {
      if (synth) { try { synth.cancel(); } catch (e) {} }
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
