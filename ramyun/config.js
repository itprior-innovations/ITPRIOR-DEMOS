// RAMYUN - tunable site configuration (fictional demo restaurant)
const CONFIG = {
  frames: {
    hero: { count: 150, path: 'assets/frames/hero/frame_%04d.webp', mobilePath: 'assets/frames/hero-mobile/frame_%04d.webp' },
    assemble: { count: 150, path: 'assets/frames/assemble/frame_%04d.webp', mobilePath: 'assets/frames/assemble-mobile/frame_%04d.webp' }
  },
  sections: {
    hero: { height: '560vh' },
    assemble: { height: '350vh' }
  },
  heroChapters: [
    { from: 0.00, to: 0.12 },
    { from: 0.22, to: 0.40 },
    { from: 0.50, to: 0.68 },
    { from: 0.80, to: 1.00 }
  ],
  hud: { hoursMax: 12, tempMax: 96, tempMin: 20 },
  // callout positions as % of stage (x, y), fade-in start (progress of assemble scrub)
  callouts: [
    { key: 'NORI', text: 'Toasted, two sheets', x: 66, y: 22, at: 0.48 },
    { key: 'CHASHU', text: '12-hour braise, seared to order', x: 24, y: 58, at: 0.60 },
    { key: 'AJITSUKE EGG', text: 'Six minutes, soy-cured overnight', x: 68, y: 64, at: 0.74 },
    { key: 'SCALLION', text: 'Cut to order, never before', x: 40, y: 24, at: 0.86 }
  ]
};
