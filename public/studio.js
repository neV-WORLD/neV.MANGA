// Studio neV.MANGA — interface client. Toutes les données passent par l'API protégée (/api/studio/*).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const H = { "Content-Type": "application/json", "X-Requested-With": "nev" };
  const api = async (method, url, body) => {
    const r = await fetch(url, { method, headers: H, body: body ? JSON.stringify(body) : undefined, credentials: "same-origin" });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && !url.endsWith("login")) { location.reload(); }
    if (!r.ok) throw Object.assign(new Error(j.error || "ERREUR"), { status: r.status });
    return j;
  };

  // ---- connexion ----
  const lf = $("#login-form");
  if (lf) lf.addEventListener("submit", async (e) => {
    e.preventDefault(); const msg = $("#login-msg"); msg.textContent = "Connexion…";
    try { await api("POST", "/api/studio/login", { password: $("#pw").value }); location.reload(); }
    catch (err) { msg.textContent = err.status === 429 ? "Trop de tentatives. Réessaie dans une minute." : err.status === 503 ? "Studio non configuré." : "Mot de passe incorrect."; }
  });
  const root = $("#studio-app");
  if (!root) return;
  $("#logout")?.addEventListener("click", async () => { await api("POST", "/api/studio/logout"); location.reload(); });

  const saveState = (t, ok = true) => { const s = $("#save-state"); if (s) { s.textContent = t; s.classList.toggle("err", !ok); } };
  let S = null, tab = "dashboard";
  const TABS = [["dashboard", "Tableau de bord"], ["works", "Œuvres"], ["news", "Actualités"], ["drafts", "Brouillons"], ["media", "Médias"], ["history", "Historique"], ["roadmap", "À développer"]];
  const fdt = (iso) => { try { return new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }); } catch { return ""; } };
  const guard = async (fn) => { saveState("Enregistrement…"); try { await fn(); saveState("Enregistré " + new Date().toLocaleTimeString("fr-FR")); } catch (e) { saveState("Erreur : " + e.message, false); } };
  const load = async () => { S = await api("GET", "/api/studio/state"); draw(); };

  function draw() {
    root.innerHTML = `<nav class="studio-tabs" role="tablist">${TABS.map(([k, l]) => `<button type="button" role="tab" class="${k === tab ? "on" : ""}" data-tab="${k}" aria-selected="${k === tab}">${l}</button>`).join("")}</nav><div id="pane" class="pane"></div>`;
    $$("[data-tab]", root).forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; draw(); }));
    ({ dashboard, works, news, drafts, media, history, roadmap })[tab]($("#pane")); if (tab === "dashboard") backupUi();
  }

  function dashboard(p) {
    const st = S.stats, bs = Object.entries(st.byStatus).map(([k, n]) => `${esc(S.statuses[k] || k)} : ${n}`).join(" · ");
    const tile = (n, l) => `<div class="stat"><b>${n}</b><span>${esc(l)}</span></div>`;
    p.innerHTML = `${S.persistence.configured ? "" : `<div class="todo"><b>Stockage non persistant</b><span>Les modifications du Studio sont enregistrées sur le disque du serveur. Tant qu'un disque persistant n'est pas configuré (variable DATA_DIR), elles peuvent être perdues à chaque redéploiement.</span></div>`}
<div class="stats stats6">${tile(st.works, "œuvres")}${tile(st.characters, "personnages")}${tile(st.chaptersWritten, "chapitres rédigés")}${tile(st.chaptersDrawn, "chapitres illustrés")}${tile(st.publications, "publications lisibles")}${tile(st.drafts, "brouillons")}</div>
<p class="muted">Statuts : ${bs || "—"} · Actualités publiées : ${st.newsPublished} · en brouillon : ${st.newsDrafts}</p>
<h2 class="h3">Sauvegarde et restauration</h2><div class="row"><button class="btn small" id="bk-dl" type="button">Télécharger une sauvegarde</button><label class="subtle filebtn">Restaurer…<input id="bk-up" type="file" accept="application/json" hidden></label></div>
<h2 class="h3">Dernières modifications</h2><ul class="audit">${S.audit.length ? S.audit.map((a) => `<li><time>${esc(fdt(a.at))}</time> ${esc(a.note)}</li>`).join("") : "<li>Aucune modification enregistrée.</li>"}</ul>`;
  }

  function backupUi() {
    $("#bk-dl")?.addEventListener("click", async () => { const r = await fetch("/api/studio/backup", { credentials: "same-origin", headers: { "X-Requested-With": "nev" } }); const b = await r.blob(); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "nev-manga-sauvegarde.json"; a.click(); URL.revokeObjectURL(a.href); });
    $("#bk-up")?.addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; if (!confirm("Remplacer les données du Studio par cette sauvegarde ?")) return; guard(async () => { await api("POST", "/api/studio/restore", JSON.parse(await f.text())); await load(); }); });
  }

  function works(p) {
    const opts = (cur) => Object.entries(S.statuses).map(([k, v]) => `<option value="${k}"${k === cur ? " selected" : ""}>${esc(v)}</option>`).join("");
    p.innerHTML = `<form id="new-work" class="studio-card"><h2 class="h3">Créer une œuvre</h2><div class="row"><input name="title" placeholder="Titre" required maxlength="80"><select name="status">${opts("conception")}</select><input name="genre" placeholder="Genre (optionnel)" maxlength="120"></div><textarea name="summary" rows="2" placeholder="Résumé (optionnel)" maxlength="2000"></textarea><button class="btn small" type="submit">Créer (non publiée)</button></form>
${S.works.map((w) => `<form class="studio-card work-form" data-slug="${esc(w.slug)}"><div class="wf-head"><h3>${esc(w.title)}</h3><a class="link" href="/oeuvres/${esc(w.slug)}?preview=1" target="_blank" rel="noopener">Aperçu</a></div>
<div class="row"><label>Statut<select name="status">${opts(w.status)}</select></label><label>Ordre<input name="order" type="number" value="${esc(w.order ?? 99)}" min="0" max="999"></label><label class="chk"><input name="visible" type="checkbox"${w.visible !== false ? " checked" : ""}> Visible</label><label class="chk"><input name="featured" type="checkbox"${w.featured ? " checked" : ""}> À la une</label><label>Couleur<input name="accent" type="color" value="${esc(w.accent || "#8b5cf6")}"></label></div>
<div class="row"><label>Genre<input name="genre" value="${esc(w.genre || "")}" maxlength="120"></label><label>Accroche<input name="tagline" value="${esc(w.tagline || "")}" maxlength="200"></label></div>
<label>Résumé<textarea name="summary" rows="3" maxlength="2000">${esc(w.summary || "")}</textarea></label><button class="btn small" type="submit">Enregistrer</button></form>`).join("")}`;
    $("#new-work").addEventListener("submit", (e) => { e.preventDefault(); const f = new FormData(e.target); guard(async () => { await api("POST", "/api/studio/works", Object.fromEntries(f)); await load(); }); });
    $$(".work-form").forEach((f) => f.addEventListener("submit", (e) => { e.preventDefault(); const d = new FormData(f); guard(async () => { await api("PUT", `/api/studio/works/${f.dataset.slug}`, { status: d.get("status"), order: d.get("order"), visible: f.visible.checked, featured: f.featured.checked, genre: d.get("genre"), tagline: d.get("tagline"), summary: d.get("summary"), accent: d.get("accent") }); await load(); }); }));
  }

  const NS = { draft: ["Brouillon", "wait"], review: ["En révision", "wait"], validated: ["Validé", "ok"], published: ["Publié", "ok"] };
  const FLOW = { draft: [["review", "Envoyer en révision"]], review: [["validated", "Valider"], ["draft", "Renvoyer en brouillon"]], validated: [["published", "Publier"], ["review", "Remettre en révision"]], published: [["validated", "Dépublier"]] };
  function news(p) {
    const wopts = `<option value="">Toute la plateforme</option>${S.works.map((w) => `<option value="${esc(w.slug)}">${esc(w.title)}</option>`).join("")}`;
    p.innerHTML = `<form id="new-news" class="studio-card"><h2 class="h3">Nouvelle actualité</h2><p class="muted">Circuit éditorial : Brouillon → En révision → Validé → Publié. Rien n'est publié sans validation.</p><input name="title" placeholder="Titre" required maxlength="140"><select name="work">${wopts}</select><textarea name="body" rows="4" placeholder="Texte (paragraphes séparés par une ligne vide)" maxlength="5000"></textarea><button class="btn small" type="submit">Enregistrer en brouillon</button></form>
${S.news.length ? S.news.map((n) => { const [lab, cls] = NS[n.status] || NS.draft; return `<div class="studio-card" data-id="${esc(n.id)}"><div class="wf-head"><h3>${esc(n.title)}</h3><span class="badge ${cls}"><i></i>${lab}</span></div><p class="muted">${esc(fdt(n.updatedAt))}</p><p>${esc(n.body).slice(0, 300)}</p><div class="row">${(FLOW[n.status] || []).map(([to, l]) => `<button class="subtle" data-to="${to}">${l}</button>`).join("")}<button class="subtle" data-act="del">Supprimer</button></div></div>`; }).join("") : '<p class="muted">Aucune actualité.</p>'}`;
    $("#new-news").addEventListener("submit", (e) => { e.preventDefault(); const f = new FormData(e.target); guard(async () => { await api("POST", "/api/studio/news", { title: f.get("title"), work: f.get("work"), body: f.get("body") }); await load(); }); });
    $$("[data-id]", p).forEach((c) => c.addEventListener("click", (e) => { const to = e.target.dataset.to, a = e.target.dataset.act; if (!to && !a) return; const id = c.dataset.id; if (a === "del" && !confirm("Supprimer cette actualité ?")) return; if (to === "published" && !confirm("Publier cette actualité sur le site public ?")) return; guard(async () => { if (a === "del") await api("DELETE", `/api/studio/news/${id}`); else await api("PUT", `/api/studio/news/${id}`, { status: to }); await load(); }); }));
  }

  function drafts(p) {
    p.innerHTML = `<div class="row"><button class="btn small" id="new-draft" type="button">+ Nouveau brouillon</button><span class="muted">Sauvegarde automatique côté serveur.</span></div>${S.drafts.length ? S.drafts.map((d) => `<div class="studio-card draft-card" data-id="${esc(d.id)}"><div class="row"><input data-f="title" value="${esc(d.title)}" maxlength="140" aria-label="Titre"><select data-f="category" aria-label="Catégorie">${["Note", "Personnage", "Univers", "Scénario", "Illustration", "Production"].map((c) => `<option${c === d.category ? " selected" : ""}>${c}</option>`).join("")}</select><button class="subtle" data-del type="button">Supprimer</button></div><textarea data-f="body" rows="6" maxlength="20000" aria-label="Contenu">${esc(d.body)}</textarea><small class="muted">Modifié ${esc(fdt(d.updatedAt))}</small></div>`).join("") : '<p class="muted">Aucun brouillon.</p>'}`;
    $("#new-draft").addEventListener("click", () => guard(async () => { await api("POST", "/api/studio/drafts", { title: "Nouveau brouillon", category: "Note", body: "" }); await load(); }));
    $$(".draft-card", p).forEach((c) => {
      let t; const id = c.dataset.id;
      const save = () => guard(async () => { await api("PUT", `/api/studio/drafts/${id}`, Object.fromEntries($$("[data-f]", c).map((x) => [x.dataset.f, x.value]))); });
      $$("[data-f]", c).forEach((x) => x.addEventListener("input", () => { saveState("Modifications…"); clearTimeout(t); t = setTimeout(save, 800); }));
      $("[data-del]", c).addEventListener("click", () => { if (confirm("Supprimer ce brouillon ?")) guard(async () => { await api("DELETE", `/api/studio/drafts/${id}`); await load(); }); });
    });
  }

  function media(p) {
    const wopts = S.works.map((w) => `<option value="${esc(w.slug)}">${esc(w.title)}</option>`).join("");
    const KB = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + " Mo" : Math.round(n / 1024) + " Ko");
    p.innerHTML = `<div class="studio-card"><h2 class="h3">Importer une image</h2><p class="muted">PNG, JPEG ou WebP · 5 Mo maximum · le format est vérifié par le serveur (pas seulement l’extension). Un média importé est servi sur un lien public non devinable : n’importe que des images destinées à être publiées.</p><div class="row"><input type="file" id="m-file" accept="image/png,image/jpeg,image/webp"><input id="m-alt" placeholder="Texte alternatif (accessibilité)" maxlength="300"><button class="btn small" id="m-up" type="button">Importer</button></div><p class="muted" id="m-msg" role="status"></p></div>
<h2 class="h3">Couvertures des œuvres</h2><div class="cover-list">${S.works.map((w) => `<div class="studio-card cover-row" data-slug="${esc(w.slug)}">${w.cover ? `<img src="${esc(w.cover)}" alt="" loading="lazy">` : `<span class="cover-none">Visuel provisoire</span>`}<div><b>${esc(w.title)}</b><small class="muted">${w.cover ? esc(w.cover) : "Aucune couverture officielle"}</small></div>${w.cover ? `<button class="btn small ghost" data-rm type="button">Retirer</button>` : ""}</div>`).join("")}</div>
<h2 class="h3">Médiathèque (${S.media.length})</h2><div class="media-grid">${S.media.length ? S.media.map((m) => `<figure class="studio-card media-card" data-id="${esc(m.id)}"><img src="${esc(m.url)}" alt="${esc(m.alt)}" loading="lazy"><figcaption><b>${esc(m.name)}</b><small class="muted">${KB(m.size)} · ${esc(fdt(m.createdAt))}</small><input data-f="alt" value="${esc(m.alt)}" placeholder="Texte alternatif" maxlength="300"><div class="row"><select data-w aria-label="Œuvre">${wopts}</select><button class="btn small" data-cover type="button">Définir comme couverture</button></div><div class="row"><button class="btn small ghost" data-save type="button">Enregistrer l’alt</button><button class="btn small ghost" data-del type="button">Supprimer</button></div></figcaption></figure>`).join("") : `<p class="muted">Aucun média importé.</p>`}</div>`;
    $("#m-up").addEventListener("click", () => {
      const f = $("#m-file").files[0], msg = $("#m-msg");
      if (!f) { msg.textContent = "Choisis d’abord une image."; return; }
      if (f.size > 5 * 1024 * 1024) { msg.textContent = "Image trop lourde (5 Mo maximum)."; return; }
      const rd = new FileReader();
      rd.onload = () => guard(async () => {
        try { await api("POST", "/api/studio/media", { name: f.name, alt: $("#m-alt").value, data: rd.result }); await load(); }
        catch (e) { msg.textContent = e.status === 415 ? "Format refusé : PNG, JPEG ou WebP uniquement." : e.status === 413 ? "Image trop lourde." : "Import impossible."; throw e; }
      });
      rd.readAsDataURL(f);
    });
    $$(".media-card", p).forEach((c) => {
      const id = c.dataset.id, it = S.media.find((x) => x.id === id);
      $("[data-save]", c).addEventListener("click", () => guard(async () => { await api("PUT", `/api/studio/media/${id}`, { alt: $("[data-f=alt]", c).value }); await load(); }));
      $("[data-cover]", c).addEventListener("click", () => { const slug = $("[data-w]", c).value; if (confirm("Définir cette image comme couverture de cette œuvre ? Elle remplacera le visuel actuel sur le site.")) guard(async () => { await api("PUT", `/api/studio/works/${slug}`, { cover: it.url }); await load(); }); });
      $("[data-del]", c).addEventListener("click", () => { if (confirm("Supprimer ce média ?")) guard(async () => { try { await api("DELETE", `/api/studio/media/${id}`); await load(); } catch (e) { if (e.status === 409) alert("Ce média est utilisé comme couverture : retire-le d’abord de l’œuvre."); throw e; } }); });
    });
    $$("[data-rm]", p).forEach((b) => b.addEventListener("click", () => { const slug = b.closest("[data-slug]").dataset.slug; if (confirm("Retirer la couverture de cette œuvre ? Le visuel provisoire sera affiché à la place.")) guard(async () => { await api("PUT", `/api/studio/works/${slug}`, { cover: "" }); await load(); }); }));
  }

  function history(p) {
    p.innerHTML = `<div class="row"><input id="h-q" type="search" placeholder="Filtrer l’historique…" aria-label="Filtrer l’historique"><span class="muted">200 dernières actions (connexions, modifications, publications, médias, sauvegardes).</span></div><ul class="audit" id="h-list"><li class="muted">Chargement…</li></ul>`;
    api("GET", "/api/studio/audit").then(({ audit }) => {
      const draw2 = () => { const q = $("#h-q").value.toLowerCase(); $("#h-list").innerHTML = audit.filter((a) => !q || a.note.toLowerCase().includes(q) || String(a.who).toLowerCase().includes(q)).map((a) => `<li><time>${esc(fdt(a.at))}</time> <b>${esc(a.who)}</b> — ${esc(a.note)}</li>`).join("") || `<li class="muted">Aucune entrée.</li>`; };
      $("#h-q").addEventListener("input", draw2); draw2();
    }).catch(() => { $("#h-list").innerHTML = `<li class="muted">Historique indisponible.</li>`; });
  }

  function roadmap(p) {
    const rows = [["Gestion des œuvres, statuts, ordre, mise à la une", "Disponible"], ["Actualités avec circuit Brouillon → Révision → Validé → Publié", "Disponible"], ["Sauvegarde / restauration des données du Studio", "Disponible"], ["Brouillons sauvegardés côté serveur", "Disponible"], ["Fiches personnages éditables", "À développer"], ["Chapitres et volumes éditables, lecteur de planches", "À développer"], ["Médiathèque : import validé, texte alternatif, couvertures, protection contre la suppression d’un média utilisé", "Disponible"], ["Médias : versions successives, recadrage, formats responsives automatiques", "À développer"], ["Relations entre personnages, familles, organisations", "À développer"], ["Rôles multiples (auteur, illustrateur…)", "À développer"], ["Historique des actions (200 dernières, filtrable)", "Disponible"], ["Restauration ciblée depuis l’historique (retour arrière par élément)", "À développer"], ["Comptes multiples, rôles et permissions", "À développer"], ["Stockage persistant (disque ou base de données)", "Décision requise"]];
    p.innerHTML = `<p class="muted">État réel des fonctions du Studio : seules celles marquées « Disponible » sont opérationnelles.</p><ul class="roadmap">${rows.map(([a, b]) => `<li><span>${esc(a)}</span><b class="${b === "Disponible" ? "ok" : ""}">${esc(b)}</b></li>`).join("")}</ul>`;
  }

  load().catch((e) => { root.innerHTML = `<p class="muted">Impossible de charger le Studio (${esc(e.message)}).</p>`; });
})();
