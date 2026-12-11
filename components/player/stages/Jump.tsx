"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { vibrate } from "@/lib/client/audio-engine";
import { seeded, sleep, type StageProps } from "../shared";

type Phase = "ask" | "hold" | "fall" | "flash";
const HOLD_MS = 1600;

/** A night skyline with lit windows, the same for every play of one surprise. */
function useSkyline(seed: string) {
  return useMemo(() => {
    const buildings: { x: number; w: number; h: number; windows: { x: number; y: number }[] }[] = [];
    let x = -10;
    let k = 0;
    while (x < 410) {
      const w = 22 + seeded(seed, k++) * 40;
      const h = 70 + seeded(seed, k++) * 190;
      const windows: { x: number; y: number }[] = [];
      for (let wy = 300 - h + 10; wy < 290; wy += 14) {
        for (let wx = x + 5; wx < x + w - 6; wx += 9) {
          if (seeded(seed, k++) < 0.22) windows.push({ x: wx, y: wy });
        }
      }
      buildings.push({ x, w, h, windows });
      x += w + 2;
    }
    return buildings;
  }, [seed]);
}

/** The leap of faith. Hold to jump, fall past the city, crash through the glass into the party. */
export function Jump({ stage, cfg, audio, next, track }: StageProps<"jump">) {
  const [phase, setPhase] = useState<Phase>("ask");
  const [wrong, setWrong] = useState(0);
  const [hold, setHold] = useState(0);
  const [hint, setHint] = useState("");
  const start = useRef<number | null>(null);
  const raf = useRef(0);
  const beat = useRef(0);
  const cancelled = useRef(false);
  const city = useSkyline(cfg.id);

  useEffect(
    () => () => {
      cancelled.current = true;
      cancelAnimationFrame(raf.current);
    },
    [],
  );

  const yes = () => {
    audio.unlock();
    audio.sfx("whoosh");
    setPhase("hold");
  };
  const no = () => {
    audio.unlock();
    audio.sfx("error");
    track("escape", 'Said "No" on the rooftop');
    setWrong((w) => w + 1);
  };

  const jump = async () => {
    setPhase("fall");
    audio.stopAll();
    audio.sfx("whoosh");
    vibrate([80, 60, 80, 60, 300]);
    for (let i = 0; i < 4; i++) {
      await sleep(550);
      if (cancelled.current) return;
      audio.sfx(i % 2 ? "heartbeat" : "whoosh");
    }
    audio.sfx("shatter");
    setPhase("flash");
    await sleep(800);
    if (!cancelled.current) next();
  };

  const tick = () => {
    if (start.current === null) return;
    const p = Math.min(1, (performance.now() - start.current) / HOLD_MS);
    setHold(p);
    if (performance.now() - beat.current > 420) {
      beat.current = performance.now();
      audio.sfx("heartbeat");
      vibrate(30);
    }
    if (p >= 1) {
      start.current = null;
      void jump();
      return;
    }
    raf.current = requestAnimationFrame(tick);
  };

  const down = (e: React.PointerEvent) => {
    e.preventDefault();
    audio.unlock(); // a real tap, so the finale's music is allowed to play
    setHint("");
    start.current = performance.now();
    beat.current = 0;
    raf.current = requestAnimationFrame(tick);
  };
  const up = () => {
    if (start.current === null) return;
    start.current = null;
    cancelAnimationFrame(raf.current);
    setHold(0);
    setHint("Scared? Hold it all the way.");
  };

  return (
    <div className={`stage jump jump-${phase}`}>
      <div className="sky" aria-hidden />
      <svg className="city" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden>
        {city.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={300 - b.h} width={b.w} height={b.h} fill="#08080a" />
            {b.windows.map((w, j) => (
              <rect key={j} x={w.x} y={w.y} width="3.5" height="5" fill="#f2c230" opacity="0.75" />
            ))}
          </g>
        ))}
      </svg>
      <div className="streaks" aria-hidden />
      <div className="ledge" aria-hidden />

      {phase === "ask" && (
        <div className="jump-card">
          <div className="kicker">The last test</div>
          <h1>{stage.question}</h1>
          {wrong > 0 && <p className="warn">Wrong answer. Try again.</p>}
          <div className="row">
            <button className="btn btn-primary btn-lg" onClick={yes}>
              Yes
            </button>
            <button className="btn btn-ghost btn-lg" onClick={wrong > 0 ? yes : no}>
              {wrong > 0 ? "…Yes" : "No"}
            </button>
          </div>
        </div>
      )}

      {phase === "hold" && (
        <div className="jump-card">
          <div className="kicker">Then prove it</div>
          <h1>Jump.</h1>
          <button
            className="hold-btn"
            style={{ ["--p" as string]: hold }}
            onPointerDown={down}
            onPointerUp={up}
            onPointerLeave={up}
            onPointerCancel={up}
            onContextMenu={(e) => e.preventDefault()}
          >
            <span>{stage.button}</span>
          </button>
          <p className="muted small">{hint || "Press and hold. Don't let go."}</p>
        </div>
      )}

      {phase === "flash" && <div className="flash" aria-hidden />}
    </div>
  );
}
