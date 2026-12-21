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

  /* ---------- welcome voice: recorded clips, in the language the visitor sees ---------- */
  var welcome = (function greeting() {
    var CLIPS = {
      ar: 'assets/audio/welcome-ar.mp3?v=2',
      en: 'assets/audio/welcome-en.mp3?v=2'
    };

    /* spoken only when the clip itself cannot play on this device */
    var SCRIPT = {
      ar: [
        'أهلاً بيك في موقعنا.',
        'أنا عمرو جمال، مبرمج ومصمم ببني تطبيقات وأنظمة كاشير ومحتوى فيديو، من الفكرة للتسليم.',
        'تقدر تتواصل معانا على الواتساب دلوقتي.'
      ],
      en: [
        'Welcome to our site.',
        "I'm Amr Gamal, a developer and designer building apps, POS systems and video content, from idea to delivery.",
        'You can reach us on WhatsApp right now.'
      ]
    };

    /* only events that give a page playback permission */
    var GESTURES = ['pointerdown', 'touchstart', 'keydown', 'click', 'wheel', 'scroll'];

    var done = false;        // heard, or given up on: never again on this page load
    var armed = false;
    var audio = null;
    var audioLang = null;

    function lang() {
      var attr = html.getAttribute('data-lang');
      if (attr === 'en' || attr === 'ar') return attr;
      try { if (localStorage.getItem('ag-lang') === 'en') return 'en'; } catch (e) {}
      return 'ar';
    }

    function clipFor(code) {
      if (!audio || audioLang !== code) {
        if (audio && audio.parentNode) { try { audio.pause(); } catch (e) {} audio.parentNode.removeChild(audio); }
        audio = new Audio(CLIPS[code]);
        audio.preload = 'auto';
        audio.setAttribute('playsinline', '');
        audio.setAttribute('aria-hidden', 'true');
        audio.id = 'welcomeAudio';
        audio.hidden = true;
        if (document.body) document.body.appendChild(audio);
        audioLang = code;
      }
      return audio;
    }

    /* never speak the wrong language: no matching voice means silence, not English */
    function speakFallback(code) {
      var synth = window.speechSynthesis;
      if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') return false;
      var voices = [];
      try { voices = synth.getVoices() || []; } catch (e) {}
      var want = code === 'en' ? /^en([-_]|$)/i : /^ar([-_]|$)/i;
      var pick = null;
      for (var i = 0; i < voices.length; i++) {
        var v = voices[i];
        if (!v || !v.lang || !want.test(v.lang)) continue;
        if (!pick) pick = v;
        if (code === 'en' ? /^en[-_]US/i.test(v.lang) : /^ar[-_]EG/i.test(v.lang)) { pick = v; break; }
      }
      if (!pick) return false;
      try { synth.cancel(); } catch (e2) {}
      var lines = SCRIPT[code] || SCRIPT.ar;
      for (var j = 0; j < lines.length; j++) {
        try {
          var u = new SpeechSynthesisUtterance(lines[j]);
          u.voice = pick;
          u.lang = pick.lang;
          u.rate = 0.96;
          u.pitch = 1.02;
          u.volume = 1;
          synth.speak(u);
        } catch (e3) { break; }
      }
      return true;
    }

    function finish() {
      done = true;
      disarm();
    }

    function playNow() {
      if (done) return;
      var code = lang();
      var el = clipFor(code);
      var p;
      try { p = el.play(); } catch (e) {
        if (speakFallback(code)) finish();
        return;
      }
      if (!p || typeof p.then !== 'function') { finish(); return; }
      p.then(function () {
        finish();
      }, function (err) {
        var name = err && err.name;
        if (name === 'NotAllowedError' || name === 'AbortError') {
          arm();                                  // autoplay refused: first real interaction plays it
          return;
        }
        if (speakFallback(code)) { finish(); return; }
        arm();                                    // clip could not load: try again on a gesture
      });
    }

    function disarm() {
      if (!armed) return;
      armed = false;
      GESTURES.forEach(function (n) { window.removeEventListener(n, onGesture, true); });
    }

    function onGesture(e) {
      if (done) { disarm(); return; }
      var t = e && e.target;
      if (t && t.closest && t.closest('#langBtn')) return;   // let the switch land first
      playNow();
    }

    function arm() {
      if (armed || done) return;
      armed = true;
      GESTURES.forEach(function (n) { window.addEventListener(n, onGesture, true); });
    }

    window.addEventListener('pagehide', function () {
      if (audio) { try { audio.pause(); } catch (e) {} }
      try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e2) {}
    });

    arm();
    function boot() { playNow(); }
    if (document.readyState === 'complete') setTimeout(boot, 60);
    else window.addEventListener('load', function () { setTimeout(boot, 60); });

    return {
      start: function () { playNow(); },
      isDone: function () { return done; }
    };
  })();

  /* ---------- click tick: a soft tick on every left click or tap ---------- */
  (function clickTick() {
    var SRC = 'assets/audio/click.mp3?v=1';
    var POOL = 3;          // a few players so quick repeats never cut each other off
    var VOLUME = 0.3;      // sits under the greeting, never over it
    var THROTTLE = 40;     // ms

    var pool = [], turn = 0, last = 0;

    for (var i = 0; i < POOL; i++) {
      var el = new Audio(SRC);
      el.preload = 'auto';
      el.volume = VOLUME;
      el.id = 'clickAudio' + i;
      el.setAttribute('aria-hidden', 'true');
      el.hidden = true;
      if (document.body) document.body.appendChild(el);
      pool.push(el);
    }

    function tick() {
      var now = Date.now();
      if (now - last < THROTTLE) return;
      last = now;
      var el = pool[turn];
      turn = (turn + 1) % POOL;
      try {
        el.currentTime = 0;
        var p = el.play();
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    }

    function onPress(e) {
      if (!e) return;
      if (typeof e.button === 'number' && e.button !== 0) return;   // right / middle stay silent
      tick();
    }

    document.addEventListener('pointerdown', onPress, true);

    if (!('PointerEvent' in window)) {
      document.addEventListener('touchstart', onPress, { passive: true, capture: true });
      document.addEventListener('mousedown', onPress, true);
    }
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
      if (!welcome.isDone()) setTimeout(function () { welcome.start(); }, 140);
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
  /* fail-open: content is visible by default; it is only hidden once this script
     has actually built the observer, and everything on screen is revealed as a
     safety net if the observer never fires. */
  var revealEls = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    document.documentElement.classList.add('reveal-on');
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
    setTimeout(function () {
      revealEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('in');
      });
    }, 1200);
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
