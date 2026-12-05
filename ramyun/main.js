/* RAMYUN - scroll-scrubbed cinematic site engine (demo) */
(() => {
  const $ = s => document.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => innerWidth < 768;
  const frameUrl = (seq, i) => {
    const f = CONFIG.frames[seq];
    return (isMobile() ? f.mobilePath : f.path).replace('%04d', String(i + 1).padStart(4, '0'));
  };

  // ---------- frame store ----------
  const store = {
    hero: { images: [], loaded: [], count: CONFIG.frames.hero.count, current: 0, target: 0, lastDrawn: -1 },
    assemble: { images: [], loaded: [], count: CONFIG.frames.assemble.count, current: 0, target: 0, lastDrawn: -1 }
  };

  function loadRange(seq, from, to, onOne) {
    const st = store[seq];
    const jobs = [];
    for (let i = from; i < to && i < st.count; i++) {
      jobs.push(new Promise(res => {
        const img = new Image();
        img.src = frameUrl(seq, i);
        img.onload = () => img.decode().then(() => { st.images[i] = img; st.loaded[i] = true; onOne && onOne(); res(); }).catch(() => { st.images[i] = img; st.loaded[i] = true; onOne && onOne(); res(); });
        img.onerror = () => { st.loaded[i] = false; onOne && onOne(); res(); };
      }));
    }
    return Promise.all(jobs);
  }

  // ---------- canvases ----------
  const heroCanvas = $('#hero-canvas'), disCanvas = $('#assemble-canvas');

  function drawSeq(seq, canvas) {
    const st = store[seq];
    const idx = Math.round(st.current);
    if (idx === st.lastDrawn) return;
    st.lastDrawn = idx;
    // nearest loaded frame
    let img = st.images[idx];
    if (!img) {
      for (let d = 1; d < 12 && !img; d++) img = st.images[idx - d] || st.images[idx + d];
    }
    if (!img) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0B0706';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const iw = img.naturalWidth, ih = img.naturalHeight;
    let scale;
    if (canvas.width >= canvas.height) scale = Math.max(canvas.width / iw, canvas.height / ih); // cover on landscape
    else scale = canvas.width / iw; // contain (width-fit) on portrait, vertically centred
    const dw = iw * scale, dh = ih * scale;
    ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
  }

  // ---------- section heights ----------
  $('#hero').style.height = CONFIG.sections.hero.height;
  $('#anatomy').style.height = CONFIG.sections.assemble.height;

  // ---------- scroll progress ----------
  const progress = el => {
    const r = el.getBoundingClientRect();
    const total = el.offsetHeight - innerHeight;
    return total <= 0 ? 0 : Math.max(0, Math.min(1, -r.top / total));
  };

  const heroEl = $('#hero'), disEl = $('#anatomy');
  const chapters = [...document.querySelectorAll('.hero-chapter')];
  const hudChapter = $('#hud-chapter'), hudHours = $('#hud-hours'), hudTemp = $('#hud-temp');
  const heroProg = $('#hero-progress'), disProg = $('#assemble-progress');
  const calloutEls = [];

  // build callouts
  const calloutWrap = $('#callouts');
  CONFIG.callouts.forEach(c => {
    const d = document.createElement('div');
    d.className = 'callout mono';
    d.style.left = c.x + '%'; d.style.top = c.y + '%';
    d.innerHTML = `<div class="dot"></div><div class="line"></div><div class="k">${c.key}</div><div class="t">${c.text}</div>`;
    calloutWrap.appendChild(d);
    calloutEls.push({ el: d, at: c.at });
  });

  // statement words
  const stmt = $('#statement-line');
  stmt.innerHTML = stmt.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  const stmtWords = [...stmt.querySelectorAll('.w')];

  // ---------- nav hide/show ----------
  let lastY = 0;
  const nav = $('#nav');
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('hidden', y > lastY && y > 120);
    lastY = y;
  }, { passive: true });

  // ---------- statement + rises (IntersectionObserver) ----------
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('in', e.isIntersecting)), { threshold: 0.2 });
  document.querySelectorAll('.rise').forEach(el => io.observe(el));

  // ---------- grain ----------
  const grain = $('#grain');
  const gtx = grain.getContext('2d');
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  const ttx = tile.getContext('2d');
  const idata = ttx.createImageData(128, 128);
  for (let i = 0; i < idata.data.length; i += 4) { const v = Math.random() * 255; idata.data[i] = idata.data[i + 1] = idata.data[i + 2] = v; idata.data[i + 3] = 40; }
  ttx.putImageData(idata, 0, 0);
  function sizeGrain() { grain.width = innerWidth; grain.height = innerHeight; }
  sizeGrain();
  let lastShift = 0;
  function drawGrain(ts) {
    if (ts - lastShift > 125) {
      lastShift = ts;
      gtx.clearRect(0, 0, grain.width, grain.height);
      const ox = Math.floor(Math.random() * 128), oy = Math.floor(Math.random() * 128);
      for (let x = -ox; x < grain.width; x += 128) for (let y = -oy; y < grain.height; y += 128) gtx.drawImage(tile, x, y);
    }
  }

  // ---------- custom cursor ----------
  const cursor = $('#cursor'), cLabel = $('#cursor-label');
  let mx = -100, my = -100, cx = -100, cy = -100;
  if (matchMedia('(pointer: fine)').matches && !reduced) {
    document.body.classList.add('hide-cursor');
    cursor.classList.add('on');
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
    addEventListener('mousedown', () => { cursor.classList.add('down'); setTimeout(() => cursor.classList.remove('down'), 120); });
    document.querySelectorAll('a, button').forEach(el => {
      el.addEventListener('mouseenter', () => { cursor.classList.add('bar'); cLabel.textContent = el.dataset.cursor || 'VIEW'; });
      el.addEventListener('mouseleave', () => { cursor.classList.remove('bar'); cLabel.textContent = ''; });
    });
  }

  // ---------- main loop ----------
  function tick(ts) {
    if (!reduced) {
      // hero
      const hp = progress(heroEl);
      const hs = store.hero;
      hs.target = hp * (hs.count - 1);
      hs.current += (hs.target - hs.current) * 0.15;
      drawSeq('hero', heroCanvas);
      heroProg.style.width = (hp * 100) + '%';
      // chapters
      chapters.forEach((ch, i) => {
        const c = CONFIG.heroChapters[i];
        const on = hp >= c.from && hp <= c.to;
        const fadeIn = i === 0 ? 1 : Math.min(1, Math.max(0, (hp - c.from) / 0.03));
        const fadeOut = c.to >= 1 ? 1 : Math.min(1, Math.max(0, (c.to - hp) / 0.03));
        ch.style.opacity = on ? Math.min(fadeIn, fadeOut) : 0;
        ch.classList.toggle('on', on);
      });
      // HUD
      const active = CONFIG.heroChapters.findIndex(c => hp >= c.from - 0.06 && hp <= c.to);
      hudChapter.innerHTML = `0${active < 0 ? 1 : active + 1}<span class="tick"></span>/04`;
      hudHours.textContent = String(Math.round(hp * CONFIG.hud.hoursMax)).padStart(2, '0') + ' HR SIMMER';
      hudTemp.textContent = String(Math.round(CONFIG.hud.tempMin + hp * (CONFIG.hud.tempMax - CONFIG.hud.tempMin))).padStart(3, '0') + '\u00b0C';
      // fade canvas to black over last 5%
      heroCanvas.style.opacity = hp > 0.95 ? String(1 - (hp - 0.95) / 0.05) : '1';

      // assemble
      const dp = progress(disEl);
      const ds = store.assemble;
      ds.target = dp * (ds.count - 1);
      ds.current += (ds.target - ds.current) * 0.15;
      drawSeq('assemble', disCanvas);
      disProg.style.width = (dp * 100) + '%';
      calloutEls.forEach(c => c.el.classList.toggle('on', dp >= c.at));

      // statement word reveal
      const sr = $('#statement').getBoundingClientRect();
      const sp = Math.max(0, Math.min(1, (innerHeight * 0.75 - sr.top) / (innerHeight * 0.7)));
      stmtWords.forEach((w, i) => { w.style.opacity = i / stmtWords.length < sp ? 1 : 0.15; });

      drawGrain(ts || 0);
      // cursor
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px, ${cy}px)`;
    }
    requestAnimationFrame(tick);
  }

  // ---------- preloader ----------
  const pre = $('#preloader'), preFill = $('#pre-fill'), preCount = $('#pre-count');
  let loadedCount = 0;
  const bump = () => {
    loadedCount++;
    const pct = Math.min(100, Math.round(loadedCount / 40 * 100));
    preFill.style.width = pct + '%';
    preCount.textContent = String(pct).padStart(3, '0');
  };

  function start() {
    pre.classList.add('done');
    drawSeq('hero', heroCanvas);
    drawSeq('assemble', disCanvas);
    requestAnimationFrame(tick);
    // background: rest of hero, then assemble
    loadRange('hero', 40, store.hero.count).then(() => loadRange('assemble', 1, store.assemble.count));
  }

  if (reduced) {
    pre.classList.add('done');
    // static frames per chapter
    store.hero.images[0] = new Image(); store.hero.images[0].src = frameUrl('hero', 0);
    store.hero.images[0].onload = () => { store.hero.loaded[0] = true; drawSeq('hero', heroCanvas); };
    store.assemble.images[0] = new Image(); store.assemble.images[0].src = frameUrl('assemble', 0);
    store.assemble.images[0].onload = () => { store.assemble.loaded[0] = true; drawSeq('assemble', disCanvas); };
  } else {
    loadRange('hero', 0, 40, bump).then(start);
    loadRange('assemble', 0, 1);
  }

  addEventListener('resize', () => {
    sizeGrain();
    store.hero.lastDrawn = -1; store.assemble.lastDrawn = -1;
    drawSeq('hero', heroCanvas); drawSeq('assemble', disCanvas);
  });
})();
