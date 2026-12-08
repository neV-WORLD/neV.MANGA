// Scènes SVG de l'accueil : décors générés (aucune illustration officielle, aucun personnage canon).
// Tout est procédural et déterministe (même rendu à chaque requête), sans image externe : léger et net à toute taille.

const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const f = (n) => Math.round(n * 10) / 10;

// Ligne d'horizon de bâtiments éventrés : blocs brisés, flèches gothiques, pagodes.
function skyline({ seed, base, min, max, boostX = 1250, boost = 0.9, width = 1600, windows = 0 }) {
  const r = rng(seed); let d = `M-30 ${base + 260}`; const wins = [];
  let x = -30;
  while (x < width + 30) {
    const w = 26 + r() * 62; const k = r();
    const bump = 1 + boost * Math.exp(-(((x - boostX) / 260) ** 2));
    let h = (min + r() * (max - min)) * bump;
    const top = base - h;
    if (k < 0.12) { // flèche
      d += `L${f(x)} ${base} L${f(x)} ${f(top + 90)} L${f(x + w * 0.5)} ${f(top - 70)} L${f(x + w)} ${f(top + 90)} L${f(x + w)} ${base}`;
    } else if (k < 0.2) { // pagode
      const tiers = 3 + Math.floor(r() * 2); let cx = x + w / 2, y = base, tw = w * 1.15;
      d += `L${f(x)} ${base}`;
      const left = []; const right = [];
      for (let t = 0; t < tiers; t++) { const th = 26 + r() * 20; left.push(`L${f(cx - tw / 2 - 10)} ${f(y - th - 6)} L${f(cx - tw / 2 + 4)} ${f(y - th)}`); right.unshift(`L${f(cx + tw / 2 - 4)} ${f(y - th)} L${f(cx + tw / 2 + 10)} ${f(y - th - 6)}`); y -= th + 10; tw *= 0.78; }
      d += left.join("") + `L${f(cx)} ${f(y - 34)}` + right.join("") + `L${f(x + w)} ${base}`;
    } else { // bloc brisé
      const steps = 2 + Math.floor(r() * 3); let px = x; d += `L${f(x)} ${base} L${f(x)} ${f(top)}`;
      for (let s = 0; s < steps; s++) { px += w / steps; d += `L${f(px - w / steps * 0.4)} ${f(top + r() * 40)} L${f(px)} ${f(top + r() * 70)}`; }
      d += `L${f(x + w)} ${base}`;
      if (windows) for (let i = 0; i < windows * 0.12; i++) if (r() < 0.45) wins.push(`<rect class="win${r() < 0.4 ? " fl" : ""}" x="${f(x + 6 + r() * (w - 14))}" y="${f(top + 40 + r() * (h - 60))}" width="${f(3 + r() * 3)}" height="${f(4 + r() * 5)}"/>`);
    }
    x += w * (0.85 + r() * 0.25);
  }
  return { d: d + `L${width + 30} ${base + 260}Z`, wins: wins.join("") };
}

function craters(seed, cx, cy, rad, n = 16) {
  const r = rng(seed); let o = "";
  for (let i = 0; i < n; i++) { const a = r() * 6.283, dist = Math.sqrt(r()) * rad * 0.9; o += `<ellipse cx="${f(cx + Math.cos(a) * dist)}" cy="${f(cy + Math.sin(a) * dist)}" rx="${f(6 + r() * 26)}" ry="${f(4 + r() * 18)}" transform="rotate(${f(r() * 180)} ${f(cx + Math.cos(a) * dist)} ${f(cy + Math.sin(a) * dist)})"/>`; }
  return o;
}

function blossoms(seed, x0, y0, spread, n) {
  const r = rng(seed); let o = "";
  for (let i = 0; i < n; i++) { const a = r() * 6.283, dist = Math.sqrt(r()) * spread; o += `<circle cx="${f(x0 + Math.cos(a) * dist * 1.5)}" cy="${f(y0 + Math.sin(a) * dist * 0.8)}" r="${f(3 + r() * 6)}" class="${r() < 0.35 ? "bv" : "br"}"/>`; }
  return o;
}

// Éclat de fissure (séparateur) : tracé irrégulier lumineux.
export function crack(seed = 3) {
  const r = rng(seed * 97); let x = 0, y = 30, d = `M0 ${y}`; const br = [];
  while (x < 1600) { x += 30 + r() * 70; y = Math.max(8, Math.min(52, y + (r() - 0.5) * 34)); d += `L${f(x)} ${f(y)}`; if (r() < 0.22) br.push(`M${f(x)} ${f(y)}l${f(10 + r() * 30)} ${f((r() - 0.3) * 60)}l${f(8 + r() * 20)} ${f((r() - 0.5) * 30)}`); }
  return `<svg class="crack" viewBox="0 0 1600 60" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="c-glow" d="${d}"/><path class="c-line" d="${d}"/><path class="c-br" d="${br.join("")}"/></svg>`;
}

// ---- HÉROS : apocalypse nocturne ----
export function heroScene() {
  const far = skyline({ seed: 11, base: 650, min: 50, max: 190, boostX: 1180, boost: 1.1 });
  const mid = skyline({ seed: 29, base: 700, min: 70, max: 250, boostX: 1280, boost: 0.8, windows: 90 });
  const near = skyline({ seed: 47, base: 760, min: 40, max: 150, boostX: 300, boost: 0.5, windows: 40 });
  return `<svg class="scene-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Une cité en ruines sous une lune rouge, une silhouette anonyme au bord d’une falaise.">
<defs>
<linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030106"/><stop offset=".45" stop-color="#14030a"/><stop offset=".75" stop-color="#3a0712"/><stop offset="1" stop-color="#5a0c1c"/></linearGradient>
<radialGradient id="hs-moon" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#ff6a58"/><stop offset=".45" stop-color="#d11a28"/><stop offset=".85" stop-color="#6a0610"/><stop offset="1" stop-color="#3a0309"/></radialGradient>
<radialGradient id="hs-halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff2a3c" stop-opacity=".55"/><stop offset=".55" stop-color="#b0102a" stop-opacity=".22"/><stop offset="1" stop-color="#b0102a" stop-opacity="0"/></radialGradient>
<linearGradient id="hs-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3182f" stop-opacity="0"/><stop offset="1" stop-color="#d0203a" stop-opacity=".5"/></linearGradient>
<linearGradient id="hs-rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff3b4e"/><stop offset="1" stop-color="#ff3b4e" stop-opacity="0"/></linearGradient>
<filter id="hs-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="hs-blur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<clipPath id="hs-moonclip"><circle cx="1090" cy="300" r="190"/></clipPath>
</defs>
<rect width="1600" height="900" fill="url(#hs-sky)"/>
<g transform="translate(150 0)"><g data-depth="2"><circle cx="1090" cy="300" r="420" fill="url(#hs-halo)"/>
<g class="moon-g"><circle cx="1090" cy="300" r="190" fill="url(#hs-moon)"/><g clip-path="url(#hs-moonclip)" class="craters">${craters(5, 1090, 300, 190, 22)}</g>
<circle cx="1090" cy="300" r="190" fill="none" stroke="#ff5a4a" stroke-opacity=".5" stroke-width="2"/>
<path d="M880 190A250 250 0 0 1 1270 175" fill="none" stroke="#10020a" stroke-width="9" stroke-linecap="round" opacity=".85"/>
<path d="M906 440A252 252 0 0 0 1290 380" fill="none" stroke="#10020a" stroke-width="5" stroke-linecap="round" opacity=".7"/></g>
<g class="titan" aria-hidden="true"><path d="M1050 238C1022 196 1002 146 958 98C1012 118 1046 152 1066 206Z M1130 238C1158 196 1178 146 1222 98C1168 118 1134 152 1114 206Z" fill="#0b0106" opacity=".8"/>
<path d="M1054 212L1126 212L1138 268L1116 322L1090 340L1064 322L1042 268Z M1090 338L962 362L896 486H1284L1218 362Z M962 362L930 330L972 346Z M1218 362L1250 330L1208 346Z" fill="#0b0106" opacity=".72"/>
<g class="eyes"><path d="M1056 250L1084 262L1058 264Z M1124 250L1096 262L1122 264Z" fill="#ff2a3c"/><path d="M1040 252L1090 268L1140 252L1090 276Z" fill="#ff2a3c" opacity=".4" filter="url(#hs-blur2)"/></g></g></g>
</g><path class="bolt" d="M640 -10L612 150L650 168L598 330L636 344L584 470" fill="none" stroke="#ffb1bb" stroke-width="3" stroke-linejoin="bevel"/>
<g data-depth="4"><path d="${far.d}" fill="#3b0b19" opacity=".9"/></g>
<rect x="0" y="470" width="1600" height="260" fill="url(#hs-mist)"/>
<g data-depth="7"><path d="${mid.d}" fill="#1a050f"/><g class="wins">${mid.wins}</g></g>
<g data-depth="10"><path d="${near.d}" fill="#0b0309"/><g class="wins">${near.wins}</g></g>
<g class="torii" data-depth="14"><path d="M70 760V420h22v340zM330 760V430h22v330zM28 392c120 30 250 24 400-8l-6 36c-130 28-260 30-390 6zM62 468h300v22H62z" fill="#150408"/><path d="M28 392c120 30 250 24 400-8" fill="none" stroke="#ff3b4e" stroke-opacity=".55" stroke-width="2"/><path d="M70 600l30 20-6 40 24 16" fill="none" stroke="#06020a" stroke-width="4"/></g>
<g class="branch" data-depth="12"><path d="M-10 70C120 80 210 40 330 -10M100 70C150 120 240 110 300 150M200 45C250 70 330 60 400 90M40 74C70 140 140 150 180 210" fill="none" stroke="#3a0d1a" stroke-width="10" stroke-linecap="round"/>
<g>${blossoms(7, 220, 80, 150, 70)}</g></g>
<g data-depth="16"><path d="M0 900V735C130 722 250 700 380 735L520 748C640 742 700 668 790 664L965 662C1040 668 1090 718 1170 790C1300 834 1430 868 1600 874V900Z" fill="#050106"/>
<path d="M790 664L1150 662C1230 668 1290 718 1360 790" fill="none" stroke="url(#hs-rim)" stroke-width="2.4" opacity=".7"/>
<path d="M0 735C130 722 250 700 380 735" fill="none" stroke="#ff3b4e" stroke-width="1.6" opacity=".35"/>
<path d="M520 748l60 34M700 770l-30 60M1000 720l40 50M300 780l-20 70" stroke="#14040a" stroke-width="3" fill="none"/></g>
<g transform="translate(170 0)"><g class="hero-fig" data-depth="18">
<path d="M846 666L840 560C836 520 840 492 850 474L880 474C892 494 898 520 896 560L910 666Z" fill="#030003"/>
<path class="cape" d="M884 480C950 498 1020 540 1100 610L1076 604L1088 642L1052 624L1056 664L1012 640L1000 672L952 648L918 668L900 612Z" fill="#050105"/>
<path d="M850 474C843 492 840 520 842 560L848 666" fill="none" stroke="#ff4357" stroke-width="2" opacity=".8"/>
<path d="M884 480C950 498 1020 540 1100 610" fill="none" stroke="#ff4357" stroke-width="1.6" opacity=".45"/>
<path d="M848 474c-4-22 0-40 14-48l4-22 10 14 12-8-2 22c6 10 6 28-2 42z" fill="#030003"/>
<path d="M850 428l-10-24 18 10 4-26 10 24 12-16-2 26z" fill="#030003"/></g>
</g><g class="shards" data-depth="24" fill="#0a0208"><polygon points="140,640 170,600 190,650 160,690"/><polygon points="1330,560 1362,520 1374,570"/><polygon points="1450,700 1480,660 1500,715 1470,740"/><polygon points="560,820 600,790 612,840"/></g>
</svg>`;
}

// ---- Finale : cité sous la lune ----
export function finaleScene() {
  const sk = skyline({ seed: 71, base: 700, min: 70, max: 230, boostX: 800, boost: 0.7, windows: 60 });
  return `<svg class="scene-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs><linearGradient id="fs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030106"/><stop offset=".7" stop-color="#2c0610"/><stop offset="1" stop-color="#600c1e"/></linearGradient><radialGradient id="fs-moon" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ff6a58"/><stop offset=".6" stop-color="#b3141f"/><stop offset="1" stop-color="#4a050b"/></radialGradient><radialGradient id="fs-halo"><stop offset="0" stop-color="#ff2a3c" stop-opacity=".5"/><stop offset="1" stop-color="#ff2a3c" stop-opacity="0"/></radialGradient></defs>
<rect width="1600" height="900" fill="url(#fs-sky)"/><circle cx="800" cy="330" r="380" fill="url(#fs-halo)"/><circle cx="800" cy="330" r="150" fill="url(#fs-moon)"/>
<path d="${sk.d}" fill="#12040b"/><g class="wins">${sk.wins}</g><rect x="0" y="720" width="1600" height="180" fill="#050106"/></svg>`;
}

// ---- Visuels provisoires des œuvres : chaque univers garde sa propre ambiance ----
const MOTIFS = {
  "project-beyond": "moon", belive: "rain", "ryuji-uchiha": "blade", "pochi-hoki": "dusk",
};
export function workScene(slug, acc = "#8b5cf6", i = 0) {
  const kind = MOTIFS[slug] || ["moon", "rain", "blade", "dusk"][i % 4];
  const id = `ws-${slug.replace(/[^a-z0-9]/g, "")}`;
  const r = rng(slug.length * 131 + i * 17 + 5);
  const head = `<svg class="work-svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030107"/><stop offset="1" stop-color="${acc}" stop-opacity=".55"/></linearGradient><radialGradient id="${id}-g"><stop offset="0" stop-color="${acc}" stop-opacity=".9"/><stop offset="1" stop-color="${acc}" stop-opacity="0"/></radialGradient></defs><rect width="800" height="600" fill="#05030a"/><rect width="800" height="600" fill="url(#${id}-s)"/>`;
  let b = "";
  if (kind === "moon") {
    const sk = skyline({ seed: 90 + i, base: 470, min: 40, max: 170, boostX: 520, boost: 1.1, width: 800 });
    b = `<circle cx="520" cy="190" r="190" fill="url(#${id}-g)" opacity=".5"/><circle cx="520" cy="190" r="96" fill="${acc}"/><circle cx="520" cy="190" r="96" fill="#fff" opacity=".08"/><path d="${sk.d}" fill="#0a0410"/><path d="M240 600V430l30-60 30 60v170zM330 600l0-120 20-30 20 30v120z" fill="#050208"/><path d="M180 470c10-30 18-46 22-76 4 30 12 46 22 76z" fill="#020104"/>`;
  } else if (kind === "rain") {
    const sk = skyline({ seed: 120 + i, base: 480, min: 70, max: 240, boostX: 300, boost: 0.6, width: 800, windows: 160 });
    let rain = ""; for (let k = 0; k < 46; k++) { const x = r() * 800, y = r() * 520, l = 30 + r() * 60; rain += `M${f(x)} ${f(y)}l-8 ${f(l)}`; }
    b = `<circle cx="400" cy="250" r="230" fill="url(#${id}-g)" opacity=".35"/><path d="${sk.d}" fill="#06040c"/><g class="wins">${sk.wins}</g><path d="${rain}" stroke="${acc}" stroke-opacity=".55" stroke-width="1.4" fill="none"/><rect y="480" width="800" height="120" fill="#030208"/><ellipse cx="400" cy="560" rx="300" ry="14" fill="${acc}" opacity=".25"/>`;
  } else if (kind === "blade") {
    b = `<circle cx="400" cy="280" r="150" fill="${acc}" opacity=".85"/><circle cx="400" cy="280" r="150" fill="#000" opacity=".25"/><path d="M-20 520L820 90L826 130L-14 560Z" fill="#05020a"/><path d="M-20 516L820 86" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><path d="M60 600V300h14v300zM250 600V310h14v290zM30 290c70 22 160 20 270-4l-4 22c-86 20-180 20-262 2z" fill="#07020a"/><path d="M0 600V540c140-40 300-20 430 10s260 20 370-20V600z" fill="#04010a"/>`;
  } else {
    b = `<circle cx="400" cy="360" r="210" fill="url(#${id}-g)" opacity=".5"/><circle cx="400" cy="360" r="110" fill="${acc}"/><path d="M0 600V430c120-60 240-40 360 0s280 50 440-20V600z" fill="#0a0508"/><path d="M0 600V500c160-40 320-20 480 10s220 10 320-14V600z" fill="#050204"/><path d="M110 520l24-120 24 120zM168 520l20-90 20 90zM600 510l22-110 22 110z" fill="#030102"/><circle cx="256" cy="470" r="6" fill="#ffd9a0"/>`;
  }
  return head + b + `<rect width="800" height="600" fill="url(#${id}-s)" opacity=".18"/></svg>`;
}
