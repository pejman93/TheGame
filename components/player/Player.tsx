"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AudioEngine } from "@/lib/client/audio-engine";
import { sendProgress } from "@/lib/client/progress";
import type { ProgressEvent, SurpriseConfig, TrackingMode } from "@/lib/types";
import type { Stage } from "@/games/types";
import { SCRIPTS } from "@/games";
import { Eyes } from "@/components/brand/Eyes";
import { Gate } from "./stages/Gate";
import { VoiceNote } from "./stages/VoiceNote";
import { Chat } from "./stages/Chat";
import { Terms } from "./stages/Terms";
import { Loading } from "./stages/Loading";
import { Captcha } from "./stages/Captcha";
import { Glitch } from "./stages/Glitch";
import { Blackout } from "./stages/Blackout";
import { Candles } from "./stages/Candles";
import { Reveal } from "./stages/Reveal";
import { FinaleGate } from "./stages/FinaleGate";
import { Finale } from "./stages/Finale";
import { News } from "./stages/News";
import { Intake } from "./stages/Intake";
import { Rules } from "./stages/Rules";
import { Knows } from "./stages/Knows";
import { Call } from "./stages/Call";
import { Crack } from "./stages/Crack";
import { FakeEnd } from "./stages/FakeEnd";
import { Jump } from "./stages/Jump";
import { labelOf, newSession, statsOf, type Session, type TrackKind } from "./shared";

export function Player({
  cfg,
  preview,
  tracking = "off",
}: {
  cfg: SurpriseConfig;
  preview: boolean;
  tracking?: TrackingMode;
}) {
  const audioRef = useRef<AudioEngine | null>(null);
  if (!audioRef.current) audioRef.current = new AudioEngine();
  const audio = audioRef.current;

  const script = SCRIPTS[cfg.game];
  const stages = useMemo<Stage[]>(() => {
    if (!script) return [];
    const hasVoice = Boolean(cfg.voice.main || cfg.voice.creepy);
    // Without any voice recording, voice-note screens are skipped (the rest still has sound).
    return script.build(cfg).filter((s) => s.type !== "voice" || hasVoice);
  }, [cfg, script]);

  const [index, setIndex] = useState(0);
  const [askSkip, setAskSkip] = useState(false);
  const [muted, setMuted] = useState(false);
  const [locked, setLocked] = useState(() => isLocked(cfg, preview));

  // What happens during this play-through: shown in the case file, reported to the sender.
  const sessionRef = useRef<Session | null>(null);
  if (!sessionRef.current) sessionRef.current = newSession();
  const session = sessionRef.current;
  const events = useRef<ProgressEvent[]>([]);
  const report = tracking !== "off" && !preview;

  const track = useCallback(
    (kind: TrackKind | null, note?: string) => {
      if (kind === "escape") session.escapes += 1;
      if (kind === "tap") session.taps += 1;
      if (kind === "fail") session.fails += 1;
      if (note) session.notes.push({ t: new Date().toISOString(), label: note });
    },
    [session],
  );

  // Report progress to the sender's Mission Control. On a small storage plan only
  // "opened" and "reached the surprise" are sent (see lib/kv.ts).
  useEffect(() => {
    if (!report || locked) return;
    const st = stages[index];
    if (!st) return;
    const now = new Date().toISOString();
    events.current.push(...session.notes.splice(0));
    const label = labelOf(st);
    events.current.push({ t: now, label });
    events.current.sort((a, b) => a.t.localeCompare(b.t));
    const finished = st.type === "finale";
    if (tracking === "milestones" && index !== 0 && !finished) return;
    const stats = statsOf(session);
    if (finished && stats.escapes) events.current.push({ t: now, label: `Escape attempts in total: ${stats.escapes}` });
    sendProgress({
      id: cfg.id,
      startedAt: new Date(session.startedAt).toISOString(),
      stage: index,
      total: stages.length,
      label,
      finished,
      stats,
      events: events.current.slice(-40),
    });
  }, [index, locked, report, tracking, stages, cfg.id, session]);

  useEffect(() => {
    audio.preload({ main: cfg.voice.main, creepy: cfg.voice.creepy });
    for (const src of [...cfg.photos.map((p) => p.url), cfg.head?.url]) {
      if (!src) continue;
      const img = new Image();
      img.src = src;
    }
    return () => audio.stopAll();
  }, [audio, cfg]);

  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    mainRef.current?.closest(".pv-body")?.scrollTo(0, 0); // inside a preview
    const t = stages[index]?.type;
    if (t === "finale-gate" || t === "finale") audio.stopDrone();
  }, [index, stages, audio]);

  if (!script) return <div className="stage">This game is not available yet.</div>;
  if (locked) return <Sealed cfg={cfg} report={report && tracking === "full"} onOpen={() => setLocked(false)} />;

  const stage = stages[index];
  const next = () => setIndex((i) => Math.min(i + 1, stages.length - 1));
  // "Skip to the surprise" lands on the last tap before the finale (it also unlocks sound).
  const gateIndex = stages.findIndex((s) => s.type === "finale-gate" || s.type === "jump");
  const canSkip = index > 0 && index < gateIndex;
  const isFinale = stage.type === "finale";
  const lastBeforeFinale = gateIndex > 0 ? gateIndex : stages.length - 1;
  const integrity = Math.max(3, Math.round(100 - (index / lastBeforeFinale) * 97));

  const props = { cfg, audio, next, session, track };
  return (
    <main ref={mainRef} className={`player ${isFinale ? "theme-finale" : `theme-${script.theme}`}`}>
      {script.hud && index > 0 && !isFinale && (
        <RealityMeter value={integrity} broken={stage.type === "fake-end" || stage.type === "glitch"} />
      )}
      {/* `key` remounts each stage so its script starts fresh. */}
      <div key={index} className="stage-wrap">
        {renderStage(stage, props)}
      </div>

      {index > 0 && (
        <button
          className="mute"
          aria-label={muted ? "Unmute" : "Mute"}
          onClick={() => {
            audio.unlock();
            audio.setMuted(!muted);
            setMuted(!muted);
          }}
        >
          {muted ? "🔇" : "🔊"}
        </button>
      )}

      {canSkip && (
        <button className="skip" aria-label="Skip to the surprise" onClick={() => setAskSkip(true)}>
          🎈
        </button>
      )}
      {askSkip && (
        <div className="modal" role="dialog" aria-modal="true">
          <div className="card">
            <p>Too much? Skip straight to the surprise.</p>
            <div className="row">
              <button
                className="btn btn-primary"
                onClick={() => {
                  audio.unlock();
                  audio.stopAll();
                  session.skipped = true;
                  session.notes.push({ t: new Date().toISOString(), label: "Used the secret skip button 🎈" });
                  setAskSkip(false);
                  setIndex(gateIndex >= 0 ? gateIndex : stages.length - 1);
                }}
              >
                Skip to the surprise
              </button>
              <button className="btn btn-ghost" onClick={() => setAskSkip(false)}>
                Keep playing
              </button>
            </div>
          </div>
        </div>
      )}
      {preview && <div className="preview-badge">Preview</div>}
    </main>
  );
}

type Common = {
  cfg: SurpriseConfig;
  audio: AudioEngine;
  next: () => void;
  session: Session;
  track: (kind: TrackKind | null, note?: string) => void;
};

function renderStage(stage: Stage, p: Common) {
  switch (stage.type) {
    case "gate":
      return <Gate stage={stage} {...p} />;
    case "voice":
      return <VoiceNote stage={stage} {...p} />;
    case "chat":
      return <Chat stage={stage} {...p} />;
    case "terms":
      return <Terms stage={stage} {...p} />;
    case "loading":
      return <Loading stage={stage} {...p} />;
    case "captcha":
      return <Captcha stage={stage} {...p} />;
    case "glitch":
      return <Glitch stage={stage} {...p} />;
    case "blackout":
      return <Blackout stage={stage} {...p} />;
    case "candles":
      return <Candles stage={stage} {...p} />;
    case "reveal":
      return <Reveal stage={stage} {...p} />;
    case "finale-gate":
      return <FinaleGate stage={stage} {...p} />;
    case "news":
      return <News stage={stage} {...p} />;
    case "finale":
      return <Finale stage={stage} {...p} />;
    case "intake":
      return <Intake stage={stage} {...p} />;
    case "rules":
      return <Rules stage={stage} {...p} />;
    case "knows":
      return <Knows stage={stage} {...p} />;
    case "call":
      return <Call stage={stage} {...p} />;
    case "crack":
      return <Crack stage={stage} {...p} />;
    case "fake-end":
      return <FakeEnd stage={stage} {...p} />;
    case "jump":
      return <Jump stage={stage} {...p} />;
  }
}

/** "Reality integrity": drops with every stage of The Game. */
function RealityMeter({ value, broken }: { value: number; broken: boolean }) {
  const bars = 10;
  const lit = Math.ceil((value / 100) * bars);
  return (
    <div className={`hud ${broken ? "hud-broken" : ""} ${value < 30 ? "hud-low" : ""}`} aria-label={`Reality integrity ${value}%`}>
      <span className="hud-label">REALITY</span>
      <span className="hud-bars" aria-hidden>
        {Array.from({ length: bars }, (_, i) => (
          <i key={i} className={i < lit ? "on" : ""} />
        ))}
      </span>
      <span className="hud-num" key={value}>
        {broken ? "ERR" : `${value}%`}
      </span>
    </div>
  );
}

function isLocked(cfg: SurpriseConfig, preview: boolean) {
  if (preview || !cfg.unlockAt) return false;
  return Date.parse(cfg.unlockAt) > Date.now();
}

/** Shown before the unlock time: a sealed package with a countdown. */
function Sealed({ cfg, report, onOpen }: { cfg: SurpriseConfig; report: boolean; onOpen: () => void }) {
  const target = Date.parse(cfg.unlockAt ?? "");
  // Tell the sender someone peeked early. It's the best part.
  useEffect(() => {
    if (!report) return;
    const t = new Date().toISOString();
    sendProgress({
      id: cfg.id,
      startedAt: t,
      stage: 0,
      total: 1,
      label: "Tried to open it early. Still sealed 👀",
      finished: false,
      stats: { ms: 0, escapes: 0, taps: 0, fails: 0, paranoia: 0, skipped: false },
      events: [{ t, label: "Tried to open it early. Still sealed 👀" }],
    });
  }, [cfg.id, report]);
  // Starts empty so the server and browser render the same HTML; ticks after mount.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = now === null ? 1 : Math.max(0, target - now);
  const d = Math.floor(left / 86_400_000);
  const h = Math.floor((left / 3_600_000) % 24);
  const m = Math.floor((left / 60_000) % 60);
  const s = Math.floor((left / 1000) % 60);
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <main className="player theme-sealed">
      <div className="stage sealed">
        <Eyes size={200} />
        <div className="kicker">Sealed</div>
        <h1 className="sealed-title">Not yet, {cfg.recipientName}.</h1>
        {left > 0 ? (
          <>
            <p className="muted">Something is waiting for you. It opens at the right moment, not a second earlier.</p>
            <div className="countdown" aria-live="off">
              {now === null ? (
                "--:--:--"
              ) : (
                <>
                  {d > 0 && <span>{d}d </span>}
                  {pad(h)}:{pad(m)}:{pad(s)}
                </>
              )}
            </div>
          </>
        ) : (
          <>
            <p className="muted">It&apos;s time.</p>
            <button className="btn btn-primary btn-lg pulse" onClick={onOpen}>
              Open it
            </button>
          </>
        )}
      </div>
    </main>
  );
}
