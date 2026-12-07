(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const year = $("#year"); if (year) year.textContent = new Date().getFullYear();

  // ---- menu mobile ----
  const menu = $("#menu-toggle"), nav = $("#main-nav");
  menu?.addEventListener("click", () => { const open = nav.classList.toggle("open"); menu.setAttribute("aria-expanded", String(open)); });

  // ---- intro animée (accueil, une fois par session) ----
  const intro = $("#intro");
  const root = document.documentElement;
  function endIntro() {
    if (!intro || !root.classList.contains("intro-on")) return;
    intro.classList.add("done");
    setTimeout(() => root.classList.remove("intro-on"), 700);
    try { sessionStorage.setItem("nevIntro", "1"); } catch { /* ignoré */ }
  }
  if (intro && root.classList.contains("intro-on")) {
    $("#intro-skip")?.addEventListener("click", endIntro);
    intro.addEventListener("click", endIntro);
    setTimeout(endIntro, 2600);
  }

  // ---- apparition au défilement ----
  const reveals = $$(".reveal");
  if (calm || !("IntersectionObserver" in window)) reveals.forEach((el) => el.classList.add("in"));
  else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach((el) => io.observe(el));
  }

  // ---- compteurs ----
  $$("[data-count]").forEach((el) => {
    const end = Number(el.dataset.count); if (calm || !end) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const tick = (t) => { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }); io.observe(el);
  });

  // ---- parallaxe légère + en-tête ----
  const header = $("#header");
  const par = $$("[data-parallax]");
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      header?.classList.toggle("scrolled", y > 8);
      if (!calm) par.forEach((el) => { el.style.transform = `translate3d(0, ${Math.round(y * Number(el.dataset.parallax))}px, 0)`; });
      const line = $(".chrono-line"), chrono = $("#chrono");
      if (line && chrono) { const r = chrono.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (innerHeight * 0.6 - r.top) / r.height)); line.style.transform = `scaleY(${p})`; }
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // ---- inclinaison des cartes (souris uniquement) ----
  if (!calm && matchMedia("(hover:hover)").matches) {
    $$(".tilt").forEach((el) => {
      el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; el.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-3px)`; });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  // ---- transition de page ----
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a || calm || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    e.preventDefault(); document.body.classList.add("leaving");
    setTimeout(() => { location.href = u.href; }, 220);
  });
  addEventListener("pageshow", (e) => { if (e.persisted) document.body.classList.remove("leaving"); });

  // ---- carte de Néréth ----
  $$(".map-tab").forEach((b) => b.addEventListener("click", () => {
    $$(".map-tab").forEach((x) => x.classList.toggle("on", x === b));
    $$(".map-fig").forEach((f) => f.classList.toggle("on", f.dataset.mapFig === b.dataset.map));
  }));
  $("#map-zoom")?.addEventListener("click", (e) => { const m = $("#map"); const on = m.classList.toggle("zoom"); e.target.textContent = on ? "Réduire" : "Agrandir"; });

  // ---- recherche (API serveur) ----
  const box = $("#search"), input = $("#search-input"), out = $("#search-results");
  let timer;
  const openSearch = () => { box.hidden = false; input.value = ""; out.innerHTML = "<p>Commence à saisir pour rechercher.</p>"; input.focus(); };
  const closeSearch = () => { box.hidden = true; };
  $("#search-open")?.addEventListener("click", openSearch);
  $("#search-close")?.addEventListener("click", closeSearch);
  box?.addEventListener("click", (e) => { if (e.target === box) closeSearch(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeSearch(); if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); } });
  input?.addEventListener("input", () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) { out.innerHTML = "<p>Commence à saisir pour rechercher.</p>"; return; }
    timer = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`); const j = await r.json();
        out.innerHTML = j.results?.length ? j.results.map((h) => `<a class="hit" href="${esc(h.url)}"><b>${esc(h.title)}</b><span>${esc(h.kind)}</span></a>`).join("") : "<p>Aucun résultat.</p>";
      } catch { out.innerHTML = "<p>Recherche indisponible.</p>"; }
    }, 180);
  });

  // ---- brouillons locaux (Studio) ----
  const form = $("#draft-form");
  if (form) {
    const KEY = "nev-manga-local-drafts-v1";
    const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
    const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { return false; } };
    const list = $("#draft-list");
    const draw = () => {
      const drafts = get();
      list.innerHTML = drafts.length ? drafts.map((d, i) => `<article class="draft"><div><h3>${esc(d.title)}</h3><small>${esc(d.category)} · ${esc(new Date(d.created).toLocaleString("fr-FR"))}</small></div><p>${esc(d.body)}</p><button type="button" data-del="${i}">Supprimer</button></article>`).join("") : '<p class="muted">Aucun brouillon enregistré sur cet appareil.</p>';
      $$("[data-del]", list).forEach((b) => b.addEventListener("click", () => { const d = get(); d.splice(Number(b.dataset.del), 1); save(d); draw(); }));
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = get(); d.unshift({ title: $("#draft-title").value.trim(), category: $("#draft-category").value, body: $("#draft-body").value.trim(), created: new Date().toISOString() });
      if (!save(d)) { alert("Le navigateur ne permet pas d'enregistrer ce brouillon."); return; }
      form.reset(); draw();
    });
    $("#clear-drafts")?.addEventListener("click", () => { if (confirm("Effacer tous les brouillons enregistrés sur cet appareil ?")) { save([]); draw(); } });
    draw();
  }
  // ---- barre de progression de lecture ----
  const prog = $("#progress i");
  const setProg = () => { if (!prog) return; const h = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
  addEventListener("scroll", setProg, { passive: true }); setProg();

  // ---- rails horizontaux (flèches + glisser à la souris) ----
  $$("[data-rail]").forEach((b) => b.addEventListener("click", () => { const r = document.getElementById(b.dataset.rail); r?.scrollBy({ left: Number(b.dataset.dir) * r.clientWidth * 0.8, behavior: calm ? "auto" : "smooth" }); }));
  $$(".rail").forEach((r) => {
    let down = false, sx = 0, sl = 0, moved = false;
    r.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = r.scrollLeft; });
    addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; r.classList.add("drag"); } if (moved) r.scrollLeft = sl - dx; });
    addEventListener("pointerup", () => { down = false; setTimeout(() => r.classList.remove("drag"), 0); });
    r.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });

  // ---- barres de progression ----
  $$(".bar i[data-w]").forEach((i) => { const go = () => { i.style.width = i.dataset.w + "%"; }; if (calm || !("IntersectionObserver" in window)) go(); else { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { go(); io.disconnect(); } }); io.observe(i); } });

  // ---- lecteur de chapitre : taille du texte et mode papier ----
  const reader = $("#reader");
  if (reader) {
    let size = 1.28, paper = false;
    try { size = Number(localStorage.getItem("nev-rs")) || size; paper = localStorage.getItem("nev-paper") === "1"; } catch { /* ignoré */ }
    const apply = () => { reader.style.setProperty("--rs", size + "rem"); document.body.classList.toggle("paper", paper); const pb = $("[data-paper]"); if (pb) pb.setAttribute("aria-pressed", String(paper)); };
    apply();
    $$("[data-size]").forEach((b) => b.addEventListener("click", () => { size = Math.max(1, Math.min(2, size + Number(b.dataset.size) * 0.12)); try { localStorage.setItem("nev-rs", String(size)); } catch { /* ignoré */ } apply(); }));
    $("[data-paper]")?.addEventListener("click", () => { paper = !paper; try { localStorage.setItem("nev-paper", paper ? "1" : "0"); } catch { /* ignoré */ } apply(); });
  }

  // ---- particules d'encre (héro) ----
  const cv = $("#ink");
  if (cv && !calm) {
    const ctx = cv.getContext("2d"); let W = 0, H = 0; const dots = [];
    const fit = () => { W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; };
    fit(); addEventListener("resize", fit);
    const n = innerWidth < 700 ? 16 : 34;
    for (let i = 0; i < n; i++) dots.push({ x: Math.random(), y: Math.random(), r: 3 + Math.random() * 5, vy: 0.012 + Math.random() * 0.03, vx: -(0.004 + Math.random() * 0.012), a: 0.18 + Math.random() * 0.42, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.02, c: Math.random() < 0.7 ? "214,170,255" : "255,140,170" });
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        d.y += d.vy / 6; d.x += d.vx / 6 + Math.sin(d.y * 7 + d.rot) * 0.0005; d.rot += d.vr;
        if (d.y > 1.04 || d.x < -0.04) { d.y = -0.04; d.x = 0.3 + Math.random() * 0.8; }
        ctx.save(); ctx.translate(d.x * W, d.y * H); ctx.rotate(d.rot); ctx.globalAlpha = d.a; ctx.fillStyle = `rgb(${d.c})`;
        ctx.beginPath(); ctx.ellipse(0, 0, d.r, d.r * 0.55, 0, 0, 6.283); ctx.fill(); ctx.restore();
      }
      if (!document.hidden) requestAnimationFrame(draw); else setTimeout(draw, 500);
    };
    draw();
  }
})();
