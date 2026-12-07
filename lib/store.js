// Stockage serveur du Studio (JSON atomique). Emplacement : DATA_DIR (défaut ./data/runtime).
// ⚠ Sur un hébergeur à disque éphémère, DATA_DIR doit pointer vers un disque persistant (voir docs/AUDIT.md).
import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const dataDir = (root) => process.env.DATA_DIR || path.join(root, "data", "runtime");
const EMPTY = () => ({ works: {}, customWorks: [], news: [], drafts: [], audit: [] });
let queue = Promise.resolve();
let mem = null;

async function load(root) {
  if (mem) return mem;
  try { mem = { ...EMPTY(), ...JSON.parse(await readFile(path.join(dataDir(root), "store.json"), "utf-8")) }; }
  catch { mem = EMPTY(); }
  return mem;
}
export const getStore = (root) => load(root);

// Toute écriture est sérialisée puis écrite de façon atomique (fichier temporaire + renommage).
export function mutate(root, fn, who = "studio", note = "") {
  queue = queue.then(async () => {
    const s = await load(root);
    const result = await fn(s);
    if (note) { s.audit.unshift({ at: new Date().toISOString(), who, note }); s.audit = s.audit.slice(0, 200); }
    const dir = dataDir(root);
    await mkdir(dir, { recursive: true });
    const tmp = path.join(dir, `store.${randomUUID()}.tmp`);
    await writeFile(tmp, JSON.stringify(s, null, 1), "utf-8");
    await rename(tmp, path.join(dir, "store.json"));
    return result;
  });
  return queue;
}
export const newId = () => randomUUID().slice(0, 8);
