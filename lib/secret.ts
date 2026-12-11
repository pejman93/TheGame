import "server-only";
import { createHmac, timingSafeEqual } from "crypto";

/**
 * Keys derived from a server secret, so private links (Mission Control) can be checked
 * without storing anything. Set THEGAME_SECRET on Vercel to control it; otherwise an
 * existing server-only token is used.
 */
function secret(): string {
  return (
    process.env.THEGAME_SECRET ||
    process.env.BLOB_READ_WRITE_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    "local-development-secret"
  );
}

export function sign(purpose: string, id: string, length = 16): string {
  return createHmac("sha256", secret()).update(`${purpose}:${id}`).digest("base64url").slice(0, length);
}

export function verify(purpose: string, id: string, key: unknown, length = 16): boolean {
  if (typeof key !== "string" || key.length !== length) return false;
  const expected = sign(purpose, id, length);
  return timingSafeEqual(Buffer.from(key), Buffer.from(expected));
}
