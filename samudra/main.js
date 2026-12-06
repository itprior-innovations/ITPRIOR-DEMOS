(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* nav */
  const nav = $('#nav');
  $('#navToggle').addEventListener('click', () => {
    const o = nav.classList.toggle('open');
    $('#navToggle').setAttribute('aria-expanded', o);
  });
  document.querySelectorAll('#navLinks a, .nav-cta').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  /* scroll progress of a tall stage: 0 when its top meets the viewport, 1 at its end */
  const prog = el => {
    const r = el.getBoundingClientRect();
    return clamp(-r.top / (r.height - innerHeight), 0, 1);
  };

  const site = $('#site'), bgSite = $('.bg-site');
  const tower = $('#tower'), bgTower = $('.bg-tower'), riseN = $('#riseN'), riseBar = $('#riseBar');
  const floorSec = $('#floor'), marker = $('#marker');
  const evening = $('#evening'), living = $('#livingImg');
  const fRange = $('#fRange'), tRange = $('#tRange');
  let manualFloor = false;

  /* floor data */
  const views = f => f >= 18 ? 'Sea, city and hills' : f >= 10 ? 'Sea and city' : f >= 5 ? 'City and park' : 'Garden and street';
  const price = f => (1.38 + f * 0.0115).toFixed(2);
  function setFloor(f) {
    f = clamp(Math.round(f), 1, 22);
    $('#fNum').textContent = f;
    $('#eFloor').textContent = f;
    $('#fView').textContent = views(f);
    $('#fHomes').textContent = ((f * 7) % 3 + 1) + ' of 4 available';
    $('#fPrice').textContent = price(f) + ' Cr';
    fRange.value = f;
    /* marker travels the tower body: bottom of the tower at about 80% of the viewport, top at about 14% */
    const top = innerHeight * (0.80 - (f - 1) / 21 * 0.66);
    marker.style.top = top + 'px';
  }
  fRange.addEventListener('input', () => { manualFloor = true; setFloor(+fRange.value); });

  /* time of day, 0 = morning, 100 = sunset */
  const fmt = m => { const h = Math.floor(m / 60), mm = String(Math.floor(m % 60)).padStart(2, '0'); return ((h + 11) % 12 + 1) + ':' + mm + (h >= 12 ? ' pm' : ' am'); };
  function setTime(v) {
    const t = v / 100;
    const mins = 7 * 60 + t * (17 * 60 + 41 - 7 * 60);
    $('#clock').textContent = fmt(mins);
    /* cool bright morning to warm gold sunset */
    const bright = 1.05 - Math.abs(t - .45) * .18 - (t > .8 ? (t - .8) * .35 : 0);
    const sat = .85 + t * .4;
    const sep = t > .55 ? (t - .55) * .38 : 0;
    const hue = -8 + t * 8;
    living.style.filter = 'brightness(' + bright.toFixed(3) + ') saturate(' + sat.toFixed(3) + ') sepia(' + sep.toFixed(3) + ') hue-rotate(' + hue.toFixed(1) + 'deg)';
    $('#tNote').textContent = t > .85 ? 'Sunset is at 5:41 pm. The living room goes gold.' : t > .5 ? 'Late afternoon. The sea turns copper.' : 'Bright and cool. Good for the sea breeze.';
  }
  tRange.addEventListener('input', () => setTime(+tRange.value));

  function frame() {
    /* site: slow push-in */
    const ps = clamp(-site.getBoundingClientRect().top / innerHeight, 0, 1);
    bgSite.style.transform = 'scale(' + (1 + ps * 0.12) + ')';
    /* tower rises from the ground */
    const pt = prog(tower);
    const e = 1 - Math.pow(1 - clamp(pt / 0.85, 0, 1), 2);
    const fl = Math.max(1, Math.round(e * 22));
    const step = fl / 22; /* reveal moves one floor at a time */
    tower.querySelector('.stage-pin').style.setProperty('--y', (step * 116 - 16).toFixed(1) + '%');
    riseN.textContent = String(fl).padStart(2, '0');
    riseBar.style.height = (step * 100).toFixed(1) + '%';
    /* floor stage: marker follows scroll until the visitor drags the slider */
    if (!manualFloor) { const pf = prog(floorSec); setFloor(3 + pf * 19 * 0.74); }
    $('.wa').classList.toggle('show', $('#homes').getBoundingClientRect().top < innerHeight * 0.6);
    /* evening: fly into the window - tower view fades, room zooms out to settle */
    const pe = prog(evening);
    const fly = $('#flyImg');
    fly.style.opacity = (1 - clamp(pe / 0.28, 0, 1)).toFixed(3);
    const pe2 = clamp(pe / 0.62, 0, 1);
    living.style.transform = 'scale(' + (1.55 - pe2 * 0.53).toFixed(3) + ')';
  }
  let tick = false;
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { frame(); tick = false; }); } }, { passive: true });
  addEventListener('resize', () => { setFloor(+fRange.value); frame(); });
  setFloor(15); setTime(82); frame();

  /* demo form */
  $('#visitForm').addEventListener('submit', ev => { ev.preventDefault(); $('#ok').hidden = false; });
})();
