// Stockage du Studio : PostgreSQL si DATABASE_URL est disponible, sinon fichier JSON local.
// Le contenu éditorial du manga reste versionné dans data/content.json et les autres fichiers du dépôt.
import { readFile, writeFile, rename, mkdir, copyFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import pg from "pg";

const { Pool } = pg;
export const dataDir = (root) => process.env.DATA_DIR || path.join(root, "data", "runtime");
const EMPTY = () => ({ works: {}, customWorks: [], news: [], drafts: [], media: [], audit: [] });
let queue = Promise.resolve();
let mem = null;
let pool = null;
let databaseInit = null;
let storageBackend = "local";

const databaseConfigured = () => Boolean(process.env.DATABASE_URL);

function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 30000,
      keepAlive: true
    });
    pool.on("error", (error) => console.error("neV.MANGA PostgreSQL pool error:", error?.message || error));
  }
  return pool;
}

async function loadFile(root) {
  try {
    return { ...EMPTY(), ...JSON.parse(await readFile(path.join(dataDir(root), "store.json"), "utf-8")) };
  } catch {
    return EMPTY();
  }
}

async function ensureDatabase(root) {
  if (!databaseConfigured()) throw new Error("DATABASE_URL is not configured");
  if (!databaseInit) {
    databaseInit = (async () => {
      const client = getPool();
      await client.query(
        "CREATE TABLE IF NOT EXISTS nev_manga_studio_state (id SMALLINT PRIMARY KEY CHECK (id = 1), data JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())"
      );
      await client.query(
        "CREATE TABLE IF NOT EXISTS nev_manga_media_files (file TEXT PRIMARY KEY, mime TEXT NOT NULL, data BYTEA NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())"
      );

      const existing = await client.query("SELECT id FROM nev_manga_studio_state WHERE id = 1");
      if (!existing.rowCount) {
        const seed = await loadFile(root);
        await client.query(
          "INSERT INTO nev_manga_studio_state (id, data) VALUES (1, $1::jsonb) ON CONFLICT (id) DO NOTHING",
          [JSON.stringify(seed)]
        );

        // Si les anciens médias sont encore présents sur le disque local, les copier dans PostgreSQL.
        for (const item of seed.media || []) {
          if (!item || !/^[a-f0-9]{16}\.(png|jpg|webp)$/.test(item.file || "")) continue;
          try {
            const bytes = await readFile(path.join(dataDir(root), "media", item.file));
            const mime = item.mime || ({ png: "image/png", jpg: "image/jpeg", webp: "image/webp" })[item.file.split(".").pop()];
            await client.query(
              "INSERT INTO nev_manga_media_files (file, mime, data) VALUES ($1, $2, $3) ON CONFLICT (file) DO NOTHING",
              [item.file, mime, bytes]
            );
          } catch {
            // Un ancien fichier absent ne bloque pas la migration du reste du Studio.
          }
        }
      }
      return client;
    })().catch((error) => {
      databaseInit = null;
      throw error;
    });
  }
  return databaseInit;
}

async function activeDatabase(root) {
  if (!databaseConfigured() || storageBackend === "local-fallback") return null;
  try {
    const client = await ensureDatabase(root);
    storageBackend = "postgres";
    return client;
  } catch (error) {
    storageBackend = "local-fallback";
    console.error("neV.MANGA PostgreSQL unavailable; using local fallback:", error?.message || error);
    return null;
  }
}

async function persistFile(root, state) {
  const dir = dataDir(root);
  await mkdir(dir, { recursive: true });
  const tmp = path.join(dir, "store." + randomUUID() + ".tmp");
  await writeFile(tmp, JSON.stringify(state, null, 1), "utf-8");
  try {
    await copyFile(path.join(dir, "store.json"), path.join(dir, "store.prev.json"));
  } catch {
    // Premier enregistrement.
  }
  await rename(tmp, path.join(dir, "store.json"));
}

async function load(root) {
  if (mem) return mem;
  const client = await activeDatabase(root);
  if (client) {
    try {
      const result = await client.query("SELECT data FROM nev_manga_studio_state WHERE id = 1");
      mem = { ...EMPTY(), ...(result.rows[0]?.data || {}) };
      return mem;
    } catch (error) {
      storageBackend = "local-fallback";
      console.error("neV.MANGA PostgreSQL read failed; using local fallback:", error?.message || error);
    }
  }
  mem = await loadFile(root);
  if (!databaseConfigured()) storageBackend = "local";
  return mem;
}

export const getStore = (root) => load(root);
export const storageMode = () => storageBackend;

export async function getMedia(root, file) {
  if (!/^[a-f0-9]{16}\.(png|jpg|webp)$/.test(file || "")) return null;
  const client = await activeDatabase(root);
  if (client) {
    try {
      const result = await client.query("SELECT mime, data FROM nev_manga_media_files WHERE file = $1", [file]);
      if (result.rows[0]) return { mime: result.rows[0].mime, data: result.rows[0].data };
    } catch (error) {
      storageBackend = "local-fallback";
      console.error("neV.MANGA PostgreSQL media read failed; using local fallback:", error?.message || error);
    }
  }
  try {
    const data = await readFile(path.join(dataDir(root), "media", file));
    const ext = file.split(".").pop();
    return { data, mime: ({ png: "image/png", jpg: "image/jpeg", webp: "image/webp" })[ext] };
  } catch {
    return null;
  }
}

export async function saveMedia(root, file, data, mime) {
  const client = await activeDatabase(root);
  if (client) {
    try {
      await client.query(
        "INSERT INTO nev_manga_media_files (file, mime, data) VALUES ($1, $2, $3) ON CONFLICT (file) DO UPDATE SET mime = EXCLUDED.mime, data = EXCLUDED.data, updated_at = NOW()",
        [file, mime, data]
      );
      return;
    } catch (error) {
      storageBackend = "local-fallback";
      console.error("neV.MANGA PostgreSQL media write failed; using local fallback:", error?.message || error);
    }
  }
  const dir = path.join(dataDir(root), "media");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, file), data);
}

export async function removeMedia(root, file) {
  const client = await activeDatabase(root);
  if (client) {
    try {
      await client.query("DELETE FROM nev_manga_media_files WHERE file = $1", [file]);
      return;
    } catch (error) {
      storageBackend = "local-fallback";
      console.error("neV.MANGA PostgreSQL media delete failed; using local fallback:", error?.message || error);
    }
  }
  await unlink(path.join(dataDir(root), "media", file)).catch(() => {});
}

// Toutes les écritures sont sérialisées. Avec DATABASE_URL, l'état complet est stocké dans une ligne JSONB.
export function mutate(root, fn, who = "studio", note = "") {
  const run = queue.then(async () => {
    const state = await load(root);
    const result = await fn(state);
    if (note) {
      state.audit.unshift({ at: new Date().toISOString(), who, note });
      state.audit = state.audit.slice(0, 200);
    }

    const client = await activeDatabase(root);
    if (client) {
      try {
        await client.query(
          "INSERT INTO nev_manga_studio_state (id, data, updated_at) VALUES (1, $1::jsonb, NOW()) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()",
          [JSON.stringify(state)]
        );
        return result;
      } catch (error) {
        storageBackend = "local-fallback";
        console.error("neV.MANGA PostgreSQL write failed; using local fallback:", error?.message || error);
      }
    }
    await persistFile(root, state);
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

export const newId = () => randomUUID().slice(0, 8);

export function replaceAll(root, next, who = "admin") {
  return mutate(root, (state) => {
    for (const key of Object.keys(state)) if (key !== "audit" && key !== "media") delete state[key];
    Object.assign(state, { works: {}, customWorks: [], news: [], drafts: [] }, next);
  }, who, "Restauration d'une sauvegarde");
}
