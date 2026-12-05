/* UMAMI らーめん — scroll choreography (original code)
   Everything cinematic is scrubbed by scroll and reversible. */
(() => {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => [...(c || document).querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1); // progress within window
  const isMobile = matchMedia('(max-width: 900px)').matches;

  /* ---------- progress bar + header hide ---------- */
  const bar = $('#progressBar'), head = $('#siteHead');
  let lastY = 0;
  addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (scrollY / max * 100) + '%';
    const y = scrollY;
    head.classList.toggle('is-hidden', y > 140 && y > lastY && !head.classList.contains('nav-open'));
    lastY = y;
  }, { passive: true });

  const toggle = $('#navToggle');
  toggle.addEventListener('click', () => {
    const open = head.classList.toggle('nav-open');
    toggle.textContent = open ? 'CLOSE' : 'MENU';
    toggle.setAttribute('aria-expanded', open);
  });
  $$('.site-nav a').forEach(a => a.addEventListener('click', () => head.classList.remove('nav-open')));

  function prog(el) {
    const r = el.getBoundingClientRect();
    const total = r.height - innerHeight;
    return total <= 0 ? 0 : clamp(-r.top / total, 0, 1);
  }

  /* ---------- frame-sequence scrub engine ---------- */
  function makeScrub(canvasId, base, mobBase, count, reverse) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    const images = new Array(count + 1);
    let current = 1, target = 1;
    const path = i => (isMobile ? mobBase : base) + 'frame_' + String(i).padStart(4, '0') + '.webp';
    function load(i) {
      if (i < 1 || i > count || images[i]) return;
      const im = new Image();
      im.src = path(i);
      im.onload = () => { if (Math.round(current) === i) draw(); };
      images[i] = im;
    }
    function draw() {
      const i = clamp(Math.round(current), 1, count);
      const im = images[i];
      if (!im || !im.complete || !im.naturalWidth) return;
      const cw = canvas.width, ch = canvas.height;
      const s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
      const w = im.naturalWidth * s, h = im.naturalHeight * s;
      ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
    }
    function size() {
      const r = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = r.width * dpr;
      canvas.height = r.height * dpr;
      draw();
    }
    addEventListener('resize', size);
    size();
    for (let i = 1; i <= 20; i++) load(i);
    return {
      setProgress(p) {
        const f = reverse ? 1 + (1 - p) * (count - 1) : 1 + p * (count - 1);
        target = f;
        const c = Math.round(f);
        for (let i = c - 12; i <= c + 12; i++) load(i);
      },
      step() {
        current += (target - current) * 0.15;
        if (Math.abs(target - current) < 0.05) current = target;
        draw();
      },
      frame() { return clamp(Math.round(current), 1, count); }
    };
  }

  const chef = makeScrub('chefCanvas', 'assets/frames/chef/', 'assets/frames/chef-mobile/', 95, false);
  const steam = makeScrub('steamCanvas', 'assets/frames/steam/', 'assets/frames/steam-mobile/', 95, false);
  /* ---------- THE SPLASH: layered explode + suspension ---------- */
  const exField = $('#exField'), exBowl = $('#exBowl'), exFlash = $('#exFlash');
  const exItems = [
    { sel: '.ex-i1', x: 0,   y: -34, s: 1.25, r: -5,  b: 4,   start: 0.06, dur: 0.24 },
    { sel: '.ex-i2', x: -23, y: -24, s: 1.0,  r: -18, b: 1.5, start: 0.09, dur: 0.22 },
    { sel: '.ex-i3', x: 21,  y: -31, s: 1.1,  r: 14,  b: 3,   start: 0.11, dur: 0.22 },
    { sel: '.ex-i4', x: -27, y: -9,  s: 0.9,  r: -24, b: 1,   start: 0.13, dur: 0.22 },
    { sel: '.ex-i5', x: 9,   y: -17, s: 0.7,  r: 30,  b: 0.5, start: 0.15, dur: 0.22 },
    { sel: '.ex-i6', x: 15,  y: -7,  s: 0.85, r: 8,   b: 1,   start: 0.17, dur: 0.22 },
    { sel: '.ex-i7', x: 27,  y: -15, s: 0.8,  r: 20,  b: 2.5, start: 0.19, dur: 0.22 },
    { sel: '.ex-i8', x: -9,  y: -39, s: 0.6,  r: 40,  b: 0,   start: 0.21, dur: 0.22 },
  ].map((c, i) => ({ ...c, el: $(c.sel), phase: i * 1.7 }));

  /* ---------- element handles ---------- */
  const heroStage = $('#hero'), steamStage = $('#steam'), explodeStage = $('#explode');
  const lTitle = $('#lTitle'), lColL = $('#lColL'), lColR = $('#lColR'),
        lFoot = $('#lFoot'), lTicker = $('#lTicker'),
        lSpec = $('#lSpec'), lWorlds = $('#lWorlds'), lFlags = $('#lFlags'),
        worldsWords = $$('.worlds-head .w'), worldsSub = $('.worlds-sub'),
        tempEl = $('#tempCount'), specRows = $$('#specTable tr'),
        lSteam = $('#lSteam'), explodeFrame = $('#explodeFrame');
  const exHud = $('#lExplode');

  const easeOut = t => 1 - Math.pow(1 - t, 3);

  function slide(el, t, fromX, fromY) {
    const e = easeOut(t);
    el.style.opacity = e;
    el.style.transform = `translate(${fromX * (1 - e)}vw, ${fromY * (1 - e)}vh)` + (el.id === 'lSpec' || el.id === 'lWorlds' || el.id === 'lTare' ? ' translateY(-50%)' : '');
  }

  /* ---------- simmer ---------- */
  const simmerStage = $('#simmer'), lTare = $('#lTare'), simmerVert = $('#simmerVert');
  const simmerVideo = $('#simmerVideo');
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { simmerVideo.play().catch(() => {}); } else { simmerVideo.pause(); }
  }), { threshold: 0.15 }).observe(simmerVideo);

  /* ---------- stats counters ---------- */
  const statsSec = $('#stats'), statNums = $$('.stat-num');

  /* ---------- main loop ---------- */
  function frame() {
    // STAGE 1: hero sequence
    let r = heroStage.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const p = prog(heroStage);
      chef.setProgress(p);

      const tTitle = seg(p, 0.02, 0.16);
      lTitle.style.opacity = 1 - easeOut(tTitle);
      lTitle.style.transform = `translateX(${-14 * easeOut(tTitle)}vw)`;
      const tCols = seg(p, 0.0, 0.12);
      lColL.style.opacity = lColR.style.opacity = 1 - tCols;
      lFoot.style.opacity = 1 - seg(p, 0.0, 0.1);
      lTicker.style.opacity = 1 - seg(p, 0.86, 0.98);

      slide(lSpec, seg(p, 0.18, 0.36), -34, 0);
      tempEl.textContent = Math.round(52 + 40 * easeOut(seg(p, 0.22, 0.48))) + '°C';
      specRows.forEach((tr, i) => {
        const t = seg(p, 0.30 + i * 0.028, 0.38 + i * 0.028);
        tr.style.opacity = t;
        tr.style.transform = `translateX(${-16 * (1 - easeOut(t))}px)`;
      });

      worldsWords.forEach((w, i) => {
        slide(w, seg(p, 0.40 + i * 0.055, 0.52 + i * 0.055), 22, 0);
      });
      slide(lFlags, seg(p, 0.62, 0.74), 12, 0);
      lFlags.style.display = 'flex';
      slide(worldsSub, seg(p, 0.68, 0.82), 8, 0);
    }
    chef.step();

    // STAGE 2: steam
    r = steamStage.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const p = prog(steamStage);
      steam.setProgress(p);
      slide(lSteam, seg(p, 0.12, 0.4), 0, 26);
    }
    steam.step();

    // STAGE 3: THE SPLASH - bowl explode, items fly out and hang suspended
    r = explodeStage.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const p = prog(explodeStage);
      const tNow = performance.now() / 1000;
      // anticipation: bowl settles, glow builds
      const tb = easeOut(seg(p, 0.0, 0.06));
      const fly = easeOut(seg(p, 0.06, 0.45));
      exBowl.style.transform =
        `translate(-50%,-50%) translateY(${9 * fly}vh) scale(${(0.92 + 0.08 * tb) - 0.28 * fly})`;
      exBowl.style.filter = `brightness(${1 - 0.45 * fly})`;
      // burst flash
      const fIn = easeOut(seg(p, 0.06, 0.12));
      exFlash.style.opacity = fIn * (1 - seg(p, 0.12, 0.3));
      // items
      let airborne = 0;
      for (const it of exItems) {
        const t = seg(p, it.start, it.start + it.dur);
        const e = easeOut(t);
        const settled = seg(p, it.start + it.dur, Math.min(it.start + it.dur + 0.12, 1));
        const drift = 1 + 0.08 * seg(p, it.start + it.dur, 0.78);
        const floatY = Math.sin(tNow * 1.4 + it.phase) * 5 * settled;
        const floatX = Math.cos(tNow * 1.1 + it.phase) * 2.5 * settled;
        if (t >= 1) airborne++;
        const X = it.x * innerWidth / 100 * e * drift + floatX;
        const Y = it.y * innerHeight / 100 * e * drift + floatY;
        const S = (0.15 + (it.s - 0.15) * e) * drift;
        it.el.style.opacity = Math.min(1, t * 3);
        it.el.style.transform =
          `translate(-50%,-50%) translate(${X}px, ${Y}px) rotate(${it.r * e}deg) scale(${S})`;
        it.el.style.filter = `blur(${it.b * e}px)`;
      }
      explodeFrame.textContent = `${airborne}/8 AIRBORNE`;
      // exit: blur-dissolve into the next section
      const tx = seg(p, 0.8, 0.97);
      exField.style.filter = tx > 0 ? `blur(${26 * tx}px)` : '';
      exField.style.opacity = 1 - tx;
      exField.style.transform = tx > 0 ? `scale(${1 + 0.12 * tx})` : '';
      exHud.style.opacity = 1 - seg(p, 0.8, 0.9);
    }

    // SIMMER stage
    r = simmerStage.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const p = prog(simmerStage);
      slide(lTare, seg(p, 0.04, 0.3), -30, 0);
      simmerVert.textContent = Math.round(easeOut(p) * 98);
      simmerVert.style.opacity = 0.35 + 0.65 * p;
    }

    // STATS band
    r = statsSec.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const p = prog(statsSec);
      statNums.forEach((n, i) => {
        const t = easeOut(seg(p, i * 0.1, 0.55 + i * 0.1));
        n.textContent = Math.round(+n.dataset.to * t) + n.dataset.suffix;
        n.style.opacity = 0.15 + 0.85 * t;
      });
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- menu cards reveal ---------- */
  const cardsIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      const kids = $$('.menu-card', e.target);
      kids.forEach((c, i) => setTimeout(() => {
        c.style.transition = 'transform .8s cubic-bezier(.2,.8,.2,1), opacity .8s';
        c.style.transform = 'none'; c.style.opacity = 1;
      }, i * 140));
      cardsIO.unobserve(e.target);
    }
  }), { threshold: 0.2 });
  const menuCards = $('#menuCards');
  $$('.menu-card').forEach(c => { c.style.opacity = 0; c.style.transform = 'translateY(60px)'; });
  cardsIO.observe(menuCards);

  /* ---------- ingredients grid reveal ---------- */
  const ingIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      $$('figure', e.target).forEach((f, i) => setTimeout(() => {
        f.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1), opacity .7s';
        f.style.transform = 'none'; f.style.opacity = 1;
      }, i * 90));
      ingIO.unobserve(e.target);
    }
  }), { threshold: 0.15 });
  const ingGrid = $('#ingGrid');
  $$('figure', ingGrid).forEach(f => { f.style.opacity = 0; f.style.transform = 'translateY(40px) scale(.94)'; });
  ingIO.observe(ingGrid);

  /* ---------- craft horizontal scrub ---------- */
  const craft = $('#craft'), track = $('#craftTrack');
  function craftShift() {
    if (isMobile) return;
    const r = craft.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = prog(craft);
    const max = track.scrollWidth - innerWidth;
    track.style.transform = 'translateX(' + (-p * Math.max(0, max)) + 'px)';
  }
  addEventListener('scroll', craftShift, { passive: true });
  addEventListener('resize', craftShift);

  /* ---------- story strip drift ---------- */
  const story = $('#story'), strip = $('#storyStrip');
  addEventListener('scroll', () => {
    const r = story.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const t = 1 - clamp(r.top / innerHeight, 0, 1);
    strip.style.transform = `translateX(${-t * 18}vw)`;
  }, { passive: true });

  /* ---------- title reveals (menu / story / order) ---------- */
  const titleIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.style.transition = 'transform .9s cubic-bezier(.2,.8,.2,1), opacity .9s';
    el.style.transform = 'none'; el.style.opacity = 1;
    titleIO.unobserve(el);
  }), { threshold: 0.4 });
  $$('.scrub-title, .scrub-title-jp').forEach(el => {
    el.style.opacity = 0; el.style.transform = 'translateY(50px)';
    titleIO.observe(el);
  });

  /* ---------- menu add buttons ---------- */
  $$('.btn-ghost[data-bowl]').forEach(b => {
    b.addEventListener('click', () => {
      const bowl = b.dataset.bowl.toUpperCase();
      $$('.bowl-opt').forEach(o => {
        const on = o.querySelector('span').textContent === bowl;
        o.classList.toggle('is-on', on);
        o.setAttribute('aria-checked', on);
      });
      updateTotal();
      b.classList.add('added');
      b.textContent = 'ADDED ✓';
      setTimeout(() => { b.classList.remove('added'); b.textContent = 'ADD TO ORDER'; }, 1600);
      document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ---------- order configurator ---------- */
  const dates = $('#dateOpts');
  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const now = new Date();
  for (let d = 1; d <= 7; d++) {
    const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
    const btn = document.createElement('button');
    btn.className = 'date-opt' + (d === 1 ? ' is-on' : '');
    btn.innerHTML = '<small>' + dayNames[t.getDay()] + '</small>' + t.getDate();
    btn.addEventListener('click', () => {
      $$('.date-opt').forEach(o => o.classList.remove('is-on'));
      btn.classList.add('is-on');
    });
    dates.appendChild(btn);
  }

  let guests = 2;
  const gCount = $('#guestCount');
  $('#guestMinus').addEventListener('click', () => { guests = Math.max(1, guests - 1); renderGuests(); });
  $('#guestPlus').addEventListener('click', () => { guests = Math.min(8, guests + 1); renderGuests(); });
  function renderGuests() {
    gCount.textContent = guests + (guests === 1 ? ' GUEST' : ' GUESTS');
    updateTotal();
  }

  $$('.bowl-opt').forEach(o => {
    o.addEventListener('click', () => {
      $$('.bowl-opt').forEach(x => {
        x.classList.toggle('is-on', x === o);
        x.setAttribute('aria-checked', x === o);
      });
      updateTotal();
    });
  });

  function updateTotal() {
    const price = +($('.bowl-opt.is-on').dataset.price || 0);
    $('#orderTotal').textContent = '₹ ' + (price * guests).toLocaleString('en-IN');
  }
  updateTotal();

  $('#placeOrder').addEventListener('click', () => {
    const done = $('#orderDone');
    done.hidden = false;
  });
})();
