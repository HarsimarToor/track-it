import { createHash, randomBytes } from "node:crypto";

/**
 * Tokens for invite and reset links.
 * 32 random bytes = 256 bits: impossible to guess. The link carries the
 * token; the database keeps only its SHA-256 hash, so a leaked table can't
 * be turned back into working links.
 */
export function newToken() {
  const token = randomBytes(32).toString("base64url"); // 43 URL-safe characters
  return { token, hash: hashToken(token) };
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/** The site's own address, for building links (set per environment). */
export function appUrl(path: string) {
  const base = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path}`;
}
