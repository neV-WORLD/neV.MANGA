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
  const TABS = [["dashboard", "Tableau de bord"], ["works", "Œuvres"], ["news", "Actualités"], ["drafts", "Brouillons"], ["roadmap", "À développer"]];
  const fdt = (iso) => { try { return new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }); } catch { return ""; } };
  const guard = async (fn) => { saveState("Enregistrement…"); try { await fn(); saveState("Enregistré " + new Date().toLocaleTimeString("fr-FR")); } catch (e) { saveState("Erreur : " + e.message, false); } };
  const load = async () => { S = await api("GET", "/api/studio/state"); draw(); };

  function draw() {
    root.innerHTML = `<nav class="studio-tabs" role="tablist">${TABS.map(([k, l]) => `<button type="button" role="tab" class="${k === tab ? "on" : ""}" data-tab="${k}" aria-selected="${k === tab}">${l}</button>`).join("")}</nav><div id="pane" class="pane"></div>`;
    $$("[data-tab]", root).forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; draw(); }));
    ({ dashboard, works, news, drafts, roadmap })[tab]($("#pane")); if (tab === "dashboard") backupUi();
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

  function roadmap(p) {
    const rows = [["Gestion des œuvres, statuts, ordre, mise à la une", "Disponible"], ["Actualités avec circuit Brouillon → Révision → Validé → Publié", "Disponible"], ["Sauvegarde / restauration des données du Studio", "Disponible"], ["Brouillons sauvegardés côté serveur", "Disponible"], ["Fiches personnages éditables", "À développer"], ["Chapitres et volumes éditables, lecteur de planches", "À développer"], ["Bibliothèque de médias (import, versions, dépendances)", "À développer"], ["Relations entre personnages, familles, organisations", "À développer"], ["Rôles multiples (auteur, illustrateur…)", "À développer"], ["Historique détaillé avec restauration", "À développer"], ["Stockage persistant (disque ou base de données)", "Décision requise"]];
    p.innerHTML = `<p class="muted">État réel des fonctions du Studio : seules celles marquées « Disponible » sont opérationnelles.</p><ul class="roadmap">${rows.map(([a, b]) => `<li><span>${esc(a)}</span><b class="${b === "Disponible" ? "ok" : ""}">${esc(b)}</b></li>`).join("")}</ul>`;
  }

  load().catch((e) => { root.innerHTML = `<p class="muted">Impossible de charger le Studio (${esc(e.message)}).</p>`; });
})();
