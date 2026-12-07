// Pages rendues côté serveur à partir de data/content.json. Aucun récit n'est inventé :
// là où le texte de l'auteur manque, un emplacement explicite est affiché.
import { esc, initials, layout, portrait, pageHead } from "./html.js";

const TODO = (what) => `<div class="todo"><b>À compléter par l'auteur</b><span>${esc(what)}</span></div>`;
const arrow = '<span aria-hidden="true">→</span>';
const romans = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

const pad2 = (n) => String(n).padStart(2, "0");
const sagaTitle = (s) => s.name.replace(/^Saga [IVX]+\s*—\s*/, "");
const badges = (c) => `<span class="badge ok"><i></i>Chapitre écrit</span><span class="badge ${c.drawn ? "ok" : "wait"}"><i></i>${c.drawn ? "Chapitre dessiné" : "Dessin à venir"}</span>`;
const poster = (c, i = 0) => `<a class="poster reveal d${(i % 4) + 1}" href="/beyond/chapitres/${c.n}"><div class="poster-art" aria-hidden="true"><b>${pad2(c.n)}</b><i class="speed"></i></div><div class="poster-body"><small>CHAPITRE ${c.n}</small><h3>${esc(c.fr)}</h3><em>${esc(c.en)}</em><div class="badges">${badges(c)}</div></div></a>`;
const rail = (id, kicker, title, link, items) => `<section class="section rail-sec"><div class="wrap"><div class="rail-head"><div><div class="kicker reveal">${esc(kicker)}</div><h2 class="h2 reveal d1">${title}</h2></div><div class="rail-ctl"><a class="link reveal" href="${link[0]}">${esc(link[1])} ${arrow}</a><button type="button" class="rail-btn" data-rail="${id}" data-dir="-1" aria-label="Précédent">←</button><button type="button" class="rail-btn" data-rail="${id}" data-dir="1" aria-label="Suivant">→</button></div></div></div><div class="rail" id="${id}" tabindex="0">${items}</div></section>`;

function stats(d) {
  return [
    [d.sagas.length, "sagas"], [d.arcs.length, "arcs"], [d.chapters.length, "chapitres écrits"], [d.people.length, "personnages"],
  ].map(([n, l], i) => `<div class="stat reveal d${i + 1}"><b data-count="${n}">${n}</b><span>${esc(l)}</span></div>`).join("");
}

export const pages = {
  home(d) {
    const first = d.chapters[0];
    const body = `
<section class="hero6">
  <div class="hero6-bg" aria-hidden="true"><img src="/assets/banniere-nev-manga.webp" alt="" decoding="async" fetchpriority="high"><i class="speed"></i><i class="tone"></i><canvas id="ink" class="ink"></canvas></div>
  <div class="wrap hero6-copy">
    <div class="kicker reveal"><span class="pulse"></span> UNIVERS N°001 · MANGA ORIGINAL</div>
    <h1 class="hero6-title reveal d1">PROJECT:<br><span>BEYOND</span></h1>
    <p class="hero6-sub reveal d2">${esc(d.project.subtitle)}</p>
    <p class="lead reveal d3">${esc(d.project.summary)}</p>
    <div class="actions reveal d4"><a class="btn" href="/beyond/chapitres/1">Lire le chapitre 1 ${arrow}</a><a class="btn ghost" href="/beyond">Explorer l'univers</a><a class="link" href="/beyond/nereth">Carte vivante ${arrow}</a></div>
    <div class="hero6-meta reveal d5"><span><b>${d.chapters.length}</b> chapitres écrits</span><span><b>${d.arcs.length}</b> arcs</span><span><b>${d.states.length}</b> États</span><span><b>${d.people.length}</b> personnages</span></div>
  </div>
  <a class="scroll-cue" href="#chapitres" aria-label="Descendre">DÉCOUVRIR <i></i></a>
</section>
<div class="ticker" aria-hidden="true"><div class="ticker-track"><span>L'ÉVEIL</span><i>✳</i><span>L'ÉCHO</span><i>✳</i><span>NÉRÉTH</span><i>✳</i><span>VÉRÉNIA</span><i>✳</i><span>DRAKOR</span><i>✳</i><span>ELDORIA</span><i>✳</i><span>NOCTERRE</span><i>✳</i><span>SOLMÉRA</span><i>✳</i><span>L'ÉVEIL</span><i>✳</i><span>L'ÉCHO</span><i>✳</i><span>NÉRÉTH</span><i>✳</i><span>VÉRÉNIA</span><i>✳</i><span>DRAKOR</span><i>✳</i><span>ELDORIA</span><i>✳</i><span>NOCTERRE</span><i>✳</i><span>SOLMÉRA</span><i>✳</i></div></div>
<div id="chapitres"></div>
${rail("r-chap", "LIRE", "Les chapitres<span class=\"dot\">.</span>", ["/beyond/chapitres", "Tous les chapitres"], d.chapters.map(poster).join("") + `<div class="poster soon"><div class="poster-art" aria-hidden="true"><b>${pad2(d.chapters.length + 1)}</b></div><div class="poster-body"><small>PROCHAINEMENT</small><h3>La suite s'écrit</h3><em>${d.totalChapters} chapitres prévus</em></div></div>`)}
${rail("r-saga", "RÉCIT", "Les sagas<span class=\"dot\">.</span>", ["/beyond/sagas", "Toutes les sagas"], d.sagas.map((sg, i) => `<a class="saga-card reveal d${(i % 4) + 1}" href="/beyond/sagas/${sg.n}"><span class="roman">${romans[sg.n]}</span><small>${esc(sg.range.toUpperCase())}</small><h3>${esc(sagaTitle(sg))}</h3><p>${sg.arcs.length} arcs</p><b>Ouvrir ${arrow}</b></a>`).join(""))}
${rail("r-pers", "ILS AVANCENT", "Les personnages<span class=\"dot\">.</span>", ["/beyond/personnages", "Tous les personnages"], d.main.map((c, i) => `<a class="cast reveal d${(i % 4) + 1}" href="/beyond/personnages/${c.slug}">${portrait(c)}<div><small>${esc(c.role.toUpperCase())}</small><h3>${esc(c.name)}</h3></div></a>`).join(""))}
<section class="section map-cta"><div class="wrap"><a class="map-teaser reveal" href="/beyond/nereth"><img src="/assets/carte-nereth.webp" alt="Carte de Néréth" loading="lazy" decoding="async"><div><div class="kicker">CARTE VIVANTE</div><h2 class="h2">Néréth,<br><span>région par région.</span></h2><p>Touche un État sur la carte : capitale, régions, relations et histoire s'ouvrent aussitôt.</p><span class="btn">Explorer la carte ${arrow}</span></div></a></div></section>
<section class="section"><div class="wrap"><div class="kicker reveal">LES FAMILLES</div><h2 class="h2 reveal d1">Sept familles<span class="dot">.</span></h2>
<div class="families home-fam">${d.families.map((f, i) => `<a class="fam-card reveal d${(i % 4) + 1}" href="/beyond/familles/${f.slug}">${f.photo ? `<img src="${esc(f.photo)}" alt="${esc(f.name)}" loading="lazy" decoding="async">` : ""}<div><small>${esc(f.place.toUpperCase())}</small><h3>${esc(f.name)}</h3></div></a>`).join("")}</div></div></section>
<section class="section"><div class="wrap"><div class="stats">${stats(d)}</div></div></section>
<section class="section alt"><div class="wrap split">
  <div><div class="kicker reveal">STUDIO</div><h2 class="h2 reveal d1">De l'idée<br>à <span>l'œuvre.</span></h2><p class="lead reveal d2">Le studio organise les projets autour de quatre étapes : conception, développement, continuité et production.</p><a class="btn reveal d3" href="/studio">Ouvrir le studio ${arrow}</a></div>
  <ol class="steps">${[["Concevoir", "Définir le concept et les fondations."], ["Développer", "Construire les personnages et les récits."], ["Consolider", "Vérifier la cohérence et la continuité."], ["Produire", "Préparer les chapitres et les supports."]].map(([t, sub], i) => `<li class="reveal d${i + 1}"><span>0${i + 1}</span><b>${t}</b><small>${sub}</small></li>`).join("")}</ol>
</div></section>`;
    return layout({ title: "neV.MANGA — Studio & univers", description: "neV.MANGA — portail des œuvres, univers et créations manga.", section: "home", path: "/", body, intro: true });
  },

  oeuvres(d, q) {
    const term = (q.get("q") || "").trim().slice(0, 60).toLowerCase();
    const status = q.get("statut") || "all";
    const visible = (`project beyond ${d.project.summary} ${d.project.genre}`.toLowerCase().includes(term)) && (status === "all" || status === "development");
    const card = `<a class="work reveal tilt" href="/beyond"><div class="work-art" aria-hidden="true"><i class="orbit a"></i><i class="orbit b"></i><span>BEYOND</span></div><div class="work-body"><div class="meta"><span>UNIVERS N°001</span><span>EN DÉVELOPPEMENT</span></div><h3>PROJECT: BEYOND</h3><p>${esc(d.project.summary)}</p><div class="meta foot"><span>${esc(d.project.genre.toUpperCase())}</span><b>Explorer ${arrow}</b></div></div></a>`;
    const body = `${pageHead("01 / CATALOGUE", 'Les œuvres<span class="dot">.</span>', "Les projets du studio neV.MANGA.")}
<section class="section tight"><div class="wrap">
<form class="toolbar reveal" method="get" action="/oeuvres" role="search"><label class="field"><span aria-hidden="true">⌕</span><input name="q" type="search" value="${esc(term)}" placeholder="Rechercher une œuvre…" aria-label="Rechercher une œuvre" maxlength="60"></label>
<select name="statut" aria-label="Filtrer par statut"><option value="all"${status === "all" ? " selected" : ""}>Tous les statuts</option><option value="development"${status === "development" ? " selected" : ""}>En développement</option><option value="published"${status === "published" ? " selected" : ""}>Publié</option></select><button class="btn small" type="submit">Filtrer</button></form>
<div class="works">${visible ? card : '<div class="empty">Aucune œuvre ne correspond à cette recherche.</div>'}</div></div></section>`;
    return layout({ title: "Les œuvres — neV.MANGA", description: "Catalogue des œuvres du studio neV.MANGA.", section: "oeuvres", path: "/oeuvres", body });
  },

  beyond(d) {
    const tiles = [
      ["/beyond/histoire", "Histoire", "Le monde, l'Éveil et le point de départ du récit."],
      ["/beyond/chapitres", "Chapitres", `${d.chapters.length} chapitres écrits à lire, ${d.totalChapters} prévus au total.`],
      ["/beyond/sagas", "Sagas", `${d.sagas.length} sagas et ${d.arcs.length} arcs : ouvre une saga pour voir ses arcs et ses chapitres.`],
      ["/beyond/personnages", "Personnages", `${d.main.length} personnages principaux et ${d.secondary.length} figures de leur entourage.`],
      ["/beyond/familles", "Familles", `${d.families.length} familles identifiées, avec leurs membres.`],
      ["/beyond/nereth", "Néréth", `Carte vivante : touche un État pour ouvrir ses détails.`],
      ["/beyond/chronologie", "Chronologie", "Les arcs dans l'ordre, du premier au dernier."],
      ["/beyond/continuite", "Continuité", "Les règles qui distinguent le canon des hypothèses."],
    ].map(([h, t, s], i) => `<a class="tile reveal d${(i % 4) + 1} tilt" href="${h}"><span class="num">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(s)}</p><b>Ouvrir ${arrow}</b></a>`).join("");
    const body = `
<section class="beyond-hero"><div class="hero-bg" aria-hidden="true"><i class="orb o1" data-parallax="0.14"></i><i class="orb o2" data-parallax="-0.1"></i><i class="grid-lines"></i><i class="orbit a"></i><i class="orbit b"></i></div>
<div class="wrap">
<div class="kicker reveal">02 / UNIVERS N°001 · ŒUVRE ORIGINALE</div>
<h1 class="mega reveal d1">PROJECT:<br><span>BEYOND</span></h1>
<p class="sub reveal d2">${esc(d.project.subtitle)}</p>
<p class="lead reveal d3">${esc(d.project.summary)}</p>
<div class="facts reveal d4">
<div><small>MONDE</small><b>${esc(d.project.world)}</b></div><div><small>ÉVÉNEMENT FONDATEUR</small><b>${esc(d.project.event)}</b></div><div><small>STATUT</small><b>${esc(d.project.status)}</b></div><div><small>GENRE</small><b>${esc(d.project.genre)}</b></div></div>
<div class="actions reveal d5"><a class="btn" href="/beyond/chapitres/1">Lire le chapitre 1 ${arrow}</a><a class="btn ghost" href="/beyond/histoire">Lire l'histoire du monde</a><a class="link" href="/beyond/nereth">Voir la carte de Néréth ${arrow}</a></div>
</div></section>
<section class="section"><div class="wrap"><div class="kicker reveal">EXPLORER L'UNIVERS</div><div class="tiles">${tiles}</div></div></section>`;
    return layout({ title: "PROJECT: BEYOND — neV.MANGA", description: d.project.summary, section: "beyond", path: "/beyond", body });
  },

  histoire(d) {
    const chapters = (d.story || []).map((chapter, i) => `<article class="story-block reveal d${(i % 3) + 1}" id="histoire-${i + 1}"><span class="story-n">${pad2(i + 1)}</span>
<small>${esc(chapter.kicker)}</small><h2>${esc(chapter.title)}</h2>
${(chapter.paragraphs || []).map((paragraph) => `<p>${esc(paragraph)}</p>`).join("")}
</article>`).join("");
    const body = `${pageHead("HISTOIRE", 'Un monde transformé,<br><span>pas effondré.</span>', esc(d.project.summary))}
<section class="section tight"><div class="wrap narrow">
<article class="story-block reveal"><small>LE MONDE</small><h2>${esc(d.project.world)}</h2><p>Cinq États, ${esc(d.world.total)} sur ${esc(d.world.area)}. Chaque État adapte sa société aux manifestations surnaturelles à sa manière.</p></article>
<article class="story-block reveal"><small>L'ÉVÉNEMENT FONDATEUR</small><h2>${esc(d.project.event)}</h2><p>L'Éveil marque le début d'une ère où le surnaturel apparaît sans faire s'effondrer le monde contemporain.</p></article>
<article class="story-block reveal"><small>REPÈRE DE CONTINUITÉ</small><h2>L'Écho</h2><p>${esc(d.project.notes)}</p></article>
${chapters || TODO("Récit d'introduction à compléter par l'auteur.")}
<div class="next-row reveal"><a class="btn" href="/beyond/chapitres/1">Lire le chapitre 1 ${arrow}</a><a class="btn ghost" href="/beyond/sagas">Découvrir les sagas</a><a class="link" href="/beyond/personnages">Rencontrer les personnages ${arrow}</a></div>
</div></section>`;
    return layout({ title: "Histoire — PROJECT: BEYOND", description: "Histoire de Néréth, de l'Année 0 à l'incident de Valdéris.", section: "beyond", path: "/beyond/histoire", body });
  },

  sagas(d) {
    const cards = d.sagas.map((sg, i) => { const nch = sg.arcs.reduce((t, a) => t + a.chapters.length, 0); return `<a class="saga reveal d${(i % 3) + 1} tilt" href="/beyond/sagas/${sg.n}"><span class="roman">${romans[sg.n]}</span><small>${esc(sg.range.toUpperCase())}</small><h3>${esc(sagaTitle(sg))}</h3><p>${sg.arcs.length} arcs${nch ? ` · ${nch} chapitre${nch > 1 ? "s" : ""} écrit${nch > 1 ? "s" : ""}` : ""}</p><div class="mini-arcs">${sg.arcs.map((a) => `<i class="${a.chapters.length ? "on" : ""}" title="Arc ${a.n}"></i>`).join("")}</div><b>Ouvrir la saga ${arrow}</b></a>`; }).join("");
    const body = `${pageHead("RÉCIT", 'Les sagas<span class="dot">.</span>', `${d.sagas.length} sagas, ${d.arcs.length} arcs. Ouvre une saga pour découvrir ses arcs, puis ses chapitres.`)}
<section class="section tight"><div class="wrap"><div class="sagas">${cards}</div></div></section>`;
    return layout({ title: "Les sagas — PROJECT: BEYOND", description: "Les sagas de PROJECT: BEYOND.", section: "beyond", path: "/beyond/sagas", body });
  },

  saga(d, n) {
    const sg = d.sagas.find((x) => x.n === n);
    if (!sg) return null;
    const prev = d.sagas.find((x) => x.n === n - 1), next = d.sagas.find((x) => x.n === n + 1);
    const arcs = sg.arcs.map((a, i) => `<article class="arc reveal d${(i % 3) + 1}" id="arc-${a.n}"><span class="arc-n">${pad2(a.n)}</span><div><h3>${esc(a.title)}</h3><p>${esc(a.desc)}</p>
<div class="chips-row"><small>Chapitres ${a.c1}–${a.c2}</small>${Array.from({ length: a.c2 - a.c1 + 1 }, (_, k) => { const c = a.chapters.find((x) => x.n === a.c1 + k); return c ? `<a class="chip ok" href="/beyond/chapitres/${c.n}">Ch. ${c.n} · ${esc(c.fr)}</a>` : `<span class="chip wait">Ch. ${a.c1 + k} · à écrire</span>`; }).join("")}</div></div></article>`).join("");
    const body = `<section class="page-head saga-head"><div class="wrap"><span class="roman big" aria-hidden="true">${romans[sg.n]}</span><div class="kicker reveal">SAGA ${romans[sg.n]} · ${esc(sg.range.toUpperCase())}</div><h1 class="reveal d1">${esc(sagaTitle(sg))}</h1><p class="lead reveal d2">${sg.arcs.length} arcs. Les chapitres écrits sont lisibles ; les autres s'ajoutent au fil de l'écriture.</p></div></section>
<section class="section tight"><div class="wrap narrow"><div class="arcs">${arcs}</div>
<div class="pager reveal">${prev ? `<a href="/beyond/sagas/${prev.n}">← Saga ${romans[prev.n]}</a>` : "<span></span>"}<a href="/beyond/sagas">Toutes les sagas</a>${next ? `<a href="/beyond/sagas/${next.n}">Saga ${romans[next.n]} →</a>` : "<span></span>"}</div></div></section>`;
    return layout({ title: `${sg.name} — PROJECT: BEYOND`, description: `${sg.name} : ${sg.arcs.length} arcs.`, section: "beyond", path: `/beyond/sagas/${sg.n}`, body });
  },

  chapitres(d) {
    const w = d.chapters.length, dr = d.chapters.filter((c) => c.drawn).length, T = d.totalChapters;
    const arc1 = d.arcs[0];
    const body = `${pageHead("LIRE", 'Les chapitres<span class="dot">.</span>', "Chaque chapitre écrit est lisible en entier. Les chapitres dessinés (planches) viennent ensuite, chapitre après chapitre.")}
<section class="section tight"><div class="wrap">
<div class="progress-box reveal"><div><small>CHAPITRES ÉCRITS</small><b>${w}<span> / ${T}</span></b><div class="bar"><i data-w="${(w / T * 100).toFixed(1)}"></i></div></div><div><small>CHAPITRES DESSINÉS</small><b>${dr}<span> / ${T}</span></b><div class="bar draw"><i data-w="${(dr / T * 100).toFixed(1)}"></i></div></div></div>
<div class="legend-row reveal"><span class="badge ok"><i></i>Chapitre écrit : à lire</span><span class="badge wait"><i></i>Dessin à venir : planches en préparation</span></div>
${[...new Set(d.chapters.map((c) => c.arc))].map((an) => { const ar = d.arcs.find((x) => x.n === an); return `<div class="kicker reveal">ARC ${pad2(an)} · ${esc(ar.title.toUpperCase())}</div><div class="posters">${d.chapters.filter((c) => c.arc === an).map(poster).join("")}</div>`; }).join("")}
<p class="muted reveal">Les chapitres suivants (arcs 2 à ${d.arcs.length}) seront publiés ici dès leur écriture. Découpage prévu : 4 chapitres pour l'arc 1, puis 3 par arc.</p>
<div class="next-row reveal"><a class="btn" href="/beyond/sagas">Voir les sagas et les arcs ${arrow}</a></div></div></section>`;
    return layout({ title: "Chapitres — PROJECT: BEYOND", description: "Les chapitres de PROJECT: BEYOND.", section: "chapitres", path: "/beyond/chapitres", body });
  },

  chapitre(d, n) {
    const c = d.chapters.find((x) => x.n === n);
    if (!c) return null;
    const prev = d.chapters.find((x) => x.n === n - 1), next = d.chapters.find((x) => x.n === n + 1);
    const paras = c.paragraphs.map((t) => `<p${/^[«“]/.test(t) ? ' class="dlg"' : ""}>${esc(t)}</p>`).join("");
    const after = c.afterword ? `<aside class="afterword"><small>${esc(c.afterword.kicker)}</small><h2>${esc(c.afterword.title)}</h2>${c.afterword.paragraphs.map((t) => `<p>${esc(t)}</p>`).join("")}</aside>` : "";
    const body = `<article class="reader" id="reader"><header class="reader-head"><div class="wrap narrow"><div class="kicker reveal">CHAPITRE ${c.n} · ARC ${c.arc}</div><h1 class="reveal d1">${esc(c.fr)}</h1><p class="reader-en reveal d2">${esc(c.en)}</p><div class="badges reveal d3">${badges(c)}</div>
<div class="reader-tools reveal d4" role="group" aria-label="Confort de lecture"><button type="button" data-size="-1" aria-label="Réduire le texte">A−</button><button type="button" data-size="1" aria-label="Agrandir le texte">A+</button><button type="button" data-paper aria-pressed="false">Mode papier</button><span>${c.paragraphs.length} paragraphes · ${Math.max(1, Math.round(c.paragraphs.join(" ").split(/\s+/).length / 200))} min</span></div></div></header>
<div class="wrap narrow reader-text">${paras}${after}</div>
<div class="wrap narrow"><nav class="chap-nav" aria-label="Chapitres">${prev ? `<a href="/beyond/chapitres/${prev.n}"><small>← CHAPITRE ${prev.n}</small><b>${esc(prev.fr)}</b></a>` : `<a href="/beyond/chapitres"><small>←</small><b>Tous les chapitres</b></a>`}${next ? `<a class="next" href="/beyond/chapitres/${next.n}"><small>CHAPITRE ${next.n} →</small><b>${esc(next.fr)}</b></a>` : `<div class="next soon"><small>PROCHAINEMENT</small><b>Chapitre ${c.n + 1} : en écriture</b></div>`}</nav></div></article>`;
    return layout({ title: `Chapitre ${c.n} — ${c.fr} — PROJECT: BEYOND`, description: `Chapitre ${c.n} : ${c.en} — ${c.fr}.`, section: "chapitres", path: `/beyond/chapitres/${c.n}`, body });
  },

  personnages(d) {
    const portraits = d.people.filter((c) => c.img).length;
    const main = d.main.map((c, i) => `<a class="char reveal d${(i % 3) + 1} tilt" href="/beyond/personnages/${c.slug}">${portrait(c)}<div class="char-body"><small>${esc(c.role.toUpperCase())}</small><h3>${esc(c.name)}</h3><p>${esc(c.summary)}</p><b>Consulter la fiche ${arrow}</b></div></a>`).join("");
    const sec = d.secondary.map((c, i) => `<a class="char small reveal d${(i % 4) + 1}" href="/beyond/personnages/${c.slug}">${portrait(c, "sm")}<div class="char-body"><small>SECONDAIRE</small><h3>${esc(c.name)}</h3><p>${esc(c.role)}</p></div></a>`).join("");
    const body = `${pageHead("PERSONNAGES", 'Ceux qui avancent<span class="dot">.</span>', `${d.main.length} personnages principaux et ${d.secondary.length} personnages secondaires : ${d.people.length} fiches individuelles. ${portraits} portraits sont actuellement intégrés ; les autres fiches restent consultables sans portrait final.`)}
<section class="section tight"><div class="wrap"><div class="chars">${main}</div>
<h2 class="h3 reveal">Entourage et personnages secondaires</h2><div class="chars dense">${sec}</div></div></section>`;
    return layout({ title: "Personnages — PROJECT: BEYOND", description: "Les personnages de PROJECT: BEYOND.", section: "beyond", path: "/beyond/personnages", body });
  },

  personnage(d, slug) {
    const c = d.people.find((p) => p.slug === slug);
    if (!c) return null;
    const idx = d.main.findIndex((p) => p.slug === slug);
    const fam = d.families.find((f) => f.members.some((m) => m.person && m.person.slug === slug));
    const profileMeta = c.kind === "secondary" ? "<dl class=\"dl\">" +
      (c.age ? "<div><dt>Âge</dt><dd>" + esc(c.age) + "</dd></div>" : "") +
      (c.height ? "<div><dt>Taille</dt><dd>" + esc(c.height) + "</dd></div>" : "") +
      (c.origin ? "<div><dt>Origine / situation</dt><dd>" + esc(c.origin) + "</dd></div>" : "") +
      (c.status ? "<div><dt>Statut</dt><dd>" + esc(c.status) + "</dd></div>" : "") +
      (c.ability ? "<div><dt>Capacité</dt><dd>" + esc(c.ability) + "</dd></div>" : "") + "</dl>" + (c.quote ? "<blockquote class=\"quote\">« " + esc(c.quote) + " »</blockquote>" : "") : "";
    const extraSections = profileMeta + (c.sections || []).map((section) => "<section class=\"profile-extra\"><h2 class=\"h3\">" + esc(section.title) + "</h2><p>" + esc(section.text) + "</p></section>").join("");
    const detail = c.kind === "main"
      ? `<dl class="dl"><div><dt>Âge</dt><dd>${esc(c.age)}</dd></div>${c.height?`<div><dt>Taille</dt><dd>${esc(c.height)}</dd></div>`:""}<div><dt>Origine</dt><dd>${esc(c.origin)}</dd></div><div><dt>Statut</dt><dd>${esc(c.status)}</dd></div></dl>
${c.quote?`<blockquote class="quote">« ${esc(c.quote)} »</blockquote>`:""}<h2 class="h3">Personnalité et trajectoire</h2><p>${esc(c.summary)}</p>
<h2 class="h3">Capacité</h2><p><b>${esc(c.ability)}</b><br>${esc(c.abilitySummary)}</p>
<h2 class="h3">Relations</h2><p>${esc(c.relations)}</p>`
      : `<dl class="dl"><div><dt>Rôle connu</dt><dd>${esc(c.role)}</dd></div></dl><h2 class="h3">Repère documentaire</h2><p>${esc(c.note)}</p><div class="notice">Fiche partielle : les informations non établies ne sont pas complétées artificiellement.</div>`;
    const prev = idx > 0 ? d.main[idx - 1] : null, next = idx >= 0 && idx < d.main.length - 1 ? d.main[idx + 1] : null;
    const body = `<section class="section"><div class="wrap profile"><div class="profile-img reveal">${portrait(c, "lg")}</div>
<div class="profile-body"><div class="kicker reveal">${c.kind === "main" ? esc(c.role.toUpperCase()) : "PERSONNAGE SECONDAIRE"}</div><h1 class="reveal d1">${esc(c.name)}</h1><div class="reveal d2">${detail}${extraSections}${fam ? `<p><a class="link" href="/beyond/familles#${fam.slug}">${esc(fam.name)} ${arrow}</a></p>` : ""}</div>
<div class="pager">${prev ? `<a href="/beyond/personnages/${prev.slug}">← ${esc(prev.name)}</a>` : "<span></span>"}<a href="/beyond/personnages">Tous les personnages</a>${next ? `<a href="/beyond/personnages/${next.slug}">${esc(next.name)} →</a>` : "<span></span>"}</div></div></div></section>`;
    return layout({ title: `${c.name} — PROJECT: BEYOND`, description: c.summary || c.role, section: "beyond", path: `/beyond/personnages/${slug}`, body });
  },

  familles(d) {
    const cards = d.families.map((f, i) => `<a class="family reveal d${(i % 2) + 1}" href="/beyond/familles/${esc(f.slug)}" id="${esc(f.slug)}">
${f.photo ? `<div class="family-photo"><img src="${esc(f.photo)}" alt="${esc(f.name)}" loading="lazy" decoding="async"></div>` : `<div class="family-photo empty"><small>FAMILLE · 0${i + 1}</small><b>${esc(f.name.replace(/^Famille\s+/i, ""))}</b></div>`}
<div class="family-body"><small>${esc(f.place.toUpperCase())}</small><h3>${esc(f.name)}</h3><p>${esc(f.summary)}</p><b class="more">Entrer dans la famille ${arrow}</b></div></a>`).join("");
    const body = `${pageHead("FAMILLES", 'Les familles de Néréth<span class="dot">.</span>', `${d.families.length} familles. Entre dans l'une d'elles pour voir ses membres, leurs liens et leurs fiches.`)}
<section class="section tight"><div class="wrap"><div class="families">${cards}</div></div></section>`;
    return layout({ title: "Familles — PROJECT: BEYOND", description: "Les familles de Néréth.", section: "beyond", path: "/beyond/familles", body });
  },

  famille(d, slug) {
    const f = d.families.find((x) => x.slug === slug);
    if (!f) return null;
    const i = d.families.indexOf(f), prev = d.families[i - 1], next = d.families[i + 1];
    const members = f.members.map((m, k) => `<li class="reveal d${(k % 4) + 1}">${m.person ? `<a class="member" href="/beyond/personnages/${m.person.slug}">${portrait(m.person)}<div><small>${esc(m.label.split("—")[1]?.trim() || "")}</small><h3>${esc(m.person.name)}</h3><p>${esc(m.person.role || "")}</p></div></a>` : `<div class="member"><div><h3>${esc(m.label)}</h3></div></div>`}</li>`).join("");
    const body = `<section class="page-head"><div class="wrap"><div class="kicker reveal">FAMILLE · ${esc(f.place.toUpperCase())}</div><h1 class="reveal d1">${esc(f.name)}</h1><p class="lead reveal d2">${esc(f.summary)}</p></div></section>
<section class="section tight"><div class="wrap">${f.photo ? `<figure class="family-hero reveal"><img src="${esc(f.photo)}" alt="${esc(f.name)}" decoding="async"></figure>` : ""}
<div class="kicker reveal">LES MEMBRES</div><ul class="members">${members}</ul>
<div class="pager reveal">${prev ? `<a href="/beyond/familles/${prev.slug}">← ${esc(prev.name)}</a>` : "<span></span>"}<a href="/beyond/familles">Toutes les familles</a>${next ? `<a href="/beyond/familles/${next.slug}">${esc(next.name)} →</a>` : "<span></span>"}</div></div></section>`;
    return layout({ title: `${f.name} — PROJECT: BEYOND`, description: f.summary, section: "beyond", path: `/beyond/familles/${f.slug}`, body });
  },

  nereth(d, maps) {
    const hist = (st) => (d.story || []).filter((h) => h.kicker.includes("·") && h.kicker.split("·")[1].trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === st.slug);
    const states = d.states.map((st, i) => `<article class="state reveal d${(i % 3) + 1}" id="${esc(st.slug)}"><small>ÉTAT DE NÉRÉTH</small><h3>${esc(st.name)}</h3><p>${esc(st.identity)}</p>
<dl class="dl"><div><dt>Capitale</dt><dd>${esc(st.capital)}</dd></div><div><dt>Population</dt><dd>${esc(st.population)}</dd></div><div><dt>Centres</dt><dd>${esc(st.centres)}</dd></div><div><dt>Régions</dt><dd>${esc(st.regions)}</dd></div></dl><p class="muted">${esc(st.note)}</p>
${hist(st).map((h) => `<details class="hist"><summary>Histoire · ${esc(h.title)}</summary>${h.paragraphs.map((t) => `<p>${esc(t)}</p>`).join("")}</details>`).join("")}</article>`).join("");
    const tabs = maps.map((m, i) => `<button type="button" class="map-tab${i === 0 ? " on" : ""}" data-map="${i}">${esc(m.title)}</button>`).join("");
    const figs = maps.map((m, i) => `<figure class="map-fig${i === 0 ? " on" : ""}" data-map-fig="${i}"><div class="map-stage"><img src="${esc(m.src)}" alt="${esc(m.title)}" loading="lazy" decoding="async"></div><figcaption>${esc(m.caption)}</figcaption></figure>`).join("");
    const body = `${pageHead("CARTE VIVANTE", 'Néréth<span class="dot">.</span>', `${esc(d.world.total)} sur ${esc(d.world.area)} · échelle ${esc(d.world.scale)}. Touche un État pour ouvrir sa fiche.`)}
<section class="section tight"><div class="wrap wide-wrap">
<div class="nmap reveal" id="nmap"><div class="nmap-layout"><div class="nmap-col">
<div class="nmap-tools" role="group" aria-label="Calques de la carte"><label><input type="checkbox" id="l-relief" checked> Reliefs</label><label><input type="checkbox" id="l-river" checked> Fleuves</label><label><input type="checkbox" id="l-axes"> Axes d'échange</label><label><input type="checkbox" id="l-sec"> Villes secondaires</label></div>
<div class="nmap-box"><svg id="nmap-svg" viewBox="0 0 1200 900" role="img" aria-label="Carte du continent Néréth et de ses cinq États"></svg></div>
<div class="nmap-legend" aria-hidden="true"><span>★ Capitale</span><span>● Centre régional</span><span>━ Fleuve</span><span>┅ Axe d'échange</span><span class="red">◯ Anomalie</span></div></div>
<aside class="nmap-panel" aria-live="polite"><div class="chips" id="chips" role="group" aria-label="Choisir un État"></div><div id="panel"><noscript><p>Active JavaScript pour la carte interactive. Les fiches des États sont ci-dessous.</p></noscript></div></aside></div>
<p class="nmap-src">Source : Dossier maître V4.0, annexes B et C. En cas d'écart, le dossier écrit prévaut.</p></div>
<div class="kicker reveal">LES CINQ ÉTATS</div><div class="states">${states}</div>
${maps.length ? `<div class="kicker reveal">CARTES ILLUSTRÉES</div><div class="map reveal" id="map"><div class="map-tabs" role="tablist">${tabs}</div>${figs}<div class="map-tools"><button type="button" id="map-zoom">Agrandir</button></div></div>` : ""}
</div></section>`;
    return layout({ title: "Néréth, carte vivante — PROJECT: BEYOND", description: "La carte vivante de Néréth : États, capitales, régions et relations.", section: "carte", path: "/beyond/nereth", body, scripts: ["/map.js"] });
  },

  chronologie(d) {
    const rail = d.sagas.map((s) => `<section class="chrono-saga"><header class="chrono-head reveal"><span>${esc(s.range.toUpperCase())}</span><h2><a href="/beyond/sagas/${s.n}">${esc(s.name)}</a></h2></header>
${s.arcs.map((a, i) => `<article class="chrono-arc reveal d${(i % 3) + 1}"><i class="dot-mark" aria-hidden="true"></i><span class="arc-n">${String(a.n).padStart(2, "0")}</span><div><h3>${esc(a.title)}</h3><p>${esc(a.desc)}</p></div></article>`).join("")}</section>`).join("");
    const body = `${pageHead("CHRONOLOGIE", `Les ${d.arcs.length} arcs<span class="dot">.</span>`, "Repère mondial : l'Éveil apparaît en année 0. Les dates précises de chaque arc restent liées à la chronologie consolidée.")}
<section class="section tight"><div class="wrap narrow"><div class="chrono" id="chrono"><i class="chrono-line" aria-hidden="true"></i>${rail}</div></div></section>`;
    return layout({ title: "Chronologie — PROJECT: BEYOND", description: "Les arcs de PROJECT: BEYOND dans l'ordre.", section: "beyond", path: "/beyond/chronologie", body });
  },

  continuite(d) {
    const body = `${pageHead("CONTINUITÉ", 'Les règles<span class="dot">.</span>', "La bibliothèque distingue le canon, le cadre de travail, la proposition et la donnée à préciser.")}
<section class="section tight"><div class="wrap narrow"><ol class="rules">${d.principles.map((p, i) => `<li class="reveal d${(i % 3) + 1}"><span>${String(i + 1).padStart(2, "0")}</span><p>${esc(p)}</p></li>`).join("")}</ol>
<div class="notice reveal">Références de cette édition : Dossier maître V4.0 (issu de la Consolidation V3.0).</div></div></section>`;
    return layout({ title: "Continuité — PROJECT: BEYOND", description: "Règles de continuité de PROJECT: BEYOND.", section: "beyond", path: "/beyond/continuite", body });
  },

  bibliotheque() {
    const c = [["▣", "Chapitres", "Lire les chapitres écrits, suivre ceux qui sont dessinés.", "CHAPITRES ÉCRITS · DESSIN À VENIR", "/beyond/chapitres"], ["◎", "Carte vivante", "Néréth, ses cinq États, ses régions et ses axes.", "EXPLORER", "/beyond/nereth"], ["☗", "Personnages & familles", "Fiches individuelles et familles complètes.", "CONSULTER", "/beyond/personnages"], ["◷", "Chronologie", "Repères temporels et arcs narratifs.", "CONSULTER", "/beyond/chronologie"], ["▤", "Continuité", "Règles qui distinguent canon et hypothèses.", "CONSULTER", "/beyond/continuite"]]
      .map(([i, t, p, st, h], k) => `<a class="lib reveal d${(k % 4) + 1} tilt" href="${h}"><span class="lib-icon">${i}</span><h3>${t}</h3><p>${p}</p><small>${st}</small></a>`).join("");
    const body = `${pageHead("RESSOURCES", 'La bibliothèque<span class="dot">.</span>', "Toutes les ressources de l'univers, regroupées au même endroit.")}<section class="section tight"><div class="wrap"><div class="libs">${c}</div></div></section>`;
    return layout({ title: "Bibliothèque — neV.MANGA", description: "Ressources du studio neV.MANGA.", section: "bibliotheque", path: "/bibliotheque", body });
  },

  studio() {
    const body = `${pageHead("ESPACE DE TRAVAIL LOCAL", 'Studio<span class="dot">.</span>', "Zone de préparation locale pour rédiger et conserver des notes de travail sur cet appareil.")}
<section class="section tight"><div class="wrap narrow"><div class="notice reveal">Cet espace n'est pas un compte administrateur sécurisé. Les brouillons restent dans le navigateur utilisé et ne sont ni publiés ni partagés avec d'autres appareils.</div>
<form id="draft-form" class="draft-form reveal"><label for="draft-title">Titre du brouillon</label><input id="draft-title" required maxlength="100" placeholder="Ex. Fiche de personnage — …"><label for="draft-category">Catégorie</label><select id="draft-category"><option>Personnage</option><option>Univers</option><option>Scénario</option><option>Illustration</option><option>Note de production</option></select><label for="draft-body">Contenu</label><textarea id="draft-body" rows="6" required maxlength="5000" placeholder="Écris ici une note de travail…"></textarea><button class="btn" type="submit">Enregistrer le brouillon +</button></form>
<div class="draft-head"><h2 class="h3">Mes brouillons</h2><button id="clear-drafts" class="subtle" type="button">Tout effacer</button></div><div id="draft-list" class="draft-list"></div></div></section>`;
    return layout({ title: "Studio — neV.MANGA", description: "Espace de travail local neV.MANGA.", section: "studio", path: "/studio", body });
  },

  notFound() {
    const body = `<section class="nf"><div><div class="kicker">ERREUR</div><h1>404</h1><p>Cette page n'existe pas ou n'est plus disponible.</p><a class="btn" href="/">Retour à l'accueil ${arrow}</a></div></section>`;
    return layout({ title: "Page introuvable — neV.MANGA", description: "Page introuvable.", section: "", path: "/404", body });
  },
};
