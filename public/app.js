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

  // Navigation inter-pages déléguée à public/transitions.js (gestionnaire unique).
  // Ce script ne doit pas annuler les clics : cela neutraliserait son rideau de repli.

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

  // ---- scène du héros : cendres, braises, pétales, éclairs, parallaxe ----
  const cv = $("#ink"), scene = $("#scene");
  if (cv && scene && !calm) {
    const ctx = cv.getContext("2d"); let W = 0, H = 0, run = true; const ps = [];
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const fit = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    fit(); addEventListener("resize", fit);
    const mk = (kind) => ({ kind, x: Math.random(), y: Math.random(), r: kind === "ember" ? 0.8 + Math.random() * 1.8 : kind === "ash" ? 1 + Math.random() * 2.2 : 3 + Math.random() * 4, vy: kind === "ember" ? -(0.018 + Math.random() * 0.04) : 0.012 + Math.random() * 0.03, vx: (Math.random() - 0.35) * 0.012, a: 0.25 + Math.random() * 0.6, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.03, ph: Math.random() * 6.28 });
    const small = innerWidth < 760;
    for (let i = 0; i < (small ? 22 : 46); i++) ps.push(mk("ember"));
    for (let i = 0; i < (small ? 18 : 40); i++) ps.push(mk("ash"));
    for (let i = 0; i < (small ? 6 : 12); i++) ps.push(mk("petal"));
    let t = 0;
    const draw = () => {
      if (!run) return;
      t += 1; ctx.clearRect(0, 0, W, H);
      for (const p of ps) {
        p.x += p.vx / 6 + Math.sin(t / 70 + p.ph) * 0.0006; p.y += p.vy / 6; p.rot += p.vr;
        if (p.y > 1.04 || p.y < -0.04 || p.x < -0.05 || p.x > 1.05) { p.x = Math.random(); p.y = p.kind === "ember" ? 1.02 : -0.03; }
        const px = p.x * W, py = p.y * H;
        if (p.kind === "ember") {
          const fl = 0.55 + 0.45 * Math.sin(t / 9 + p.ph), g = ctx.createRadialGradient(px, py, 0, px, py, p.r * 5);
          g.addColorStop(0, `rgba(255,150,90,${p.a * fl})`); g.addColorStop(0.35, `rgba(255,50,60,${p.a * fl * 0.5})`); g.addColorStop(1, "rgba(255,30,60,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, p.r * 5, 0, 6.283); ctx.fill();
        } else if (p.kind === "ash") {
          ctx.globalAlpha = p.a * 0.5; ctx.fillStyle = "#c9bfd2"; ctx.beginPath(); ctx.arc(px, py, p.r, 0, 6.283); ctx.fill();
        } else {
          ctx.save(); ctx.translate(px, py); ctx.rotate(p.rot); ctx.globalAlpha = p.a; ctx.fillStyle = p.ph > 3.6 ? "#a77bff" : "#e0172f";
          ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.5, 0, 0, 6.283); ctx.fill(); ctx.restore();
        }
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(draw);
    };
    draw();
    // pause hors écran / onglet masqué
    const hero = scene.parentElement;
    const toggle = (on) => { if (on && !run) { run = true; draw(); } else if (!on) run = false; };
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => toggle(e.isIntersecting && !document.hidden)).observe(hero);
    document.addEventListener("visibilitychange", () => toggle(!document.hidden));

    // éclairs rouges
    const strike = () => {
      scene.classList.add("strike");
      setTimeout(() => scene.classList.remove("strike"), 520);
      setTimeout(strikeLater, 5500 + Math.random() * 7000);
    };
    const strikeLater = () => { if (run) strike(); else setTimeout(strikeLater, 3000); };
    setTimeout(strikeLater, 3200);

    // parallaxe : souris (bureau) + défilement
    const layers = $$("#scene [data-depth]"); let tx = 0, ty = 0, cx = 0, cy = 0;
    if (matchMedia("(pointer:fine)").matches) hero.addEventListener("pointermove", (e) => { const b = hero.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width - 0.5; ty = (e.clientY - b.top) / b.height - 0.5; });
    const par = () => {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      for (const l of layers) { const d = Number(l.dataset.depth); l.style.transform = `translate(${(-cx * d * 3).toFixed(2)}px,${(-cy * d * 1.6).toFixed(2)}px)`; }
      if (run) requestAnimationFrame(par); else setTimeout(par, 400);
    };
    par();
    addEventListener("scroll", () => { const y = scrollY; if (y < innerHeight * 1.2) scene.style.transform = `translateY(${(y * 0.22).toFixed(1)}px)`; }, { passive: true });
  }
})();

// fond d'ambiance : sur l'accueil, il n'apparaît qu'une fois l'affiche passée
(() => {
  const hero = document.querySelector(".hero9"); if (!hero) return;
  document.body.classList.add("is-home");
  if (!("IntersectionObserver" in window)) { document.body.classList.add("past-hero"); return; }
  new IntersectionObserver(([e]) => document.body.classList.toggle("past-hero", !e.isIntersecting), { threshold: 0.05 }).observe(hero);
})();

// apparence : Auto (suit l'appareil) → Clair → Sombre
(() => {
  const btn = document.getElementById("theme-toggle"); if (!btn) return;
  const root = document.documentElement, mq = matchMedia("(prefers-color-scheme: dark)");
  const LABEL = { auto: "automatique (suit l’appareil)", light: "clair", dark: "sombre" };
  const mode = () => root.getAttribute("data-theme") || "auto";
  const paint = () => {
    const m = mode(); btn.dataset.mode = m; btn.setAttribute("aria-label", "Apparence : " + LABEL[m] + ". Changer.");
    const dark = m === "dark" || (m === "auto" && mq.matches);
    document.querySelectorAll('meta[name="theme-color"]').forEach((el) => { el.removeAttribute("media"); el.content = dark ? "#06080f" : "#ffffff"; });
  };
  btn.addEventListener("click", () => {
    const next = { auto: "light", light: "dark", dark: "auto" }[mode()];
    if (next === "auto") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", next);
    try { next === "auto" ? localStorage.removeItem("nev-theme") : localStorage.setItem("nev-theme", next); } catch (e) { /* stockage indisponible */ }
    paint();
  });
  mq.addEventListener?.("change", paint); paint();
})();
