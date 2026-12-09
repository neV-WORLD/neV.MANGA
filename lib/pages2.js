// Pages de la plateforme neV.MANGA (accueil, catalogue, pages d'œuvre, bibliothèque, actualités, Studio, mentions).
import { esc, layout, pageHead, portrait } from "./html.js";
import { STATUSES, workHref } from "./works.js";
import { heroScene, finaleScene, workScene, crack } from "./scene.js";

const arrow = '<span aria-hidden="true">→</span>';
const PAGE = 12;
const genresOf = (w) => (w.genre ? w.genre.split("·").map((x) => x.trim()).filter(Boolean) : []);
const paras = (t) => String(t || "").split(/\n{2,}/).map((p) => `<p>${esc(p.trim())}</p>`).join("");
const fdate = (iso) => { try { return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); } catch { return ""; } };

const statusBadge = (w) => `<span class="badge st-${esc(w.status)}"><i></i>${esc(w.statusLabel)}</span>`;
const cover = (w, big = false) => w.cover
  ? `<div class="wcover${big ? " big" : ""}"><img src="${esc(w.cover)}" alt="Couverture de ${esc(w.title)}" loading="lazy" decoding="async"></div>`
  : `<div class="wcover typo${big ? " big" : ""}" role="img" aria-label="Couverture de ${esc(w.title)} (à venir)"><i class="speed"></i><b>${esc(w.title)}</b><small>${w.status === "preparation" ? "EN PRÉPARATION" : "COUVERTURE À VENIR"}</small></div>`;
const workCard = (w, i = 0) => `<a class="wcard w-${esc(w.slug)} reveal d${(i % 4) + 1}" href="${workHref(w)}">${cover(w)}<div class="wcard-body"><div class="badges">${statusBadge(w)}${w.readable ? `<span class="badge ok"><i></i>${w.readable} chapitres à lire</span>` : ""}</div><h3>${esc(w.title)}</h3><p>${w.summary ? esc(w.summary.length > 170 ? w.summary.slice(0, 167) + "…" : w.summary) : "Fiche en préparation : les informations seront ajoutées après validation de l’auteur."}</p><div class="meta foot"><span>${esc(w.genre ? w.genre.toUpperCase() : "GENRE À DÉFINIR")}</span><b>Voir la fiche ${arrow}</b></div></div></a>`;
const newsCard = (n, works) => { const w = works.find((x) => x.slug === n.work); return `<article class="news reveal"><small>${esc(fdate(n.publishedAt || n.createdAt))}${w ? ` · ${esc(w.title)}` : " · neV.MANGA"}</small><h3>${esc(n.title)}</h3>${paras(n.body)}</article>`; };
const emptyBox = (t, s) => `<div class="empty-state"><span aria-hidden="true">✳</span><b>${esc(t)}</b><p>${esc(s)}</p></div>`;
const publicNews = (store) => store.news.filter((n) => n.status === "published").sort((a, b) => String(b.publishedAt || b.createdAt).localeCompare(String(a.publishedAt || a.createdAt)));

function chapterItems(d, works) {
  const w = works.find((x) => x.slug === "project-beyond");
  if (!w) return [];
  return d.chapters.map((c) => ({ work: w, type: "Chapitre", n: c.n, title: `Chapitre ${c.n} — ${c.fr}`, sub: c.en, href: `/beyond/chapitres/${c.n}`, drawn: c.drawn }));
}

export const platform = {
  home(d, works, store) {
    const featured = works.find((w) => w.featured) || works[0];
    const items = chapterItems(d, works).slice(-3).reverse();
    const news = publicNews(store).slice(0, 3);
    const body = `
<section class="hero9" aria-label="neV.MANGA">
  <div class="scene" id="scene" aria-hidden="false"><div class="hero-image" data-depth="3"><picture><source media="(max-width: 760px)" srcset="/assets/nev-manga-hero-mobile.webp" width="1200" height="1500"><img src="/assets/nev-manga-hero-desktop.webp" width="1920" height="1080" alt="Une cité nocturne sous une lune rouge déchirée d’éclairs ; une silhouette anonyme se tient sur un toit." fetchpriority="high" decoding="async"></picture></div>
    <i class="smoke sm1"></i><i class="smoke sm2"></i><i class="smoke sm3"></i>
    <canvas id="ink" class="ink" aria-hidden="true"></canvas><i class="flash" id="flash"></i><i class="vignette"></i><i class="grain"></i>
  </div>
  <div class="wrap hero9-copy">
    <h1 class="logo9 reveal" aria-label="neV.MANGA"><span class="ne">ne</span><span class="vv">V</span><span class="dt">.</span><span class="mg">MANGA</span></h1>
    <p class="studio9 reveal d1"><i></i><span>MANGA STUDIO</span><i></i></p>
    <p class="beyond9 reveal d2">BEYOND THE LIMITS<br>OF <em>IMAGINATION.</em></p>
    <p class="fr9 reveal d3">Des histoires qui repoussent les frontières.</p>
    <div class="actions reveal d4"><a class="btn9" href="#oeuvres">Explorer les univers ${arrow}</a><a class="link9" href="/a-propos">Découvrir le studio</a></div>
  </div>
  <a class="scroll-cue" href="#oeuvres" aria-label="Descendre vers les œuvres">DESCENDRE <i></i></a>
</section>
${crack(2)}
<section class="section works9" id="oeuvres"><div class="wrap">
  <div class="sec9 reveal"><span class="kick9">NOS ŒUVRES</span><h2>Des univers <em>sans pitié</em><span class="dot">.</span></h2><p>Chaque œuvre garde sa propre identité, sa couleur, son danger.</p></div>
  <div class="panels n${Math.min(works.length, 6)}">${works.map((w, i) => `<a class="panel w-${esc(w.slug)} reveal d${(i % 4) + 1}" href="${workHref(w)}"><div class="p-art" aria-hidden="true">${w.cover ? `<img src="${esc(w.cover)}" alt="" loading="lazy" decoding="async">` : workScene(w.slug, w.accent || "#8b5cf6", i)}<i class="p-dots"></i></div><i class="p-sweep" aria-hidden="true"></i><div class="p-body"><small>${esc(w.statusLabel.toUpperCase())}${w.readable ? ` · ${w.readable} CHAPITRES À LIRE` : ""}</small><h3>${esc(w.title)}</h3><p>${esc(w.tagline || (w.status === "preparation" ? "Fiche en préparation" : "Fiche à compléter"))}</p><span class="p-go">Entrer dans l’univers <b aria-hidden="true">→</b></span></div><i class="wipe" aria-hidden="true"></i></a>`).join("")}</div>
  <p class="muted note-center reveal">Visuels provisoires : les illustrations officielles remplaceront ces ambiances dès leur validation.</p>
</div></section>
${crack(5)}
<section class="section guardian" id="gardien" aria-labelledby="k-title"><div class="wrap guardian-grid">
  <div class="guardian-copy">
    <span class="kick9 reveal">LE GARDIEN</span>
    <h2 id="k-title" class="reveal d1">KUMA<span>Ō</span></h2>
    <p class="k-sub reveal d2">THE LITTLE EMPEROR</p>
    <p class="k-lead reveal d3">The Guardian of neV.MANGA. Un ours noir, attachant au premier regard, imposant par sa présence : il veille sur le seuil des univers.</p>
    <div class="k-actions reveal d4"><button class="k-btn" type="button" data-k="greet">Saluer KUMAŌ</button><a class="btn9" href="/oeuvres" data-k="portal">Franchir le portail <span aria-hidden="true">→</span></a></div>
    <p class="k-note reveal d4"><button class="k-toggle" type="button" data-k="toggle" aria-pressed="true" hidden>Scène 3D : activée</button> <span data-k="hint">Modèle 3D interactif : glisse pour le faire pivoter, suis son regard.</span></p>
  </div>
  <div class="k-stage" id="kumao"><img class="k-poster" src="/assets/kumao-poster.webp" alt="KUMAŌ, l’ours noir aux yeux rouges, couronne discrète et cape cramoisie, devant un portail rouge." width="900" height="1000" loading="lazy" decoding="async"></div>
</div></section>
${crack(7)}
<section class="section alt"><div class="wrap"><div class="sec-title reveal"><i></i><h2>L’univers du studio</h2><i></i></div>
  <ul class="pillars">${[["✦", "Univers originaux", "Chaque œuvre naît d’un monde pensé de zéro."], ["☗", "Personnages", "Des figures construites, suivies, illustrées."], ["❖", "Récits", "Sagas, arcs et chapitres, du texte aux planches."], ["▣", "Production manga", "De l’écriture à la mise en page."], ["◈", "Identités propres", "Chaque œuvre garde son ambiance."]].map(([ic, t, sub], i) => `<li class="reveal d${(i % 5) + 1}"><span aria-hidden="true">${ic}</span><b>${t}</b><small>${sub}</small></li>`).join("")}</ul>
</div></section>
${featured ? `<section class="section"><div class="wrap"><div class="kicker reveal">À LA UNE</div>
  <a class="feature-work reveal w-${esc(featured.slug)}" href="${workHref(featured)}">${cover(featured, true)}<div class="fw-copy"><div class="badges">${statusBadge(featured)}</div><h2>${esc(featured.title)}</h2>${featured.tagline ? `<p class="fw-tag">${esc(featured.tagline)}</p>` : ""}<p>${esc(featured.summary || "Fiche en préparation.")}</p><span class="btn">Entrer dans l’univers ${arrow}</span></div></a>
</div></section>` : ""}
${items.length ? `<section class="section tight"><div class="wrap"><div class="rail-head"><div><div class="kicker reveal">DERNIÈRES PUBLICATIONS</div><h2 class="h2 reveal d1">À lire maintenant<span class="dot">.</span></h2></div><a class="link reveal" href="/bibliotheque">Bibliothèque ${arrow}</a></div>
  <div class="pubs">${items.map((it, i) => `<a class="pub reveal d${(i % 4) + 1}" href="${it.href}"><small>${esc(it.work.title)} · ${esc(it.type.toUpperCase())}</small><h3>${esc(it.title)}</h3><em>${esc(it.sub)}</em><div class="badges"><span class="badge ok"><i></i>Chapitre écrit</span><span class="badge ${it.drawn ? "ok" : "wait"}"><i></i>${it.drawn ? "Dessiné" : "Dessin à venir"}</span></div></a>`).join("")}</div></div></section>` : ""}
<section class="section alt"><div class="wrap"><div class="rail-head"><div><div class="kicker reveal">ACTUALITÉS</div><h2 class="h2 reveal d1">Les annonces<span class="dot">.</span></h2></div><a class="link reveal" href="/actualites">Toutes les actualités ${arrow}</a></div>
  ${news.length ? `<div class="newslist">${news.map((n) => newsCard(n, works)).join("")}</div>` : emptyBox("Pas encore d’actualité", "Nouveaux chapitres, personnages dévoilés et annonces du studio apparaîtront ici.")}
</div></section>
<section class="finale"><div class="night fin" aria-hidden="true">${finaleScene()}<i class="smoke sm1"></i><i class="smoke sm2"></i></div>
  <div class="wrap finale-copy"><h2 class="reveal">Chaque univers<br>commence par <span>une idée.</span></h2><p class="reveal d1">Bienvenue dans l’univers neV.MANGA.</p><div class="actions center reveal d2"><a class="btn" href="/oeuvres">Voir les œuvres ${arrow}</a><a class="btn ghost" href="/a-propos">Le studio</a></div></div></section>`;
    return layout({ title: "neV.MANGA — manga studio", description: "neV.MANGA : un studio dédié à la création, au développement et à la production d’univers manga originaux.", section: "home", path: "/", body, intro: true, scripts: ["/kumao-gate.js"] });
  },

  apropos(d, works) {
    const body = `${pageHead("À PROPOS", 'Le studio<span class="dot">.</span>', "neV.MANGA est un studio indépendant de création de mangas et de récits illustrés originaux.")}
<section class="section tight"><div class="wrap narrow legal">
<h2 class="h3">Notre démarche</h2><p>Chaque œuvre naît d’un univers, de personnages et d’un récit pensés ensemble. Le studio les développe, vérifie leur cohérence, puis prépare les chapitres et les planches avant toute publication.</p>
<h2 class="h3">Une plateforme, plusieurs œuvres</h2><p>La plateforme rassemble ${works.length} œuvres indépendantes : ${works.map((w) => esc(w.title)).join(", ")}. Chacune garde ses données, ses personnages, ses chapitres et son identité visuelle. Elles ne se mélangent jamais.</p>
<h2 class="h3">Écrit, dessiné, publié</h2><p>Nous distinguons toujours un chapitre écrit, un chapitre illustré et un chapitre publié. Rien n’est présenté comme disponible tant qu’il ne l’est pas, et rien n’est publié sans validation.</p>
<div class="actions"><a class="btn" href="/oeuvres">Explorer nos œuvres ${arrow}</a><a class="link" href="/bibliotheque">Ouvrir la bibliothèque ${arrow}</a></div>
<div class="todo"><b>À compléter par le responsable</b><span>Contact officiel et réseaux sociaux : non renseignés, donc non affichés.</span></div></div></section>`;
    return layout({ title: "À propos — neV.MANGA", description: "Le studio neV.MANGA, sa démarche et sa plateforme multi-œuvres.", section: "apropos", path: "/a-propos", body });
  },

  catalogue(d, works, q) {
    const term = (q.get("q") || "").trim().slice(0, 60).toLowerCase();
    const genre = (q.get("genre") || "").slice(0, 40), statut = q.get("statut") || "all", tri = q.get("tri") || "ordre";
    const page = Math.max(1, parseInt(q.get("page"), 10) || 1);
    const genres = [...new Set(works.flatMap(genresOf))].sort((a, b) => a.localeCompare(b, "fr"));
    let list = works.filter((w) => (!term || `${w.title} ${w.summary || ""} ${w.genre || ""}`.toLowerCase().includes(term)) && (!genre || genresOf(w).includes(genre)) && (statut === "all" || w.status === statut));
    if (tri === "alpha") list = [...list].sort((a, b) => a.title.localeCompare(b.title, "fr"));
    if (tri === "maj") list = [...list].sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
    if (tri === "pub") list = [...list].sort((a, b) => String(b.publishedAt || "").localeCompare(String(a.publishedAt || "")));
    const pages = Math.max(1, Math.ceil(list.length / PAGE)), cur = Math.min(page, pages);
    const slice = list.slice((cur - 1) * PAGE, cur * PAGE);
    const opt = (v, l, sel) => `<option value="${esc(v)}"${sel ? " selected" : ""}>${esc(l)}</option>`;
    const qs = (p) => { const u = new URLSearchParams(); if (term) u.set("q", term); if (genre) u.set("genre", genre); if (statut !== "all") u.set("statut", statut); if (tri !== "ordre") u.set("tri", tri); if (p > 1) u.set("page", p); const s = u.toString(); return `/oeuvres${s ? "?" + s : ""}`; };
    const body = `${pageHead("CATALOGUE", 'Les œuvres<span class="dot">.</span>', "Toutes les créations de neV.MANGA. Chaque œuvre possède sa propre page, ses données et son identité.")}
<section class="section tight"><div class="wrap">
<form class="toolbar reveal" method="get" action="/oeuvres" role="search"><label class="field"><span aria-hidden="true">⌕</span><input name="q" type="search" value="${esc(term)}" placeholder="Rechercher une œuvre…" aria-label="Rechercher une œuvre" maxlength="60"></label>
<select name="genre" aria-label="Genre">${opt("", "Tous les genres", !genre)}${genres.map((g) => opt(g, g, g === genre)).join("")}</select>
<select name="statut" aria-label="Statut">${opt("all", "Tous les statuts", statut === "all")}${Object.entries(STATUSES).map(([k, v]) => opt(k, v, statut === k)).join("")}</select>
<select name="tri" aria-label="Tri">${opt("ordre", "Ordre éditorial", tri === "ordre")}${opt("alpha", "A → Z", tri === "alpha")}${opt("maj", "Dernière mise à jour", tri === "maj")}${opt("pub", "Date de publication", tri === "pub")}</select><button class="btn small" type="submit">Appliquer</button></form>
<p class="muted reveal">${list.length} œuvre${list.length > 1 ? "s" : ""}</p>
${slice.length ? `<div class="wgrid">${slice.map(workCard).join("")}</div>` : emptyBox("Aucune œuvre ne correspond", "Modifie la recherche ou les filtres.")}
${pages > 1 ? `<nav class="pager reveal" aria-label="Pages">${cur > 1 ? `<a href="${qs(cur - 1)}">← Précédent</a>` : "<span></span>"}<span>Page ${cur} / ${pages}</span>${cur < pages ? `<a href="${qs(cur + 1)}">Suivant →</a>` : "<span></span>"}</nav>` : ""}
</div></section>`;
    return layout({ title: "Catalogue des œuvres — neV.MANGA", description: "Catalogue des œuvres de neV.MANGA.", section: "oeuvres", path: "/oeuvres", body });
  },

  oeuvre(d, works, store, slug) {
    const w = works.find((x) => x.slug === slug);
    if (!w) return null;
    const beyond = w.slug === "project-beyond";
    const MOD = {
      personnages: ["Personnages", `${w.counts.personnages || 0} fiches`, "/beyond/personnages"], chapitres: ["Chapitres", `${w.counts.chapitres || 0} chapitres écrits`, "/beyond/chapitres"],
      sagas: ["Sagas et arcs", `${w.counts.sagas || 0} sagas · ${w.counts.arcs || 0} arcs`, "/beyond/sagas"], familles: ["Familles", `${w.counts.familles || 0} familles`, "/beyond/familles"],
      univers: ["Univers", "Le monde, l’Éveil, l’Écho", "/beyond/histoire"], carte: ["Carte vivante", `${w.counts.etats || 0} États`, "/beyond/nereth"], chronologie: ["Chronologie", "Les arcs dans l’ordre", "/beyond/chronologie"],
    };
    const mods = (w.modules || []).filter((m) => MOD[m] && beyond).map((m, i) => `<a class="tile reveal d${(i % 4) + 1} tilt" href="${MOD[m][2]}"><span class="num">0${i + 1}</span><h3>${esc(MOD[m][0])}</h3><p>${esc(MOD[m][1])}</p><b>Ouvrir ${arrow}</b></a>`).join("");
    const news = publicNews(store).filter((n) => n.work === w.slug).slice(0, 3);
    const items = beyond ? chapterItems(d, works) : [];
    const body = `<section class="work-hero w-${esc(w.slug)}"><div class="hero6-bg" aria-hidden="true"><i class="speed"></i><i class="tone"></i></div><div class="wrap work-hero-grid">${cover(w, true)}
<div class="work-hero-copy"><div class="kicker reveal"><a href="/oeuvres">CATALOGUE</a> / ${esc(w.title.toUpperCase())}</div><h1 class="reveal d1">${esc(w.title)}</h1>${w.tagline ? `<p class="hero6-sub reveal d2">${esc(w.tagline)}</p>` : ""}
<div class="badges reveal d3">${statusBadge(w)}${w.readable ? `<span class="badge ok"><i></i>${w.readable} chapitres à lire</span>` : `<span class="badge wait"><i></i>Aucune publication</span>`}</div>
<dl class="dl reveal d4"><div><dt>Genre</dt><dd>${esc(w.genre || "À définir")}</dd></div><div><dt>Statut</dt><dd>${esc(w.statusLabel)}</dd></div>${beyond ? "" : `<div><dt>Publication</dt><dd>Aucune date annoncée</dd></div>`}</dl>
<div class="actions reveal d5">${beyond ? `<a class="btn" href="/beyond/chapitres/1">Lire le chapitre 1 ${arrow}</a><a class="btn ghost" href="/beyond">Entrer dans l’univers</a>` : `<a class="btn ghost" href="/oeuvres">← Retour au catalogue</a>`}</div></div></div></section>
<section class="section tight"><div class="wrap narrow"><div class="kicker reveal">SYNOPSIS</div>${w.summary ? `<p class="lead reveal">${esc(w.summary)}</p>` : emptyBox("Fiche en préparation", "Le synopsis, les personnages et les ressources de cette œuvre seront ajoutés après validation de l’auteur. Rien n’est publié tant qu’il n’est pas confirmé.")}</div></section>
${mods ? `<section class="section tight"><div class="wrap"><div class="kicker reveal">EXPLORER L’ŒUVRE</div><div class="tiles">${mods}</div></div></section>` : ""}
${items.length ? `<section class="section tight"><div class="wrap"><div class="kicker reveal">LECTURE</div><div class="pubs">${items.map((it, i) => `<a class="pub reveal d${(i % 4) + 1}" href="${it.href}"><small>${esc(it.type.toUpperCase())} ${it.n}</small><h3>${esc(it.title)}</h3><em>${esc(it.sub)}</em><div class="badges"><span class="badge ok"><i></i>Chapitre écrit</span><span class="badge ${it.drawn ? "ok" : "wait"}"><i></i>${it.drawn ? "Dessiné" : "Dessin à venir"}</span></div></a>`).join("")}</div></div></section>` : ""}
${news.length ? `<section class="section tight"><div class="wrap"><div class="kicker reveal">ACTUALITÉS DE L’ŒUVRE</div><div class="newslist">${news.map((n) => newsCard(n, works)).join("")}</div></div></section>` : ""}`;
    return layout({ title: `${w.title} — neV.MANGA`, description: w.summary || `${w.title} — fiche en préparation sur neV.MANGA.`, section: "oeuvres", path: `/oeuvres/${w.slug}`, body });
  },

  bibliotheque(d, works, store, q) {
    const term = (q.get("q") || "").trim().slice(0, 60).toLowerCase(), oeuvre = q.get("oeuvre") || "", cat = q.get("cat") || "";
    const page = Math.max(1, parseInt(q.get("page"), 10) || 1);
    const CATS = { chapitres: "Chapitres", volumes: "Volumes", personnages: "Personnages", familles: "Familles", cartes: "Cartes et lieux", chronologies: "Chronologies", documents: "Documents", illustrations: "Illustrations" };
    const all = [];
    const bw = works.find((x) => x.slug === "project-beyond");
    if (bw) {
      for (const it of chapterItems(d, works)) all.push({ work: bw, cat: "chapitres", title: it.title, sub: it.sub, href: it.href, badge: ["ok", "Chapitre écrit"], badge2: [it.drawn ? "ok" : "wait", it.drawn ? "Dessiné" : "Dessin à venir"] });
      all.push({ work: bw, cat: "personnages", title: "Personnages", sub: `${d.people.length} fiches`, href: "/beyond/personnages", badge: ["ok", "Consultable"] });
      all.push({ work: bw, cat: "illustrations", title: "Portraits officiels", sub: `${d.people.filter((p) => p.img).length} portraits intégrés`, href: "/beyond/personnages", badge: ["ok", "Consultable"] });
      all.push({ work: bw, cat: "familles", title: "Familles", sub: `${d.families.length} familles`, href: "/beyond/familles", badge: ["ok", "Consultable"] });
      all.push({ work: bw, cat: "cartes", title: "Carte vivante de Néréth", sub: `${d.states.length} États, régions et axes`, href: "/beyond/nereth", badge: ["ok", "Interactive"] });
      all.push({ work: bw, cat: "chronologies", title: "Chronologie", sub: `${d.arcs.length} arcs`, href: "/beyond/chronologie", badge: ["ok", "Consultable"] });
      all.push({ work: bw, cat: "documents", title: "Histoire du monde", sub: "Prologue, Éveil, États, années 1 à 9", href: "/beyond/histoire", badge: ["ok", "Consultable"] });
      all.push({ work: bw, cat: "documents", title: "Règles de continuité", sub: "Canon, cadre de travail, hypothèses", href: "/beyond/continuite", badge: ["ok", "Consultable"] });
      all.push({ work: bw, cat: "volumes", title: "Volumes", sub: "12 tomes prévus, aucun publié", href: "/beyond/sagas", badge: ["wait", "À venir"] });
    }
    const counts = Object.fromEntries(Object.keys(CATS).map((k) => [k, all.filter((x) => x.cat === k).length]));
    const items = all.filter((x) => (!term || `${x.title} ${x.sub}`.toLowerCase().includes(term)) && (!oeuvre || x.work.slug === oeuvre) && (!cat || x.cat === cat));
    const pages = Math.max(1, Math.ceil(items.length / 24)), cur = Math.min(page, pages), slice = items.slice((cur - 1) * 24, cur * 24);
    const qs = (o) => { const u = new URLSearchParams(); const v = { q: term, oeuvre, cat, ...o }; for (const [k, x] of Object.entries(v)) if (x && x !== 1) u.set(k, x); const t = u.toString(); return `/bibliotheque${t ? "?" + t : ""}`; };
    const groups = works.filter((w) => oeuvre ? w.slug === oeuvre : true).map((w) => ({ w, rows: slice.filter((x) => x.work.slug === w.slug) })).filter((g) => g.rows.length || (!term && !cat));
    const body = `${pageHead("BIBLIOTHÈQUE", 'La bibliothèque<span class="dot">.</span>', "Les ressources de toutes les œuvres, classées par œuvre et par catégorie. Seul ce qui existe réellement est listé.")}
<section class="section tight"><div class="wrap">
<form class="toolbar reveal" method="get" action="/bibliotheque" role="search"><label class="field"><span aria-hidden="true">⌕</span><input name="q" type="search" value="${esc(term)}" placeholder="Rechercher une ressource…" aria-label="Rechercher" maxlength="60"></label>
<select name="oeuvre" aria-label="Œuvre"><option value="">Toutes les œuvres</option>${works.map((w) => `<option value="${esc(w.slug)}"${w.slug === oeuvre ? " selected" : ""}>${esc(w.title)}</option>`).join("")}</select><input type="hidden" name="cat" value="${esc(cat)}"><button class="btn small" type="submit">Filtrer</button></form>
<nav class="cats reveal" aria-label="Catégories"><a href="${qs({ cat: "" })}" class="${cat ? "" : "on"}">Tout <small>${all.length}</small></a>${Object.entries(CATS).map(([k, l]) => `<a href="${qs({ cat: k })}" class="${cat === k ? "on" : ""}">${l} <small>${counts[k]}</small></a>`).join("")}</nav>
${groups.map((g) => `<div class="lib-group"><div class="lg-head w-${esc(g.w.slug)}"><h2>${esc(g.w.title)}</h2><span class="badge st-${esc(g.w.status)}"><i></i>${esc(g.w.statusLabel)}</span></div>${g.rows.length ? `<div class="pubs">${g.rows.map((it, i) => `<a class="pub reveal d${(i % 4) + 1}" href="${it.href}"><small>${esc(CATS[it.cat].toUpperCase())}</small><h3>${esc(it.title)}</h3><em>${esc(it.sub)}</em><div class="badges"><span class="badge ${it.badge[0]}"><i></i>${esc(it.badge[1])}</span>${it.badge2 ? `<span class="badge ${it.badge2[0]}"><i></i>${esc(it.badge2[1])}</span>` : ""}</div></a>`).join("")}</div>` : emptyBox("Aucune ressource publiée", "Les contenus de cette œuvre apparaîtront ici après validation de l’auteur.")}</div>`).join("") || emptyBox("Aucun résultat", "Modifie la recherche ou les filtres.")}
${pages > 1 ? `<nav class="pager reveal" aria-label="Pages">${cur > 1 ? `<a href="${qs({ page: cur - 1 })}">← Précédent</a>` : "<span></span>"}<span>Page ${cur} / ${pages}</span>${cur < pages ? `<a href="${qs({ page: cur + 1 })}">Suivant →</a>` : "<span></span>"}</nav>` : ""}
</div></section>`;
    return layout({ title: "Bibliothèque — neV.MANGA", description: "Bibliothèque générale de neV.MANGA, classée par œuvre et par catégorie.", section: "bibliotheque", path: "/bibliotheque", body });
  },

  actualites(d, works, store) {
    const news = publicNews(store);
    const body = `${pageHead("ACTUALITÉS", 'Les annonces<span class="dot">.</span>', "Sorties, nouveautés et avancement des projets de neV.MANGA.")}
<section class="section tight"><div class="wrap narrow">${news.length ? `<div class="newslist">${news.map((n) => newsCard(n, works)).join("")}</div>` : emptyBox("Pas encore d’actualité", "Les annonces seront publiées ici depuis le Studio.")}</div></section>`;
    return layout({ title: "Actualités — neV.MANGA", description: "Actualités de neV.MANGA.", section: "actualites", path: "/actualites", body });
  },

  legal(kind) {
    const L = kind === "confidentialite";
    const body = `${pageHead(L ? "CONFIDENTIALITÉ" : "MENTIONS LÉGALES", L ? 'Politique de confidentialité<span class="dot">.</span>' : 'Mentions légales<span class="dot">.</span>', "Version provisoire, à valider par le responsable du site.")}
<section class="section tight"><div class="wrap narrow legal">${L ? `
<h2 class="h3">Données collectées</h2><p>Le site public ne demande aucun compte et ne dépose aucun cookie publicitaire. Les adresses IP servent uniquement à limiter les abus (compteurs temporaires en mémoire) et aux journaux techniques de l’hébergeur.</p>
<h2 class="h3">Studio</h2><p>L’espace Studio utilise un cookie de session strictement nécessaire (HttpOnly) pour authentifier les personnes autorisées.</p>
<h2 class="h3">Polices</h2><p>Les polices sont chargées depuis Google Fonts : le navigateur du visiteur contacte ce service lors de l’affichage.</p>
<h2 class="h3">Stockage local</h2><p>Les préférences de lecture (taille du texte, mode papier) sont conservées dans le navigateur du visiteur et ne sont jamais envoyées au serveur.</p>
<div class="todo"><b>À compléter par le responsable</b><span>Coordonnées de contact pour l’exercice des droits, durée de conservation précise.</span></div>` : `
<h2 class="h3">Éditeur</h2><p>neV.MANGA — studio indépendant. Responsable de publication : Neville HOSSOU DODO.</p>
<h2 class="h3">Hébergement</h2><p>Le site est hébergé sur la plateforme Render.</p>
<h2 class="h3">Propriété intellectuelle</h2><p>Les œuvres, personnages, illustrations, textes et univers présentés sur ce site sont la propriété de neV.MANGA et de leurs auteurs. Toute reproduction ou utilisation non autorisée est interdite.</p>
<h2 class="h3">Signalement</h2><p>Pour signaler un contenu, utiliser le contact du studio ci-dessous.</p>
<div class="todo"><b>À compléter par le responsable</b><span>Adresse ou courriel de contact, statut juridique du studio, conditions d’utilisation détaillées.</span></div>`}</div></section>`;
    return layout({ title: `${L ? "Confidentialité" : "Mentions légales"} — neV.MANGA`, description: "Informations légales neV.MANGA (version provisoire).", section: "", path: L ? "/confidentialite" : "/mentions-legales", body });
  },

  studio(authed, enabled) {
    const body = authed
      ? `<section class="section"><div class="wrap wide-wrap"><div class="studio-top"><div><div class="kicker">STUDIO · ÉDITORIAL</div><h1 class="studio-h">Centre de contrôle</h1></div><div class="studio-actions"><span id="save-state" class="save-state" aria-live="polite">Prêt</span><button class="subtle" id="logout" type="button">Se déconnecter</button></div></div><div id="studio-app" class="studio-app"><p class="muted">Chargement…</p></div></div></section>`
      : `<section class="section"><div class="wrap narrow"><div class="kicker">STUDIO</div><h1 class="studio-h">Accès réservé</h1>${enabled ? `<p class="lead">Cet espace est réservé à l’équipe éditoriale.</p><form id="login-form" class="draft-form" autocomplete="on"><label for="pw">Mot de passe</label><input id="pw" type="password" required autocomplete="current-password" maxlength="200"><button class="btn" type="submit">Se connecter ${arrow}</button><p id="login-msg" class="muted" role="alert"></p></form>` : `<div class="todo"><b>Studio verrouillé</b><span>Aucun mot de passe n’est configuré sur le serveur (variable STUDIO_PASSWORD, 8 caractères minimum). L’accès reste fermé tant qu’elle n’est pas définie.</span></div>`}</div></section>`;
    return layout({ title: "Studio — neV.MANGA", description: "Espace éditorial privé.", section: "studio", path: "/studio", body, noindex: true, scripts: ["/studio.js"] });
  },
};
