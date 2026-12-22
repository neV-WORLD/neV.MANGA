// Gabarit commun : en-tête, navigation, pied de page, recherche. Tout texte dynamique est échappé.
export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const initials = (name) =>
  String(name).split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();

const NAV = [
  ["/", "Accueil", "home"],
  ["/oeuvres", "Œuvres", "oeuvres"],
  ["/bibliotheque", "Bibliothèque", "bibliotheque"],
  ["/studio", "Studio", "studio"],
  ["/a-propos", "À propos", "apropos"],
];
let footerWorks = [];
export const setFooterWorks = (list) => { footerWorks = list.map((w) => ({ slug: w.slug, title: w.title })); };
const BEYOND_SECTIONS = ["beyond", "chapitres", "carte"];

export const BEYOND_NAV = [
  ["/beyond/histoire", "Histoire"],
  ["/beyond/chapitres", "Chapitres"],
  ["/beyond/sagas", "Sagas"],
  ["/beyond/personnages", "Personnages"],
  ["/beyond/familles", "Familles"],
  ["/beyond/nereth", "Néréth"],
  ["/beyond/chronologie", "Chronologie"],
  ["/beyond/continuite", "Continuité"],
];

const on = (key, section) => section === key || (key === "oeuvres" && BEYOND_SECTIONS.includes(section));

export function layout({ title, description, section = "", path = "/", body, intro = false, scripts = [], wide = false, noindex = false }) {
  const nav = NAV.map(([href, label, key]) => `<a href="${href}" class="nav-link${on(key, section) ? " active" : ""}"${on(key, section) ? ' aria-current="page"' : ""}>${esc(label)}</a>`).join("");
  const sub = (section === "beyond" || section === "chapitres" || section === "carte") && path !== "/beyond"
    ? `<nav class="subnav" aria-label="PROJECT: BEYOND">${BEYOND_NAV.map(([h, l]) => `<a href="${h}"${path === h || path.startsWith(h + "/") ? ' class="on" aria-current="page"' : ""}>${esc(l)}</a>`).join("")}</nav>`
    : "";
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#06080f" media="(prefers-color-scheme: dark)"><meta name="color-scheme" content="light dark"><meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website">
${noindex ? '<meta name="robots" content="noindex,nofollow">' : ""}
<link rel="manifest" href="/manifest.webmanifest">
<title>${esc(title)}</title>
<link rel="preload" href="/fonts/zen-kaku-gothic-new-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/bebas-neue-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/fonts.css">
<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/works.css">
<script src="/boot.js"></script>
<script src="/app.js" defer></script><script src="/transitions.js" defer></script>${scripts.map((u) => `<script src="${u}" defer></script>`).join("")}
</head>
<body${wide ? ' class="wide"' : ""}>
<div class="progress" id="progress" aria-hidden="true"><i></i></div>
${intro ? `<div class="intro" id="intro" aria-hidden="true"><i class="intro-glow"></i><div class="intro-mono"><span class="m-n">n</span><span class="m-e">e</span><span class="m-v">V</span></div><p class="intro-name">neV<b>.</b>MANGA</p><i class="intro-line2"></i><button class="intro-skip" type="button" id="intro-skip" tabindex="-1">Passer</button></div>` : ""}
<div class="bgfx" aria-hidden="true"></div>
<a class="skip" href="#main">Aller au contenu</a>
<header class="header" id="header">
  <a class="brand" href="/" aria-label="neV.MANGA, accueil"><span class="brand-mark">n<span>V</span></span><span class="brand-name">neV<span>.</span>MANGA</span></a>
  <nav class="main-nav" id="main-nav" aria-label="Navigation principale">${nav}</nav>
  <div class="header-actions"><button class="theme-toggle" id="theme-toggle" type="button" data-mode="auto" aria-label="Apparence : automatique (suit l’appareil)" title="Apparence"><svg class="ic ic-auto" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/></svg><svg class="ic ic-light" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/></svg><svg class="ic ic-dark" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.7 6.7 0 0 0 10.5 10.5z"/></svg></button><button class="icon-btn" id="search-open" type="button" aria-label="Rechercher">⌕</button><button class="menu-toggle" id="menu-toggle" type="button" aria-label="Menu" aria-expanded="false" aria-controls="main-nav"><span></span><span></span></button></div>
</header>
${sub}
<nav class="mobile-dock" aria-label="Navigation mobile">${NAV.map(([href, label, key]) => '<a href="' + href + '" class="dock-link' + (on(key, section) ? " active" : "") + '"' + (on(key, section) ? ' aria-current="page"' : "") + '><span class="dock-icon" aria-hidden="true">' + ({ home: "⌂", oeuvres: "▤", bibliotheque: "▣", studio: "✦", apropos: "ⓘ" })[key] + '</span><span>' + esc(label === "Œuvres" ? "Catalogue" : label === "Bibliothèque" ? "Lecture" : label) + '</span></a>').join("")}</nav>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="footer"><div class="footer-grid"><div class="footer-id"><a class="brand footer-brand" href="/">neV<span>.</span>MANGA</a><p>Maison de création de mangas et de récits illustrés originaux.</p></div>
<nav aria-label="Navigation du pied de page"><b>Explorer</b>${NAV.map(([h, l]) => `<a href="${h}">${esc(l)}</a>`).join("")}<a href="/actualites">Actualités</a></nav>
<nav aria-label="Œuvres"><b>Œuvres</b>${footerWorks.map((w) => `<a href="/oeuvres/${esc(w.slug)}">${esc(w.title)}</a>`).join("")}</nav>
<nav aria-label="Informations"><b>Informations</b><a href="/mentions-legales">Mentions légales</a><a href="/confidentialite">Confidentialité</a></nav></div>
<div class="footer-bottom"><span>© <span id="year">2026</span> neV.MANGA · Tous droits réservés</span></div></footer>
<div class="search" id="search" hidden><div class="search-box" role="dialog" aria-modal="true" aria-label="Recherche"><div class="search-top"><b>Recherche neV.MANGA</b><button type="button" id="search-close" aria-label="Fermer">×</button></div><input id="search-input" type="search" placeholder="Personnage, État, saga, arc…" autocomplete="off" maxlength="60"><div id="search-results" class="search-results"><p>Commence à saisir pour rechercher.</p></div></div></div>
</body>
</html>`;
}

export const portrait = (p, cls = "") =>
  p.img
    ? `<div class="portrait ${cls}"><img src="${esc(p.img)}" alt="Portrait de ${esc(p.name)}" loading="lazy" decoding="async"></div>`
    : `<div class="portrait portrait-empty ${cls}" role="img" aria-label="Portrait de ${esc(p.name)} à intégrer"><span>${esc(initials(p.name))}</span><small>Portrait à intégrer</small></div>`;

export const pageHead = (kicker, title, lead, extra = "") => `<section class="page-head"><div class="wrap">
<div class="kicker reveal">${esc(kicker)}</div><h1 class="reveal d1">${title}</h1>${lead ? `<p class="lead reveal d2">${lead}</p>` : ""}${extra}</div></section>`;
