/* SAMUDRA v4 — reference reel motion engine.
   Grammar (measured from reel): speed-ramped ZOOM-THROUGH seams, not dissolves.
   Outgoing media scales 1 -> 1.35 with ease-IN acceleration while blur ramps 0 -> 14px
   at the seam; incoming starts 1.35 blurred 14px and settles to 1.0 sharp (ease-OUT).
   Room-to-room = fast horizontal whip (translateX + blur peak mid-way).
   Hard cuts allowed only at: tower-UI -> balcony, interiors -> floorplan. */
(function () {
  const stages = [...document.querySelectorAll('.zx-stage')];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // ease: accelerate into the seam, settle out of it (matches frame-diff curve)
  const easeIn = t => t * t * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  let ticking = false;
  function frame() {
    ticking = false;
    const vh = innerHeight;
    stages.forEach(st => {
      const r = st.getBoundingClientRect();
      const total = r.height - vh;
      const p = clamp(-r.top / total, 0, 1);            // 0..1 scrub through pinned stage
      const cur = st.querySelector('.zx-cur'), nxt = st.querySelector('.zx-next');
      const T = 0.32;                                    // seam occupies last 32% of the stage
      if (p < 1 - T) {
        const hold = p / (1 - T);                        // slow push-in during hold (diff 0.8-2.8 in reel)
        cur.style.transform = `scale(${1 + hold * 0.08})`;
        cur.style.filter = 'blur(0px)';
        cur.style.opacity = 1;
        if (nxt) nxt.style.opacity = 0;
      } else {
        const t = (p - (1 - T)) / T;                     // 0..1 inside the seam
        const a = easeIn(t), b = easeOut(t);
        cur.style.transform = `scale(${1.08 + a * 0.27})`;         // 1.08 -> 1.35
        cur.style.filter = `blur(${(a * 14).toFixed(1)}px)`;       // blur peaks at seam end
        cur.style.opacity = 1 - a * 0.35;
        if (nxt) {
          nxt.style.opacity = clamp((t - 0.35) / 0.65, 0, 1);      // next emerges from the blur
          nxt.style.transform = `scale(${1.35 - b * 0.35})`;       // 1.35 -> 1.0
          nxt.style.filter = `blur(${(14 * (1 - b)).toFixed(1)}px)`;
        }
      }
      st.style.setProperty('--p', p.toFixed(4));
    });
    document.querySelectorAll('.wx-track').forEach(tr => {
      const host = tr.closest('.zx-stage');
      const r = host.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight), 0, 1);
      const rooms = [...tr.querySelectorAll('.wx')];
      const seg = 1 / rooms.length;
      const i = Math.min(rooms.length - 1, Math.floor(p / seg));
      const local = (p - i * seg) / seg;                       // progress inside this room
      const blur = Math.sin(local * Math.PI) * 12;             // blur peaks mid-whip
      const dir = tr.dataset.dir === 'r' ? 1 : -1;
      rooms.forEach((w, k) => { w.style.opacity = k === i ? 1 : 0; });
      tr.style.transform = `translateX(${dir * -local * 9}%) scale(${1 + local * 0.06})`;
      tr.style.filter = `blur(${blur.toFixed(1)}px)`;
      const card = host.querySelector('.unit-card');
      if (card) card.style.opacity = clamp((local - 0.15) / 0.3, 0, 1);   // card settles after each whip
    });
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame); frame();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stages.forEach(st => { const c = st.querySelector('.zx-cur'); c.style.transform = 'none'; c.style.filter = 'none'; });
  }
})();

/* visit demo form */
const vf=document.getElementById('visitForm');
if(vf){vf.addEventListener('submit',ev=>{ev.preventDefault();document.getElementById('ok').hidden=false;});}

/* media loaders */
document.querySelectorAll('video[data-src]').forEach(v => {
  v.src = v.dataset.src; v.load();
  const tryPlay = () => v.play().catch(() => {});
  if (v.readyState >= 2) tryPlay(); else v.addEventListener('canplay', tryPlay, { once: true });
});
document.querySelectorAll('img[data-full]').forEach(im => {
  const full = new Image();
  full.onload = () => { im.src = im.dataset.full; };
  full.src = im.dataset.full;
});
