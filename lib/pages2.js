// Pages de la plateforme neV.MANGA (accueil, catalogue, pages d'œuvre, bibliothèque, actualités, Studio, mentions).
import { esc, layout, pageHead, portrait } from "./html.js";
import { STATUSES, workHref } from "./works.js";

const arrow = '<span aria-hidden="true">→</span>';
const PAGE = 12;
const genresOf = (w) => (w.genre ? w.genre.split("·").map((x) => x.trim()).filter(Boolean) : []);
const paras = (t) => String(t || "").split(/\n{2,}/).map((p) => `<p>${esc(p.trim())}</p>`).join("");
const fdate = (iso) => { try { return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); } catch { return ""; } };

const statusBadge = (w) => `<span class="badge st-${esc(w.status)}"><i></i>${esc(w.statusLabel)}</span>`;
const cover = (w, big = false) => w.cover
  ? `<div class="wcover${big ? " big" : ""}"><img src="${esc(w.cover)}" alt="Couverture de ${esc(w.title)}" loading="lazy" decoding="async"></div>`
  : `<div class="wcover typo${big ? " big" : ""}" role="img" aria-label="Couverture de ${esc(w.title)} (à venir)"><i class="speed"></i><b>${esc(w.title)}</b><small>${w.status === "preparation" ? "EN PRÉPARATION" : "COUVERTURE À VENIR"}</small></div>`;
const workCard = (w, i = 0) => `<a class="wcard reveal d${(i % 4) + 1}" href="${workHref(w)}">${cover(w)}<div class="wcard-body"><div class="badges">${statusBadge(w)}${w.readable ? `<span class="badge ok"><i></i>${w.readable} chapitres à lire</span>` : ""}</div><h3>${esc(w.title)}</h3><p>${w.summary ? esc(w.summary.length > 170 ? w.summary.slice(0, 167) + "…" : w.summary) : "Fiche en préparation : les informations seront ajoutées après validation de l’auteur."}</p><div class="meta foot"><span>${esc(w.genre ? w.genre.toUpperCase() : "GENRE À DÉFINIR")}</span><b>Voir la fiche ${arrow}</b></div></div></a>`;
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
    const items = chapterItems(d, works).slice(-4).reverse();
    const soon = works.filter((w) => w.status === "preparation" || w.status === "conception");
    const news = publicNews(store).slice(0, 3);
    const body = `
<section class="hero6 platform-hero">
  <div class="hero6-bg" aria-hidden="true"><img src="/assets/banniere-nev-manga.webp" alt="" decoding="async" fetchpriority="high"><i class="speed"></i><i class="tone"></i><canvas id="ink" class="ink"></canvas></div>
  <div class="wrap hero6-copy">
    <div class="kicker reveal"><span class="pulse"></span> MAISON DE CRÉATION · MANGA &amp; RÉCITS ILLUSTRÉS</div>
    <h1 class="hero6-title reveal d1">neV<span class="r">.</span><br><span>MANGA</span></h1>
    <p class="hero6-sub reveal d2">Beyond the frame.</p>
    <p class="lead reveal d3">Un studio indépendant qui crée, écrit et publie des mangas originaux. Chaque œuvre a son univers, ses personnages et ses chapitres : tout se découvre ici, au même endroit.</p>
    <div class="actions reveal d4"><a class="btn" href="/oeuvres">Découvrir le catalogue ${arrow}</a><a class="btn ghost" href="/bibliotheque">Ouvrir la bibliothèque</a></div>
    <div class="hero6-meta reveal d5"><span><b>${works.length}</b> œuvres au catalogue</span><span><b>${items.length ? d.chapters.length : 0}</b> chapitres à lire</span></div>
  </div>
  <a class="scroll-cue" href="#catalogue" aria-label="Descendre">DÉCOUVRIR <i></i></a>
</section>
<section class="section" id="catalogue"><div class="wrap">
  <div class="rail-head"><div><div class="kicker reveal">01 / CATALOGUE</div><h2 class="h2 reveal d1">Œuvres à découvrir<span class="dot">.</span></h2></div><a class="link reveal" href="/oeuvres">Tout le catalogue ${arrow}</a></div>
  <div class="wgrid">${works.map(workCard).join("")}</div>
</div></section>
${featured ? `<section class="section alt"><div class="wrap"><div class="kicker reveal">02 / À LA UNE</div>
  <a class="feature-work reveal" href="${workHref(featured)}">${cover(featured, true)}<div class="fw-copy"><div class="badges">${statusBadge(featured)}</div><h2>${esc(featured.title)}</h2>${featured.tagline ? `<p class="fw-tag">${esc(featured.tagline)}</p>` : ""}<p>${esc(featured.summary || "Fiche en préparation.")}</p><span class="btn">Entrer dans l’univers ${arrow}</span></div></a>
</div></section>` : ""}
<section class="section"><div class="wrap"><div class="rail-head"><div><div class="kicker reveal">03 / DERNIÈRES PUBLICATIONS</div><h2 class="h2 reveal d1">À lire maintenant<span class="dot">.</span></h2></div><a class="link reveal" href="/bibliotheque">Bibliothèque ${arrow}</a></div>
  ${items.length ? `<div class="pubs">${items.map((it, i) => `<a class="pub reveal d${(i % 4) + 1}" href="${it.href}"><small>${esc(it.work.title)} · ${esc(it.type.toUpperCase())}</small><h3>${esc(it.title)}</h3><em>${esc(it.sub)}</em><div class="badges"><span class="badge ok"><i></i>Chapitre écrit</span><span class="badge ${it.drawn ? "ok" : "wait"}"><i></i>${it.drawn ? "Dessiné" : "Dessin à venir"}</span></div></a>`).join("")}</div>` : emptyBox("Aucune publication pour le moment", "Les chapitres apparaîtront ici dès leur publication.")}
</div></section>
<section class="section alt"><div class="wrap"><div class="kicker reveal">04 / PROCHAINEMENT</div><h2 class="h2 reveal d1">En préparation<span class="dot">.</span></h2>
  ${soon.length ? `<div class="soon-row">${soon.map((w, i) => `<a class="soon-card reveal d${(i % 4) + 1}" href="${workHref(w)}"><b>${esc(w.title)}</b><span>${esc(w.statusLabel)}</span><small>Aucune date annoncée</small></a>`).join("")}</div>` : emptyBox("Aucun projet en préparation", "Les prochaines créations seront présentées ici.")}
</div></section>
<section class="section"><div class="wrap"><div class="rail-head"><div><div class="kicker reveal">05 / ACTUALITÉS</div><h2 class="h2 reveal d1">Les annonces<span class="dot">.</span></h2></div><a class="link reveal" href="/actualites">Toutes les actualités ${arrow}</a></div>
  ${news.length ? `<div class="newslist">${news.map((n) => newsCard(n, works)).join("")}</div>` : emptyBox("Pas encore d’actualité", "Les annonces de sorties, de nouveautés et d’avancement seront publiées ici.")}
</div></section>
<section class="section alt"><div class="wrap split"><div><div class="kicker reveal">06 / LE STUDIO</div><h2 class="h2 reveal d1">Créer, écrire,<br><span>publier.</span></h2></div>
  <div><p class="lead reveal d2">neV.MANGA réunit la conception des univers, l’écriture, la continuité et la production des planches. Chaque œuvre garde sa propre identité ; la plateforme les rassemble dans une même maison éditoriale.</p>
  <ol class="steps">${[["Concevoir", "Définir le concept et les fondations."], ["Développer", "Construire personnages et récits."], ["Consolider", "Vérifier la cohérence et la continuité."], ["Produire", "Préparer chapitres et planches."]].map(([t, s], i) => `<li class="reveal d${i + 1}"><span>0${i + 1}</span><b>${t}</b><small>${s}</small></li>`).join("")}</ol></div></div></section>`;
    return layout({ title: "neV.MANGA — maison de création manga", description: "neV.MANGA : plateforme de mangas originaux — catalogue, œuvres, chapitres et univers.", section: "home", path: "/", body, intro: true });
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
    const body = `<section class="work-hero"><div class="hero6-bg" aria-hidden="true"><i class="speed"></i><i class="tone"></i></div><div class="wrap work-hero-grid">${cover(w, true)}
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
    const term = (q.get("q") || "").trim().slice(0, 60).toLowerCase(), oeuvre = q.get("oeuvre") || "";
    const page = Math.max(1, parseInt(q.get("page"), 10) || 1);
    let items = chapterItems(d, works).filter((it) => (!term || `${it.title} ${it.sub}`.toLowerCase().includes(term)) && (!oeuvre || it.work.slug === oeuvre));
    const pages = Math.max(1, Math.ceil(items.length / PAGE)), cur = Math.min(page, pages);
    const slice = items.slice((cur - 1) * PAGE, cur * PAGE);
    const qs = (p) => { const u = new URLSearchParams(); if (term) u.set("q", term); if (oeuvre) u.set("oeuvre", oeuvre); if (p > 1) u.set("page", p); const s = u.toString(); return `/bibliotheque${s ? "?" + s : ""}`; };
    const body = `${pageHead("BIBLIOTHÈQUE", 'Tout ce qui se lit<span class="dot">.</span>', "Les contenus accessibles de toutes les œuvres. Seules les publications réellement disponibles sont listées.")}
<section class="section tight"><div class="wrap">
<form class="toolbar reveal" method="get" action="/bibliotheque" role="search"><label class="field"><span aria-hidden="true">⌕</span><input name="q" type="search" value="${esc(term)}" placeholder="Rechercher un chapitre…" aria-label="Rechercher" maxlength="60"></label>
<select name="oeuvre" aria-label="Œuvre"><option value="">Toutes les œuvres</option>${works.map((w) => `<option value="${esc(w.slug)}"${w.slug === oeuvre ? " selected" : ""}>${esc(w.title)}</option>`).join("")}</select><button class="btn small" type="submit">Filtrer</button></form>
${slice.length ? `<div class="pubs">${slice.map((it, i) => `<a class="pub reveal d${(i % 4) + 1}" href="${it.href}"><small>${esc(it.work.title)} · ${esc(it.type.toUpperCase())}</small><h3>${esc(it.title)}</h3><em>${esc(it.sub)}</em><div class="badges"><span class="badge ok"><i></i>Chapitre écrit</span><span class="badge ${it.drawn ? "ok" : "wait"}"><i></i>${it.drawn ? "Dessiné" : "Dessin à venir"}</span></div></a>`).join("")}</div>` : emptyBox("Aucune publication disponible", term || oeuvre ? "Aucun résultat pour ces critères." : "Les chapitres apparaîtront ici dès leur publication.")}
${pages > 1 ? `<nav class="pager reveal" aria-label="Pages">${cur > 1 ? `<a href="${qs(cur - 1)}">← Précédent</a>` : "<span></span>"}<span>Page ${cur} / ${pages}</span>${cur < pages ? `<a href="${qs(cur + 1)}">Suivant →</a>` : "<span></span>"}</nav>` : ""}
<div class="kicker reveal">RESSOURCES DE PROJECT: BEYOND</div>
<div class="libs"><a class="lib tilt" href="/beyond/nereth"><span class="lib-icon">◎</span><h3>Carte vivante</h3><p>Néréth, ses États et ses régions.</p><small>EXPLORER</small></a><a class="lib tilt" href="/beyond/personnages"><span class="lib-icon">☗</span><h3>Personnages</h3><p>Fiches individuelles.</p><small>CONSULTER</small></a><a class="lib tilt" href="/beyond/familles"><span class="lib-icon">❖</span><h3>Familles</h3><p>Familles et leurs membres.</p><small>CONSULTER</small></a><a class="lib tilt" href="/beyond/chronologie"><span class="lib-icon">◷</span><h3>Chronologie</h3><p>Arcs dans l’ordre.</p><small>CONSULTER</small></a></div>
</div></section>`;
    return layout({ title: "Bibliothèque — neV.MANGA", description: "Bibliothèque de neV.MANGA : chapitres et ressources disponibles.", section: "bibliotheque", path: "/bibliotheque", body });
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
