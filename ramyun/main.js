/* RAMYUN by Just Thai — scroll choreography (original code)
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
  function makeScrub(canvasId, base, mobBase, count, reverse, onProgress) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    const loadingEl = document.getElementById(canvasId + 'Loading');
    const images = new Array(count + 1);
    let current = 1, target = 1;
    const path = i => (isMobile ? mobBase : base) + 'frame_' + String(i).padStart(4, '0') + '.webp';
    let loadedCount = 0;
    function load(i) {
      if (i < 1 || i > count || images[i]) return;
      const im = new Image();
      im.src = path(i);
      im.onload = () => { loadedCount++; if (onProgress) onProgress(loadedCount / count); if (Math.round(current) === i) draw(); };
      im.onerror = () => { loadedCount++; if (onProgress) onProgress(loadedCount / count); };
      images[i] = im;
    }
    function draw() {
      const i = clamp(Math.round(current), 1, count);
      let im = images[i];
      let exact = im && im.complete && im.naturalWidth;
      if (!exact) {
        // keep the nearest loaded frame on screen - never a blank canvas
        im = null;
        for (let d = 1; d < count && !im; d++) {
          const a = images[i - d], b = images[i + d];
          if (a && a.complete && a.naturalWidth) im = a;
          else if (b && b.complete && b.naturalWidth) im = b;
        }
      }
      if (loadingEl) loadingEl.classList.toggle('show', !exact);
      if (!im) return;
      const cw = canvas.width, ch = canvas.height;
      const imgA = im.naturalWidth / im.naturalHeight, cA = cw / ch;
      if (cA > imgA * 1.02) {
        // wide/short viewport: fit full frame height - no top/bottom crop; soft blurred backdrop fills the sides
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, cw, ch);
        ctx.save();
        ctx.filter = 'blur(48px) brightness(0.55)';
        const bs = Math.max(cw / im.naturalWidth, ch / im.naturalHeight) * 1.06;
        const bw = im.naturalWidth * bs, bh = im.naturalHeight * bs;
        ctx.drawImage(im, (cw - bw) / 2, (ch - bh) / 2, bw, bh);
        ctx.restore();
        const s = Math.min(cw / im.naturalWidth, ch / im.naturalHeight);
        const w = im.naturalWidth * s, h = im.naturalHeight * s;
        ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
      } else {
        const s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
        const w = im.naturalWidth * s, h = im.naturalHeight * s;
        ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
      }
    }
    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = canvas.parentElement.clientWidth * dpr;
      canvas.height = canvas.parentElement.clientHeight * dpr;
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
      frame() { return clamp(Math.round(current), 1, count); },
      loadAll() { for (let i = 1; i <= count; i++) load(i); }
    };
  }

  /* ---------- WhatsApp float: placeholder number, swap in one line when the client sends it ---------- */
  const WHATSAPP_NUMBER = '910000000000'; // PLACEHOLDER — replace with the business WhatsApp number (country code + digits only)
  const waFloat = document.getElementById('waFloat');
  if (waFloat) {
    waFloat.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent('Hi Ramyun! I would like to place an order.');
  }

  /* ---------- stale anchors (#explode / #steam from older builds): strip, never bypass the loader ---------- */
  if (location.hash && !document.querySelector(location.hash)) {
    history.replaceState(null, '', location.pathname + location.search);
    scrollTo(0, 0);
  }

  /* ---------- preloader: load the whole hero sequence behind the loader ---------- */
  const preloader = $('#preloader'), loaderBar = $('#loaderBar'), loaderPct = $('#loaderPct');
  document.body.classList.add('is-loading');
  let revealed = false;
  function reveal() {
    if (revealed) return;
    revealed = true;
    preloader.classList.add('done');
    document.body.classList.remove('is-loading');
  }
  const heroFramePct = $('#heroFramePct');
  function onHeroProgress(r) {
    loaderBar.style.width = (r * 100).toFixed(0) + '%';
    loaderPct.textContent = Math.round(r * 100) + '%';
    if (heroFramePct) heroFramePct.textContent = Math.round(r * 100) + '%';
    if (r >= 0.99) setTimeout(reveal, 350);
    // slow connections: enter once half the sequence is in; the rest streams behind the fallback frames
    if (r >= 0.5) setTimeout(() => { if (lastRatio >= 0.5) reveal(); }, 20000);
    lastRatio = r;
  }
  let lastRatio = 0;
  setTimeout(reveal, 45000); // safety: never trap the visitor

  const HERO_FRAMES = 347; // chef 95 + steam 95 + chopsticks lift 79 + explode 78
  const hero = makeScrub('heroCanvas', 'assets/frames/hero/', 'assets/frames/hero-mobile/', HERO_FRAMES, false, onHeroProgress);
  hero.loadAll();
  /* ---------- THE SPLASH: Veo explode clip, scrubbed by scroll ---------- */
  /* ---------- element handles ---------- */
  const heroStage = $('#hero');
  const heroVidWrap = $('#heroVidWrap'), lChop = $('#lChop'), heroSkip = $('#heroSkip');
  heroSkip.addEventListener('click', () => {
    window.scrollTo({ top: heroStage.offsetTop + heroStage.offsetHeight - innerHeight + 2, behavior: 'smooth' });
  });
  const lTitle = $('#lTitle'), lColL = $('#lColL'), lColR = $('#lColR'),
        lFoot = $('#lFoot'), lTicker = $('#lTicker'),
        lSpec = $('#lSpec'), lWorlds = $('#lWorlds'), lFlags = $('#lFlags'),
        worldsWords = $$('.worlds-head .w'), worldsSub = $('.worlds-sub'),
        tempEl = $('#tempCount'), specRows = $$('#specTable tr'),
        lSteam = $('#lSteam');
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
    // HERO: one continuous scrub - chef -> steam -> chopsticks lift -> explode
    // frames: chef 1-95 (p 0-.273) | steam 96-190 (.273-.546) | chop 191-270 (.546-.776) | explode 271-348 (.776-1)
    let r = heroStage.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const p = prog(heroStage);
      hero.setProgress(p);

      const tTitle = seg(p, 0.005, 0.044);
      lTitle.style.opacity = 1 - easeOut(tTitle);
      lTitle.style.transform = `translateX(${-14 * easeOut(tTitle)}vw)`;
      const tCols = seg(p, 0.0, 0.033);
      lColL.style.opacity = lColR.style.opacity = 1 - tCols;
      lFoot.style.opacity = 1 - seg(p, 0.0, 0.027);

      slide(lSpec, seg(p, 0.049, 0.098), -34, 0);
      tempEl.textContent = Math.round(52 + 40 * easeOut(seg(p, 0.06, 0.131))) + '°C';
      specRows.forEach((tr, i) => {
        const t = seg(p, 0.082 + i * 0.0076, 0.104 + i * 0.0076);
        tr.style.opacity = t;
        tr.style.transform = `translateX(${-16 * (1 - easeOut(t))}px)`;
      });

      worldsWords.forEach((w, i) => {
        slide(w, seg(p, 0.109 + i * 0.015, 0.142 + i * 0.015), 22, 0);
      });
      slide(lFlags, seg(p, 0.169, 0.202), 12, 0);
      lFlags.style.display = 'flex';
      slide(worldsSub, seg(p, 0.186, 0.224), 8, 0);

      // steam + chopsticks labels ride their footage segments (steam hands off to chop)
      slide(lSteam, seg(p, 0.30, 0.36), 0, 26);
      slide(lChop, seg(p, 0.60, 0.66), 0, 26);

      // the blow shrinks into view: wrapper scales down as the explode approaches
      const shrink = 1 - 0.2 * seg(p, 0.70, 0.82);
      // exit: blur-dissolve into the menu section
      const tx = seg(p, 0.94, 0.995);
      heroVidWrap.style.filter = tx > 0 ? `blur(${26 * tx}px)` : '';
      heroVidWrap.style.opacity = 1 - tx;
      heroVidWrap.style.transform = `scale(${shrink * (1 + 0.12 * tx)})`;

      // HUDs + persistent overlays fade with the dissolve
      const hudOut = 1 - seg(p, 0.93, 0.97);
      exHud.style.opacity = seg(p, 0.78, 0.82) * hudOut;
      lSteam.style.opacity *= (1 - seg(p, 0.55, 0.60));
      lChop.style.opacity *= (1 - seg(p, 0.72, 0.78));
      const persistOut = 1 - seg(p, 0.94, 0.99);
      lSpec.style.opacity *= clamp(1 - seg(p, 0.28, 0.34) + (isMobile ? 0 : seg(p, 0.74, 0.80)), 0, 1) * persistOut;
      lWorlds.style.opacity = (isMobile ? (1 - seg(p, 0.68, 0.76)) : 1) * persistOut;
      lTicker.style.opacity = persistOut;
      heroSkip.style.opacity = 1 - seg(p, 0.88, 0.93);
      heroSkip.style.pointerEvents = p > 0.88 ? 'none' : 'auto';
    }
    hero.step();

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
