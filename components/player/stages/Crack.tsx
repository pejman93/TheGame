"use client";
import { useEffect, useRef, useState } from "react";
import { vibrate } from "@/lib/client/audio-engine";
import type { StageProps } from "../shared";

type Crack = { id: number; x: number; y: number; paths: string[] };

/** Random jagged lines radiating from a point, like glass that has been hit. */
function makeCrack(x: number, y: number, w: number, h: number): string[] {
  const paths: string[] = [];
  const rays = 8 + Math.floor(Math.random() * 5);
  const rings: [number, number][][] = [[], []];
  const f = (v: number) => v.toFixed(1);
  for (let r = 0; r < rays; r++) {
    let ang = (r / rays) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
    let px = x;
    let py = y;
    let d = `M${f(x)} ${f(y)}`;
    const len = (0.25 + Math.random() * 0.55) * Math.max(w, h);
    const segs = 5 + Math.floor(Math.random() * 4);
    for (let s = 1; s <= segs; s++) {
      ang += (Math.random() - 0.5) * 0.5;
      const step = (len / segs) * (0.6 + Math.random() * 0.8);
      px += Math.cos(ang) * step;
      py += Math.sin(ang) * step;
      d += ` L${f(px)} ${f(py)}`;
      if (s <= 2) rings[s - 1].push([px, py]);
      if (Math.random() < 0.25) {
        const ba = ang + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.6);
        const bl = step * (0.8 + Math.random());
        paths.push(`M${f(px)} ${f(py)} L${f(px + Math.cos(ba) * bl)} ${f(py + Math.sin(ba) * bl)}`);
      }
    }
    paths.push(d);
  }
  for (const ring of rings) if (ring.length > 2) paths.push(`M${ring.map((p) => `${f(p[0])} ${f(p[1])}`).join(" L")} Z`);
  return paths;
}

const TOLD = ["You tapped.", "Why would you do that?", "You were told."];

/** "Whatever you do, do not tap the screen." Nobody can resist. */
export function Crack({ stage, audio, next, track }: StageProps<"crack">) {
  const [cracks, setCracks] = useState<Crack[]>([]);
  const [msg, setMsg] = useState(stage.warning);
  const [obedient, setObedient] = useState(false);
  const [shatter, setShatter] = useState(false);
  const size = useRef({ w: 390, h: 844 });
  const done = useRef(false);
  const count = useRef(0);

  useEffect(() => {
    size.current = { w: window.innerWidth, h: window.innerHeight };
    audio.sfx("heartbeat");
    // Nobody waits this long. If they do, they get told to tap.
    const t1 = setTimeout(() => {
      if (count.current) return;
      setObedient(true);
      setMsg("Impressive self-control.");
    }, 9000);
    const t2 = setTimeout(() => {
      if (!count.current) setMsg("Now tap.");
    }, 11500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [audio]);

  const hit = (x: number, y: number) => {
    const { w, h } = size.current;
    count.current += 1;
    setCracks((c) => [...c, { id: Date.now() + Math.random(), x, y, paths: makeCrack(x, y, w, h) }]);
    audio.sfx("crack");
    vibrate(40 + count.current * 30);
  };

  const finish = () => {
    done.current = true;
    setTimeout(() => {
      setShatter(true);
      audio.sfx("shatter");
      vibrate([120, 60, 240]);
    }, 900);
    setTimeout(next, 2900);
  };

  const onTap = (e: React.PointerEvent) => {
    if (done.current) return;
    audio.unlock();
    hit(e.clientX, e.clientY);
    const n = count.current;
    if (obedient) {
      setMsg("Thank you.");
      const { w, h } = size.current;
      setTimeout(() => hit(w * 0.25, h * 0.7), 350);
      setTimeout(() => hit(w * 0.78, h * 0.3), 650);
      finish();
      return;
    }
    track("tap", n === 1 ? "Tapped the screen after being told not to" : undefined);
    setMsg(TOLD[Math.min(n - 1, TOLD.length - 1)]);
    if (n >= 3) finish();
  };

  const { w, h } = size.current;
  return (
    <div className={`stage crack ${shatter ? "shattered" : ""}`} onPointerDown={onTap}>
      <div className="crack-text">
        {msg === stage.warning && <span className="crack-small">Whatever you do,</span>}
        <span className="crack-big" key={msg}>
          {msg}
        </span>
      </div>
      <svg className="crack-layer" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden>
        {cracks.map((c, k) => (
          <g
            key={c.id}
            className="crack-group"
            style={{
              ["--dx" as string]: `${(k % 2 ? 1 : -1) * (40 + k * 30)}px`,
              ["--rot" as string]: `${(k % 2 ? 1 : -1) * (8 + k * 6)}deg`,
            }}
          >
            {c.paths.map((d, i) => (
              <path key={i} d={d} className="crack-line" />
            ))}
            <circle cx={c.x} cy={c.y} r={10} className="crack-dot" />
          </g>
        ))}
      </svg>
    </div>
  );
}
