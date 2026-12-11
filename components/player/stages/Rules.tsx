"use client";
import { useEffect, useRef, useState } from "react";
import { vibrate } from "@/lib/client/audio-engine";
import { sleep, type StageProps } from "../shared";

/** The rules, one at a time, then a finger signature. The signature comes back in the finale. */
export function Rules({ stage, cfg, audio, next, session }: StageProps<"rules">) {
  const [shown, setShown] = useState(0);
  const [signed, setSigned] = useState(false);
  const [stamped, setStamped] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const inked = useRef(0);
  const readyAt = useRef(0);
  const firstStroke = useRef(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (let k = 1; k <= stage.rules.length; k++) {
        await sleep(k === 1 ? 500 : 900);
        if (cancelled) return;
        setShown(k);
        audio.sfx("type");
      }
      readyAt.current = Date.now();
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const all = shown >= stage.rules.length;

  // Size the drawing surface once it appears.
  useEffect(() => {
    const c = canvas.current;
    if (!all || !c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = c.getBoundingClientRect();
    c.width = r.width * dpr;
    c.height = r.height * dpr;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = "#1c160d";
  }, [all]);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const clear = () => {
    const c = canvas.current;
    c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    inked.current = 0;
    setSigned(false);
  };

  const submit = async () => {
    if (!signed || stamped) return;
    try {
      session.signature = canvas.current?.toDataURL("image/png");
    } catch {
      /* ignore */
    }
    session.hesitationMs = Math.max(0, (firstStroke.current || Date.now()) - readyAt.current);
    setStamped(true);
    audio.sfx("stamp");
    vibrate(70);
    await sleep(1500);
    next();
  };

  return (
    <div className="stage rules">
      <div className="paper">
        <div className="paper-head">CURIOSITY INC.</div>
        <h2>{stage.title}</h2>
        <ol className="rule-list">
          {stage.rules.slice(0, shown).map((r, k) => (
            <li key={k}>{r}</li>
          ))}
        </ol>
        {all && (
          <div className="sign">
            <p className="sign-label">Sign here, {cfg.recipientName}</p>
            <canvas
              ref={canvas}
              className="sign-pad"
              aria-label="Signature pad: draw your signature"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                drawing.current = true;
                last.current = point(e);
                if (!firstStroke.current) firstStroke.current = Date.now();
              }}
              onPointerMove={(e) => {
                if (!drawing.current || !last.current) return;
                const p = point(e);
                const ctx = canvas.current?.getContext("2d");
                if (!ctx) return;
                ctx.beginPath();
                ctx.moveTo(last.current.x, last.current.y);
                ctx.lineTo(p.x, p.y);
                ctx.stroke();
                inked.current += Math.hypot(p.x - last.current.x, p.y - last.current.y);
                last.current = p;
                if (inked.current > 90 && !signed) setSigned(true);
              }}
              onPointerUp={() => {
                drawing.current = false;
                last.current = null;
              }}
              onPointerCancel={() => {
                drawing.current = false;
                last.current = null;
              }}
            />
            <div className="sign-actions">
              <button type="button" className="text-btn" onClick={clear} disabled={stamped}>
                Clear
              </button>
              <button className="btn btn-primary" disabled={!signed || stamped} onClick={submit}>
                {stage.button}
              </button>
            </div>
          </div>
        )}
        {stamped && <div className="stamp stamp-red">BINDING</div>}
      </div>
    </div>
  );
}
