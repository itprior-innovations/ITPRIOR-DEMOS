/* UMAMI らーめん — scroll choreography (original code) */
(() => {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const isMobile = matchMedia('(max-width: 900px)').matches;

  /* ---------- progress bar + header hide ---------- */
  const bar = $('#progressBar');
  const head = $('#siteHead');
  let lastY = 0;
  addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (scrollY / max * 100) + '%';
    const y = scrollY;
    head.classList.toggle('is-hidden', y > 140 && y > lastY && !head.classList.contains('nav-open'));
    lastY = y;
  }, { passive: true });

  /* ---------- mobile nav ---------- */
  const toggle = $('#navToggle');
  toggle.addEventListener('click', () => {
    const open = head.classList.toggle('nav-open');
    toggle.textContent = open ? 'CLOSE' : 'MENU';
    toggle.setAttribute('aria-expanded', open);
  });
  document.querySelectorAll('.site-nav a').forEach(a =>
    a.addEventListener('click', () => head.classList.remove('nav-open')));

  /* ---------- helper: section scroll progress (0..1) ---------- */
  function progress(el) {
    const r = el.getBoundingClientRect();
    const total = r.height - innerHeight;
    return total <= 0 ? 0 : clamp(-r.top / total, 0, 1);
  }

  /* ---------- videos: play only in view ---------- */
  ['heroVideo', 'steamVideo', 'simmerVideo'].forEach(id => {
    const v = document.getElementById(id);
    if (!v) return;
    new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { v.play().catch(() => {}); } else { v.pause(); }
    }), { threshold: 0.15 }).observe(v);
  });

  /* ---------- steam copy reveal ---------- */
  const steam = $('#steam');
  new IntersectionObserver(es => es.forEach(e =>
    steam.classList.toggle('in', e.isIntersecting)
  ), { threshold: 0.45 }).observe(steam);

  /* ---------- 02 DIVE: frame-sequence scrub ---------- */
  const FRAMES = 150;
  const framePath = i =>
    (isMobile ? 'assets/frames/assemble-mobile/' : 'assets/frames/assemble/') +
    'frame_' + String(i).padStart(4, '0') + '.webp';

  const canvas = $('#diveCanvas');
  const ctx = canvas.getContext('2d');
  const images = new Array(FRAMES + 1);
  let loaded = 0, current = 0, target = 0, raf = null;

  function loadFrame(i) {
    if (i < 1 || i > FRAMES || images[i]) return;
    const im = new Image();
    im.src = framePath(i);
    im.onload = () => { loaded++; if (Math.round(target) === i) draw(i); };
    images[i] = im;
  }
  function draw(i) {
    const im = images[i];
    if (!im || !im.complete || !im.naturalWidth) return;
    const cw = canvas.width, ch = canvas.height;
    const s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
    $('#diveHudR').textContent = 'FRAME ' + String(i).padStart(3, '0') + '/' + FRAMES;
  }
  function sizeCanvas() {
    const r = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = r.width * dpr;
    canvas.height = r.height * dpr;
    draw(Math.round(current) || 1);
  }
  function tickDive() {
    // ease toward target (the NOCTIS-style 0.15 ease)
    current += (target - current) * 0.15;
    if (Math.abs(target - current) < 0.05) current = target;
    draw(Math.round(current) || 1);
    if (current !== target) raf = requestAnimationFrame(tickDive);
    else raf = null;
  }

  const dive = $('#dive');
  const preloadRadius = 14;
  addEventListener('scroll', () => {
    const r = dive.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    target = 1 + progress(dive) * (FRAMES - 1);
    const c = Math.round(target);
    for (let i = c - preloadRadius; i <= c + preloadRadius; i++) loadFrame(i);
    if (!raf) raf = requestAnimationFrame(tickDive);
  }, { passive: true });
  addEventListener('resize', sizeCanvas);
  sizeCanvas();
  for (let i = 1; i <= 24; i++) loadFrame(i);

  /* ---------- 04 SIMMER: ghost stat swap by scroll ---------- */
  const simmer = $('#simmer');
  const big = $('#simmerBig');
  const cap = $('#simmerCap');
  const stats = [
    ['9H', 'BONES UNDER ROLLING HEAT'],
    ['46°', 'HELM POSITION — CONSTANT WATCH'],
    ['45S', 'FROM LADLE TO TABLE']
  ];
  let statIdx = 0;
  addEventListener('scroll', () => {
    const r = simmer.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const i = Math.min(2, Math.floor(progress(simmer) * 3));
    if (i !== statIdx) {
      statIdx = i;
      big.classList.add('swap');
      setTimeout(() => {
        big.textContent = stats[i][0];
        cap.textContent = stats[i][1];
        big.classList.remove('swap');
      }, 300);
    }
  }, { passive: true });

  /* ---------- 06 CRAFT: vertical scroll -> horizontal track ---------- */
  const craft = $('#craft');
  const track = $('#craftTrack');
  function craftShift() {
    if (isMobile) return; // native swipe on mobile
    const r = craft.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = progress(craft);
    const max = track.scrollWidth - innerWidth;
    track.style.transform = 'translateX(' + (-p * Math.max(0, max)) + 'px)';
  }
  addEventListener('scroll', craftShift, { passive: true });
  addEventListener('resize', craftShift);

  /* ---------- menu add buttons ---------- */
  document.querySelectorAll('.btn-ghost[data-bowl]').forEach(b => {
    b.addEventListener('click', () => {
      const bowl = b.dataset.bowl.toUpperCase();
      document.querySelectorAll('.bowl-opt').forEach(o => {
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
      document.querySelectorAll('.date-opt').forEach(o => o.classList.remove('is-on'));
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

  document.querySelectorAll('.bowl-opt').forEach(o => {
    o.addEventListener('click', () => {
      document.querySelectorAll('.bowl-opt').forEach(x => {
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
    done.textContent = '✓ ORDER NOTED — THIS IS A DESIGN DEMO, NO REAL ORDER WAS PLACED.';
  });
})();
