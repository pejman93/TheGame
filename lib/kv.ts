import "server-only";
import { usingBlob } from "./storage";
import type { TrackingMode } from "./types";

/**
 * Optional Redis (Upstash, free tier) for live tracking, counters and rate limits.
 * Add it in Vercel → Storage → Upstash for Redis; it sets KV_REST_API_URL and KV_REST_API_TOKEN.
 * Without it everything still works: tracking falls back to two milestones per play on Blob.
 */
const URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export function hasRedis(): boolean {
  return Boolean(URL && TOKEN);
}

/** Runs one Redis command over Upstash's REST API. Returns null when Redis is missing or fails. */
export async function redis<T = unknown>(...command: (string | number)[]): Promise<T | null> {
  if (!URL || !TOKEN) return null;
  try {
    const res = await fetch(URL, {
      method: "POST",
      headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
      body: JSON.stringify(command),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: T };
    return data.result ?? null;
  } catch {
    return null;
  }
}

/** How much live tracking this deployment can afford. */
export function trackingMode(): TrackingMode {
  if (hasRedis()) return "full";
  // Vercel Blob's free tier has few writes per month: only "opened" and "finished" are saved.
  if (usingBlob()) return "milestones";
  return process.env.VERCEL ? "off" : "full";
}

/** Fixed-window rate limit per key. Always allows when Redis is not configured. */
export async function rateLimit(key: string, limit: number, windowSec: number): Promise<boolean> {
  if (!hasRedis()) return true;
  const k = `tg:rl:${key}:${Math.floor(Date.now() / 1000 / windowSec)}`;
  const n = await redis<number>("INCR", k);
  if (n === 1) await redis("EXPIRE", k, windowSec);
  return n === null || n <= limit;
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] || req.headers.get("x-real-ip") || "unknown").trim().slice(0, 64);
}

/** Public counters for social proof on the home page. */
export async function bump(name: "created" | "played" | "finished"): Promise<void> {
  await redis("INCR", `tg:c:${name}`);
}

/** Cached for 10 minutes so pages that show it can stay static. */
export async function count(name: "created" | "played" | "finished"): Promise<number | null> {
  if (!URL || !TOKEN) return null;
  try {
    const res = await fetch(URL, {
      method: "POST",
      headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
      body: JSON.stringify(["GET", `tg:c:${name}`]),
      next: { revalidate: 600 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: string | null };
    return data.result == null ? null : Number(data.result) || 0;
  } catch {
    return null;
  }
}
