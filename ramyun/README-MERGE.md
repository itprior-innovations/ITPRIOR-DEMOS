# RAMYUN demo site - multi-part archive (3 parts)

Merge: unzip ALL three parts into one folder (paths already match):
  mkdir ramyun && cd ramyun
  unzip ../ramyun-part1.zip && unzip ../ramyun-part2.zip && unzip ../ramyun-part3.zip
Deploy the folder as a static site (GitHub Pages: push to repo root of itprior-innovations/ramyun-demo, Pages from root, .nojekyll included). No build step.

Parts:
- part1: code (index.html, styles.css, main.js, config.js), menu photos (assets/menu/), assemble frames desktop+mobile (assets/frames/assemble*/, 150 each)
- part2: hero desktop frames (assets/frames/hero/, 150)
- part3: hero mobile frames (assets/frames/hero-mobile/, 150)

Sanity check after merge: 150 files in each of assets/frames/hero, hero-mobile, assemble, assemble-mobile; 4 images in assets/menu.

Frames are PLACEHOLDER syntheses (playbook section 7): hero = cinematic push-in on a licensed Pexels photo; assemble = composited photo cutouts. Swap for real Veo clips later by replacing the frame folders and updating counts in config.js. Photo credits (Pexels, free license): 31264126, 16068671, 19555232, 17593636, 13015752, 40000086.
