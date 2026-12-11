import type { AudioEngine } from "@/lib/client/audio-engine";
import type { PlayStats, ProgressEvent, SurpriseConfig } from "@/lib/types";
import type { Stage, StageType } from "@/games/types";

/** What the player remembers about this play-through (never leaves the device, except the stats). */
export interface Session {
  startedAt: number;
  escapes: number;
  taps: number;
  fails: number;
  skipped: boolean;
  /** Their finger signature from the rules, as a PNG data URL. */
  signature?: string;
  /** How long they hesitated before signing, in ms. */
  hesitationMs?: number;
  /** Their intake answers, in order. */
  answers: string[];
  /** Moments for the sender's timeline ("Hung up on the call"), with their time. */
  notes: ProgressEvent[];
}

export type TrackKind = "escape" | "tap" | "fail";

export interface StageProps<T extends StageType> {
  stage: Extract<Stage, { type: T }>;
  cfg: SurpriseConfig;
  audio: AudioEngine;
  next: () => void;
  session: Session;
  /** Count a notable action; an optional note goes to the sender's timeline. */
  track: (kind: TrackKind | null, note?: string) => void;
}

export function newSession(): Session {
  return { startedAt: Date.now(), escapes: 0, taps: 0, fails: 0, skipped: false, answers: [], notes: [] };
}

export function statsOf(s: Session): PlayStats {
  const ms = Date.now() - s.startedAt;
  const hesitation = Math.min(20, Math.round((s.hesitationMs ?? 0) / 1000) * 2);
  const paranoia = Math.min(99, 38 + s.escapes * 7 + s.taps * 6 + s.fails * 4 + hesitation);
  return { ms, escapes: s.escapes, taps: s.taps, fails: s.fails, paranoia, skipped: s.skipped };
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** A stable pseudo-random number in [0, 1) from a string (same surprise → same numbers). */
export function seeded(seed: string, salt = 0): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Default timeline labels for the sender's Mission Control. */
const LABELS: Record<StageType, string> = {
  gate: "Opened the gift",
  voice: "Heard your voice note",
  chat: "Chatting",
  terms: "Reading the terms and conditions",
  loading: "Stuck on the loading bar",
  captcha: "Taking the security check",
  glitch: "Watching the system crash",
  blackout: "In the dark",
  candles: "Lighting the candles",
  reveal: "Looking at the clues",
  news: "Watching the breaking news about themselves",
  "finale-gate": "One tap from the surprise",
  finale: "Reached the surprise 🎉",
  intake: "Taking the psychological evaluation",
  rules: "Signing the rules",
  knows: "Finding out what The Game knows",
  call: "Getting a phone call",
  crack: "Being told not to tap the screen",
  "fake-end": "Fell for the fake ending",
  jump: "Standing on the rooftop",
};

export function labelOf(stage: Stage): string {
  return stage.timeline ?? LABELS[stage.type];
}
