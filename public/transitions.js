// Transitions entre pages : View Transition API (inter-documents) en amélioration progressive,
// repli « panneau manga » pour les navigateurs qui ne la gèrent pas. Jamais bloquant : 380 ms maximum.
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;
  const native = "onpageswap" in window; // Chrome/Edge ≥ 124, Safari ≥ 18.2
  const kind = (path) => (/\/chapitres\/\d+/.test(path) ? "reader" : /^\/oeuvres\/[^/]+$/.test(path) ? "work" : "page");
  if (native) {
    // marque le type de transition pour que le CSS adapte la mise en scène (lecteur = coupe rapide, œuvre = ouverture)
    addEventListener("pageswap", (e) => { if (!e.viewTransition) return; try { const to = new URL(e.activation?.entry?.url || location.href); e.viewTransition.types.add(kind(to.pathname)); } catch { /* ignore */ } });
    addEventListener("pagereveal", (e) => { if (!e.viewTransition) return; try { const from = e.viewTransition.types; if (!from.size) from.add(kind(location.pathname)); } catch { /* ignore */ } });
    return;
  }
  // — repli : rideau diagonal —
  const veil = document.createElement("div"); veil.className = "slash-veil"; veil.setAttribute("aria-hidden", "true");
  document.body.appendChild(veil);
  try { if (sessionStorage.getItem("nev-slash") === "1") { sessionStorage.removeItem("nev-slash"); veil.className = "slash-veil open"; veil.addEventListener("animationend", () => (veil.className = "slash-veil"), { once: true }); } } catch { /* ignore */ }
  addEventListener("pageshow", (e) => { if (e.persisted) veil.className = "slash-veil"; });
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin) return;
    if (a.pathname === location.pathname && a.search === location.search) return; // ancre / même page
    if (a.pathname.startsWith("/api/") || /\.(webp|png|jpe?g|json|xml|txt|css|js)$/.test(a.pathname)) return;
    e.preventDefault();
    try { sessionStorage.setItem("nev-slash", "1"); } catch { /* ignore */ }
    veil.className = "slash-veil close";
    let go = false; const nav = () => { if (go) return; go = true; location.assign(a.href); };
    veil.addEventListener("animationend", nav, { once: true }); setTimeout(nav, 420);
  });
})();
