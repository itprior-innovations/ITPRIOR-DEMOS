/* NOCTIS — main.js
   Canvas scroll-scrub scrollytelling, preloader, HUD, callouts, lineup, cursor, grain. */

(function () {
  'use strict';

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MOBILE = function () { return window.innerWidth < 768; };

  /* ---------------- frame loading ---------------- */

  function framePath(set, i) {
    var base = MOBILE() ? set.mobile : set.desktop;
    var n = String(i + 1);
    while (n.length < set.pad) n = '0' + n;
    return base + 'frame_' + n + '.webp';
  }

  function loadSet(set, first, onFirstDone) {
    var imgs = new Array(set.count);
    var loaded = new Array(set.count).fill(false);
    var i = 0;

    function next() {
      if (i >= set.count) return;
      var idx = i++;
      var img = new Image();
      img.src = framePath(set, idx);
      img.decode().then(function () {
        imgs[idx] = img; loaded[idx] = true;
        if (idx === first - 1 && onFirstDone) onFirstDone();
        next();
      }).catch(function () {
        // retry once without decode
        img.onload = function () { imgs[idx] = img; loaded[idx] = true; if (idx === first - 1 && onFirstDone) onFirstDone(); next(); };
        img.onerror = function () { next(); };
        img.src = framePath(set, idx);
      });
    }
    // small parallel pool for the first batch
    for (var k = 0; k < 6; k++) next();
    return { imgs: imgs, loaded: loaded, count: set.count };
  }

  /* ---------------- scrub section ---------------- */

  function Scrub(wrapper, canvas, setData) {
    this.wrapper = wrapper;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.data = setData;
    this.current = 0;
    this.target = 0;
    this.lastDrawn = -1;
    this.progress = 0;
    this.resize();
  }

  Scrub.prototype.resize = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, NOCTIS.dprCap);
    var w = this.canvas.clientWidth || window.innerWidth;
    var h = this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.dpr = dpr;
    this.lastDrawn = -1;
  };

  Scrub.prototype.tick = function () {
    var rect = this.wrapper.getBoundingClientRect();
    var scrollable = this.wrapper.offsetHeight - window.innerHeight;
    var p = scrollable > 0 ? -rect.top / scrollable : 0;
    this.progress = Math.max(0, Math.min(1, p));
    this.target = Math.round(this.progress * (this.data.count - 1));
    this.current += (this.target - this.current) * NOCTIS.frameLerp;
    if (Math.abs(this.target - this.current) < 0.05) this.current = this.target;
    var frame = Math.round(this.current);
    if (frame !== this.lastDrawn) {
      this.draw(frame);
      this.lastDrawn = frame;
    }
  };

  Scrub.prototype.draw = function (frame) {
    var d = this.data, img = null;
    if (d.loaded[frame]) img = d.imgs[frame];
    else {
      // nearest loaded frame
      for (var off = 1; off < d.count; off++) {
        var a = frame - off, b = frame + off;
        if (a >= 0 && d.loaded[a]) { img = d.imgs[a]; break; }
        if (b < d.count && d.loaded[b]) { img = d.imgs[b]; break; }
      }
    }
    if (!img) return;
    var cw = this.canvas.width, ch = this.canvas.height;
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var ctx = this.ctx;
    ctx.fillStyle = '#07080A';
    ctx.fillRect(0, 0, cw, ch);
    var landscape = cw >= ch; // cover on landscape, contain on portrait
    var scale = landscape ? Math.max(cw / iw, ch / ih) : Math.min(cw / iw, ch / ih);
    var dw = iw * scale, dh = ih * scale;
    var dx = (cw - dw) / 2;
    var dy = landscape ? (ch - dh) / 2 : (ch - dh) / 2; // vertically centred either way
    ctx.drawImage(img, dx, dy, dw, dh);
  };


  /* ScrollCam shim: same surface the rest of the page expects (tick / progress / resize),
     backed by the shared engine instead of this site's own frame store. */
  function makeScrub(wrapper, canvas, manifestUrl, opts) {
    var o = { zoom: 1.04 };
    if (opts) for (var k in opts) o[k] = opts[k];
    var seq = ScrollCam.seq(canvas, manifestUrl, o);
    return {
      seq: seq,
      progress: 0,
      tick: function () {
        var scrollable = wrapper.offsetHeight - window.innerHeight;
        var rect = wrapper.getBoundingClientRect();
        this.progress = scrollable > 0 ? Math.max(0, Math.min(1, -rect.top / scrollable)) : 0;
        seq.setProgress(this.progress);
      },
      resize: function () { seq.dirty = true; seq.draw(seq.pos); },
      draw: function (p) { seq.setProgress(p || 0); }
    };
  }

  /* ---------------- boot ---------------- */

  var heroSet = NOCTIS.frameSets.hero;
  var disSet = NOCTIS.frameSets.dismantle;

  var heroWrapper = document.getElementById('hero');
  var disWrapper = document.getElementById('dismantle');
  heroWrapper.style.height = NOCTIS.sections.hero.heightVh + 'vh';
  disWrapper.style.height = NOCTIS.sections.dismantle.heightVh + 'vh';

  var heroScrub = null, disScrub = null;

  /* preloader */
  var pre = document.getElementById('preloader');
  var preLine = document.getElementById('preLine');
  var preCount = document.getElementById('preCount');
  var fakeP = 0;

  var preTimer = setInterval(function () {
    fakeP = Math.min(fakeP + 3, 95);
    preCount.textContent = String(fakeP).padStart(3, '0');
    preLine.style.width = fakeP + '%';
  }, 50);

  function finishPreload() {
    clearInterval(preTimer);
    preCount.textContent = '100';
    preLine.style.width = '100%';
    pre.classList.add('flash');
    setTimeout(function () {
      pre.classList.add('done');
      var wake = document.getElementById('ch-wake');
      if (wake) wake.classList.add('revealed');
    }, 300);
  }

  /* The loader is a brand frame, not a wait for the film. It lifts as soon as the hero
     photograph is decoded, so the counter never sits at 095 behind a frame that has already
     drawn. The floor keeps the wordmark from flashing; the ceiling keeps it from hanging. */
  function whenPosterReady(cb) {
    var t0 = Date.now(), done = false;
    function go() { if (done) return; done = true; cb(); }
    setTimeout(go, 2600);
    var img = document.getElementById('heroPosterImg');
    function ready() { setTimeout(go, Math.max(0, 380 - (Date.now() - t0))); }
    if (img && img.decode) img.decode().then(ready, ready);
    else if (img) { if (img.complete) ready(); else img.addEventListener('load', ready); }
  }

  if (REDUCED) {
    /* Reduced motion shows one still per film and nothing else. It used to load all 574
       frames to draw two of them, which made this the heaviest path on the page. */
    heroScrub = makeScrub(heroWrapper, document.getElementById('heroCanvas'), 'assets/frames/hero/manifest.json', { still: 0.34 });
    whenPosterReady(finishPreload);
    disScrub = makeScrub(disWrapper, document.getElementById('disCanvas'), 'assets/frames/dismantle/manifest.json', { still: 1 });
    buildStatic();
  } else {
    /* The film starts only once the poster has painted. Its opening ring is about forty frame
       requests, and on a slow line they were queueing ahead of the one photograph the visitor
       is actually looking at, leaving the loader on a blank field. */
    whenPosterReady(function () {
      finishPreload();
      heroScrub = makeScrub(heroWrapper, document.getElementById('heroCanvas'), 'assets/frames/hero/manifest.json');
      /* size the canvas before its first frame lands, so the first photograph drawn is already
         the phone crop: no wide frame that re-crops a moment later */
      heroScrub.resize();
      requestAnimationFrame(function () { heroScrub.resize(); });
      setTimeout(function () {
        disScrub = makeScrub(disWrapper, document.getElementById('disCanvas'), 'assets/frames/dismantle/manifest.json');
      }, 2500);
    });
  }

  function buildStatic() {}

  /* ---------------- HUD + chapters + callouts ---------------- */

  var chapters = NOCTIS.heroChapters.map(function (c) {
    return { el: document.getElementById(c.id), range: c.range, revealed: false };
  });
  var hudChapter = document.getElementById('hudChapter');
  var hudSpeed = document.getElementById('hudSpeed');
  var hudDist = document.getElementById('hudDist');
  var heroProgressEl = document.getElementById('heroProgress');
  var disProgressEl = document.getElementById('disProgress');
  var heroCanvasEl = document.getElementById('heroCanvas');

  var calloutEls = [];
  (function buildCallouts() {
    var box = document.getElementById('callouts');
    NOCTIS.callouts.forEach(function (c) {
      var el = document.createElement('div');
      el.className = 'callout ' + c.side;
      el.style.left = c.x + '%';
      el.style.top = c.y + '%';
      el.innerHTML = '<div class="dot"></div><div class="line"></div>' +
        '<div class="cl-label mono">' + c.label + '</div>' +
        '<div class="cl-text">' + c.text + '</div>';
      box.appendChild(el);
      calloutEls.push({ el: el, at: c.at });
    });
  })();

  /* statement words */
  var stmt = document.getElementById('statementLine');
  var words = stmt.textContent.trim().split(/\s+/);
  stmt.innerHTML = words.map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
  var wordEls = stmt.querySelectorAll('.w');
  var stmtSection = document.getElementById('statement');

  /* lineup */
  (function buildLineup() {
    var box = document.getElementById('slides');
    /* the cards are in the HTML so a scriptless visitor gets them; build only if absent */
    if (!box.children.length) NOCTIS.lineup.forEach(function (m, idx) {
      var b = document.createElement('button');
      b.className = 'slide' + (idx === 0 ? ' open' : '');
      b.setAttribute('aria-expanded', idx === 0 ? 'true' : 'false');
      b.setAttribute('data-cursor', idx === 0 ? 'CONFIGURE' : 'OPEN');
      var specs = m.specs.filter(Boolean).map(function (s) { return '<span>' + s + '</span>'; }).join('');
      var swatches = m.colors.map(function (c, i) {
        return '<span class="swatch' + (i === 0 ? ' active' : '') + '" style="--c:' + c + '"></span>';
      }).join('');
      b.innerHTML =
        '<span class="s-num mono">' + m.num + '</span>' +
        '<span class="s-vert mono">' + m.name + '</span>' +
        '<img src="' + m.img + '" alt="NOCTIS ' + m.name + '" loading="lazy">' +
        '<div class="s-detail">' +
          '<div class="s-name">' + m.name + '</div>' +
          '<p class="s-line">' + m.line + '</p>' +
          '<div class="s-specs mono">' + specs + '</div>' +
          '<div class="s-colors">' + swatches + '</div>' +
          '<button class="s-config" data-cursor="CONFIGURE">Configure →</button>' +
        '</div>';
      box.appendChild(b);
    });

    var slides = Array.prototype.slice.call(box.children);
    var hoverTimer = null;
    function open(slide) {
      slides.forEach(function (s) {
        var on = s === slide;
        s.classList.toggle('open', on);
        s.setAttribute('aria-expanded', on ? 'true' : 'false');
        s.setAttribute('data-cursor', on ? 'CONFIGURE' : 'OPEN');
      });
    }
    slides.forEach(function (s, i) {
      s.addEventListener('mouseenter', function () {
        if (window.matchMedia('(pointer: fine)').matches) {
          clearTimeout(hoverTimer);
          hoverTimer = setTimeout(function () { open(s); }, 80);
        }
      });
      s.addEventListener('click', function (e) {
        if (e.target.classList.contains('s-config')) return;
        open(s);
      });
      s.addEventListener('focus', function () { open(s); });
      s.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); var n = slides[(i + 1) % slides.length]; n.focus(); open(n); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); var p = slides[(i - 1 + slides.length) % slides.length]; p.focus(); open(p); }
      });
    });
  })();

  /* reveal line masks when sections enter view */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) en.target.classList.add('revealed');
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('#statement .display, #dismantle .section-title, #lineup .display, #reserve .display').forEach(function (el) {
    io.observe(el);
  });

  /* nav hide on scroll down */
  var nav = document.getElementById('nav');
  var lastY = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (y > lastY && y > 200) nav.classList.add('hidden');
    else nav.classList.remove('hidden');
    lastY = y;
  }, { passive: true });

  /* ---------------- grain ---------------- */
  (function grain() {
    if (REDUCED) return;
    var c = document.getElementById('grain');
    var ctx = c.getContext('2d');
    var tile = document.createElement('canvas');
    tile.width = tile.height = 128;
    var tctx = tile.getContext('2d');
    var imgData = tctx.createImageData(128, 128);
    for (var i = 0; i < imgData.data.length; i += 4) {
      var v = Math.random() * 255;
      imgData.data[i] = imgData.data[i + 1] = imgData.data[i + 2] = v;
      imgData.data[i + 3] = 255;
    }
    tctx.putImageData(imgData, 0, 0);
    function size() { c.width = window.innerWidth; c.height = window.innerHeight; }
    size();
    window.addEventListener('resize', size);
    var last = 0, running = false;
    function shift(t) {
      if (document.hidden) { running = false; return; }
      if (t - last > 125) {
        last = t;
        ctx.clearRect(0, 0, c.width, c.height);
        var ox = Math.floor(Math.random() * 128), oy = Math.floor(Math.random() * 128);
        for (var x = -ox; x < c.width; x += 128)
          for (var y = -oy; y < c.height; y += 128)
            ctx.drawImage(tile, x, y);
      }
      requestAnimationFrame(shift);
    }
    function startGrain() { if (!running) { running = true; requestAnimationFrame(shift); } }
    document.addEventListener('visibilitychange', startGrain);
    startGrain();
  })();

  /* ---------------- custom cursor ---------------- */
  (function cursor() {
    if (REDUCED || !window.matchMedia('(pointer: fine)').matches) return;
    document.body.classList.add('cursor-on');
    var cur = document.getElementById('cursor');
    var ring = document.createElement('div');
    ring.className = 'cur-ring';
    cur.appendChild(ring);
    var label = cur.querySelector('.cur-label');
    var mx = -100, my = -100, cx = -100, cy = -100;
    document.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; });
    document.addEventListener('mousedown', function () { cur.classList.add('down'); setTimeout(function () { cur.classList.remove('down'); }, 120); });
    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('[data-cursor], a, button');
      if (t) {
        cur.classList.add('bar');
        label.textContent = t.getAttribute('data-cursor') || 'VIEW';
      } else {
        cur.classList.remove('bar');
      }
    });
    (function loop() {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
      requestAnimationFrame(loop);
    })();
  })();

  /* ---------------- main loop ---------------- */

  var posterHidden = false;

  function tickAll() {
    if (!REDUCED) {
      if (heroScrub) {
        heroScrub.tick();
        var p = heroScrub.progress;
        if (heroScrub.seq.drew && !posterHidden) {
          posterHidden = true;
          var hp = document.getElementById('heroPoster');
          if (hp) hp.style.opacity = '0';
        }

        chapters.forEach(function (c, i) {
          var on = p >= c.range[0] && p <= c.range[1];
          if (on && !c.revealed) { c.el.classList.add('revealed'); c.revealed = true; }
          c.el.classList.toggle('on', on);
          if (on && hudChapter) hudChapter.textContent = '0' + (i + 1);
        });

        if (hudSpeed) hudSpeed.textContent = String(Math.round(p * NOCTIS.hud.speedMax)).padStart(3, '0');
        if (hudDist) hudDist.textContent = (p * NOCTIS.hud.distanceMax).toFixed(1);
        if (heroProgressEl) heroProgressEl.style.width = (p * 100) + '%';

        // fade canvas to black over last 5%
        if (p > NOCTIS.heroFadeOutAt) {
          var f = (p - NOCTIS.heroFadeOutAt) / (1 - NOCTIS.heroFadeOutAt);
          heroCanvasEl.style.opacity = String(1 - f);
        } else {
          heroCanvasEl.style.opacity = '1';
        }
      }

      if (disScrub) {
        disScrub.tick();
        var dp = disScrub.progress;
        calloutEls.forEach(function (c) { c.el.classList.toggle('on', dp >= c.at); });
        if (disProgressEl) disProgressEl.style.width = (dp * 100) + '%';
      }

      // statement word reveal
      var sr = stmtSection.getBoundingClientRect();
      var sp = 1 - Math.max(0, Math.min(1, (sr.top + sr.height * 0.2) / (window.innerHeight * 0.9)));
      var n = Math.floor(sp * wordEls.length * 1.2);
      wordEls.forEach(function (w, i) { w.style.opacity = i < n ? '1' : '0.15'; });
    }
    requestAnimationFrame(tickAll);
  }
  requestAnimationFrame(tickAll);

  /* resize */
  var rTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(rTimer);
    rTimer = setTimeout(function () {
      if (heroScrub) heroScrub.resize();
      if (disScrub) disScrub.resize();
    }, 150);
  });

})();
