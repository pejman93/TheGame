import "server-only";
import { hasRedis, redis } from "./kv";
import { sign } from "./secret";
import { readJson, saveFile } from "./storage";
import type { PlayProgress, PlayStats, ProgressEvent } from "./types";

const TTL = 60 * 60 * 24 * 180; // keep live progress for about six months

/** The progress file name carries a keyed hash, so nobody can find it from the surprise id alone. */
function fileKey(id: string) {
  return `progress/${id}-${sign("progress", id, 12)}.json`;
}

export async function loadProgress(id: string): Promise<PlayProgress | null> {
  if (hasRedis()) {
    const raw = await redis<string>("GET", `tg:p:${id}`);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as PlayProgress;
    } catch {
      return null;
    }
  }
  return readJson<PlayProgress>(fileKey(id));
}

export async function saveProgress(p: PlayProgress): Promise<void> {
  const json = JSON.stringify(p);
  if (hasRedis()) {
    await redis("SET", `tg:p:${p.id}`, json, "EX", TTL);
    return;
  }
  await saveFile(fileKey(p.id), json, "application/json", { overwrite: true, maxAge: 60 });
}

const num = (v: unknown, min: number, max: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const iso = (v: unknown) => {
  const t = Date.parse(text(v, 40));
  return Number.isNaN(t) ? null : new Date(t).toISOString();
};

/** Validates an untrusted progress report from a player. */
export function parseReport(body: unknown): Omit<PlayProgress, "updatedAt"> | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const s = (b.stats ?? {}) as Record<string, unknown>;
  const stats: PlayStats = {
    ms: num(s.ms, 0, 6 * 60 * 60 * 1000),
    escapes: num(s.escapes, 0, 999),
    taps: num(s.taps, 0, 999),
    fails: num(s.fails, 0, 999),
    paranoia: num(s.paranoia, 0, 100),
    skipped: s.skipped === true,
  };
  const events: ProgressEvent[] = (Array.isArray(b.events) ? b.events : [])
    .slice(-40)
    .map((e) => {
      const ev = (e ?? {}) as Record<string, unknown>;
      const t = iso(ev.t);
      const label = text(ev.label, 100);
      return t && label ? { t, label } : null;
    })
    .filter((e): e is ProgressEvent => Boolean(e));
  const startedAt = iso(b.startedAt);
  const id = text(b.id, 40);
  if (!id || !startedAt) return null;
  return {
    id,
    startedAt,
    stage: num(b.stage, 0, 100),
    total: num(b.total, 1, 100),
    label: text(b.label, 100),
    finished: b.finished === true,
    stats,
    events,
  };
}

/** Keeps events from earlier visits (e.g. an early peek while it was still sealed). */
export function merge(prev: PlayProgress | null, next: Omit<PlayProgress, "updatedAt">): PlayProgress {
  const seen = new Set<string>();
  const events = [...(prev?.events ?? []), ...next.events]
    .filter((e) => {
      const k = `${e.t}|${e.label}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => a.t.localeCompare(b.t))
    .slice(-60);
  // Once someone has finished, a later replay doesn't undo it.
  const keepFinished = prev?.finished && !next.finished;
  return {
    ...(keepFinished ? prev! : next),
    events,
    updatedAt: new Date().toISOString(),
  };
}
