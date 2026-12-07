// Modèle multi-œuvres : base (data/works.json) + modifications du Studio (store) + œuvres créées dans le Studio.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getStore } from "./store.js";
import { slugify } from "./data.js";

export const STATUSES = {
  conception: "En conception", developpement: "En développement", preparation: "En préparation",
  publication: "En publication", pause: "En pause", termine: "Terminé", archive: "Archivé",
};
export const MODULES = ["personnages", "chapitres", "volumes", "sagas", "familles", "univers", "carte", "chronologie", "galerie", "actualites"];

export async function loadWorks(root, data, { all = false } = {}) {
  const base = JSON.parse(await readFile(path.join(root, "data", "works.json"), "utf-8"));
  const store = await getStore(root);
  const list = [...base, ...store.customWorks].map((w) => {
    const patch = store.works[w.slug] || {};
    const m = { ...w, ...patch };
    if (m.slug === "project-beyond") {
      m.summary = m.summary || data.project.summary;
      m.readable = data.chapters.length;
      m.counts = { personnages: data.people.length, chapitres: data.chapters.length, sagas: data.sagas.length, arcs: data.arcs.length, etats: data.states.length, familles: data.families.length };
    } else { m.readable = 0; m.counts = {}; }
    m.statusLabel = STATUSES[m.status] || m.status;
    return m;
  }).sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.title.localeCompare(b.title, "fr"));
  return all ? list : list.filter((w) => w.visible !== false && w.status !== "archive");
}
export const workHref = (w) => `/oeuvres/${w.slug}`;
export const newSlug = (title, taken) => { let s = slugify(title) || "oeuvre", n = 2, base = s; while (taken.has(s)) s = `${base}-${n++}`; return s; };
