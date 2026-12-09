// Porte d'entrée de la scène 3D KUMAŌ : charge le moteur seulement si utile (visible, WebGL2 présent, préférence respectée).
(() => {
  const box = document.getElementById("kumao"); if (!box) return;
  const q = (k) => document.querySelector(`[data-k="${k}"]`);
  const toggle = q("toggle"), hint = q("hint"), greetBtn = q("greet"), portalLink = q("portal"), section = box.closest(".guardian");
  const KEY = "nev-3d";
  const pref = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch { /* stockage indisponible */ } };
  const webgl = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();
  const c = navigator.connection || {};
  const lite = !!(c.saveData || /(^|-)2g$/.test(c.effectiveType || "") || (navigator.deviceMemory && navigator.deviceMemory <= 2));
  const mobile = matchMedia("(pointer:coarse)").matches || innerWidth < 760;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let on = pref() === "on" || (pref() !== "off" && !lite);
  let ctl = null, loading = false, visible = false;

  const label = () => { if (!toggle) return; toggle.textContent = on ? "Scène 3D : activée" : "Scène 3D : désactivée"; toggle.setAttribute("aria-pressed", String(on)); };
  const setHint = (t) => { if (hint) hint.textContent = t; };
  const fallback = (why) => { on = false; box.classList.remove("is-loading", "is-live"); if (why) setHint(why); label(); };

  const load = () => {
    if (ctl || loading || !on || !webgl) return;
    loading = true; box.classList.add("is-loading");
    import("/kumao.js").then((m) => {
      ctl = m.start(box, { mobile, reduced, pointerHost: section, onReady: () => box.classList.remove("is-loading"), onLost: () => { ctl = null; fallback("La scène 3D a été interrompue par l’appareil : affichage en image."); } });
      if (!visible) ctl.pause();
      setTimeout(() => { if (ctl && visible && !reduced) ctl.greet(); }, 900);
    }).catch(() => fallback("La scène 3D n’a pas pu se charger : affichage en image.")).finally(() => { loading = false; });
  };
  const unload = () => { if (ctl) { ctl.destroy(); ctl = null; } box.classList.remove("is-loading"); };

  if (!webgl) { fallback("Ton appareil n’affiche pas la 3D : KUMAŌ reste en image."); }
  else if (toggle) { toggle.hidden = false; label(); toggle.addEventListener("click", () => { on = !on; save(on ? "on" : "off"); label(); if (on) { setHint("Modèle 3D interactif : glisse pour le faire pivoter, suis son regard."); load(); } else { unload(); setHint("Scène 3D désactivée : KUMAŌ reste en image."); } }); }

  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { load(); ctl && ctl.resume(); } else ctl && ctl.pause(); }, { rootMargin: "300px 0px" }).observe(box);
  else { visible = true; load(); }
  document.addEventListener("visibilitychange", () => { if (!ctl) return; document.hidden ? ctl.pause() : visible && ctl.resume(); });

  greetBtn && greetBtn.addEventListener("click", () => { if (ctl) ctl.greet(); else if (on && webgl) { load(); } });
  portalLink && portalLink.addEventListener("click", (e) => {
    if (!ctl || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault(); ctl.portal(); setTimeout(() => { location.href = portalLink.href; }, 620);
  });
})();
