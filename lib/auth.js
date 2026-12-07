// Authentification du Studio : mot de passe (variable STUDIO_PASSWORD) + session signée HMAC, cookie HttpOnly.
import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";

const secret = process.env.STUDIO_SECRET || process.env.STUDIO_PASSWORD || randomBytes(32).toString("hex");
const TTL = 12 * 3600 * 1000;
const sign = (v) => createHmac("sha256", secret).update(v).digest("base64url");
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };

export const studioEnabled = () => Boolean(process.env.STUDIO_PASSWORD && process.env.STUDIO_PASSWORD.length >= 8);
export const passwordOk = (p) => studioEnabled() && safeEq(createHmac("sha256", "pw").update(String(p)).digest("hex"), createHmac("sha256", "pw").update(process.env.STUDIO_PASSWORD).digest("hex"));
export function makeSession() { const body = Buffer.from(JSON.stringify({ r: "admin", exp: Date.now() + TTL })).toString("base64url"); return `${body}.${sign(body)}`; }
export function readSession(req) {
  const raw = /(?:^|;\s*)nev_studio=([^;]+)/.exec(req.headers.cookie || "")?.[1];
  if (!raw) return null;
  const [body, sig] = raw.split(".");
  if (!body || !sig || !safeEq(sig, sign(body))) return null;
  try { const s = JSON.parse(Buffer.from(body, "base64url").toString()); return s.exp > Date.now() ? s : null; } catch { return null; }
}
export const sessionCookie = (value, secure) => `nev_studio=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${value ? TTL / 1000 : 0}${secure ? "; Secure" : ""}`;
