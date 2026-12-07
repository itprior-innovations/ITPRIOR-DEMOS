/* NOCTIS — site configuration
   All tunables live here: section heights, chapter ranges, frame data, callouts. */

const NOCTIS = {
  frameSets: {
    hero: {
      count: 430,
      desktop: 'assets/frames/hero/',
      mobile: 'assets/frames/hero-mobile/',
      pad: 4, // frame_0001.webp
    },
    dismantle: {
      count: 144,
      desktop: 'assets/frames/dismantle/',
      mobile: 'assets/frames/dismantle-mobile/',
      pad: 4,
    },
  },

  sections: {
    hero: { heightVh: 600 },
    dismantle: { heightVh: 350 },
  },

  // Hero text chapters as [start, end] scroll-progress ranges.
  heroChapters: [
    { id: 'ch-wake',  range: [0.00, 0.12] },
    { id: 'ch-light', range: [0.22, 0.40] },
    { id: 'ch-own',   range: [0.50, 0.68] },
    { id: 'ch-gte',   range: [0.80, 1.00] },
  ],

  hud: {
    chapters: 4,
    speedMax: 118,   // KM/H at full scroll
    distanceMax: 4.2, // KM at full scroll
  },

  heroFadeOutAt: 0.95, // last 5% fades canvas to black

  // Dismantle callouts, percentage coordinates on the stage.
  callouts: [
    { id: 'body',    label: 'BODY',    text: 'Carbon composite monocoque',          x: 62, y: 22, side: 'right',  at: 0.70 },
    { id: 'battery', label: 'BATTERY', text: '110 kWh structural pack',             x: 44, y: 78, side: 'left',   at: 0.78 },
    { id: 'drive',   label: 'DRIVE',   text: 'Dual axial-flux motors, 680 kW',      x: 30, y: 40, side: 'left',   at: 0.86 },
    { id: 'light',   label: 'LIGHT',   text: 'Single-line LED signature',           x: 70, y: 52, side: 'right',  at: 0.94 },
  ],
  calloutsFrom: 0.70,

  lineup: [
    { id: 'gt-e', num: '01', name: 'GT-E', line: 'The grand tourer.',        img: 'assets/cars/gt-e.webp', specs: ['640 KM', '3.1 S', '680 KW'], colors: ['#2a2d33', '#8a8f98', '#edeae4', '#0f4c5c'] },
    { id: 's',    num: '02', name: 'S',    line: 'Four doors, no compromise.', img: 'assets/cars/s.webp',    specs: ['600 KM', '3.6 S', '520 KW'], colors: ['#edeae4', '#2a2d33', '#8a8f98', '#5b6472'] },
    { id: 'x',    num: '03', name: 'X',    line: 'Higher, never heavier.',   img: 'assets/cars/x.webp',    specs: ['560 KM', '4.2 S', '480 KW'], colors: ['#16233c', '#2a2d33', '#8a8f98', '#edeae4'] },
    { id: 'r',    num: '04', name: 'R',    line: 'Built for the track.',     img: 'assets/cars/r.webp',    specs: ['420 KM', '2.4 S', '900 KW'], colors: ['#0a0a0b', '#e1251b', '#8a8f98', '#edeae4'] },
    { id: 'one',  num: '05', name: 'ONE',  line: 'The future, early.',       img: 'assets/cars/one.webp',  specs: ['CONCEPT', '', ''],            colors: ['#c9ccd2', '#2a2d33', '#8a8f98', '#edeae4'] },
  ],

  preloadFirst: 40,  // hero frames loaded before reveal
  dprCap: 2,
  frameLerp: 0.15,
};
