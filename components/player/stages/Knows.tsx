"use client";
import { useEffect, useState } from "react";
import { vibrate } from "@/lib/client/audio-engine";
import type { Session } from "../shared";
import { sleep, type StageProps } from "../shared";

function device(): string | null {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "an iPhone";
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "an iPad";
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? "an Android phone" : "an Android tablet";
  if (/Macintosh/.test(ua)) return "a Mac";
  if (/Windows/.test(ua)) return "a Windows computer";
  if (/Linux/.test(ua)) return "a Linux machine";
  return null;
}

type BatteryManager = { level: number; charging: boolean };

/** Everything here is read on the device itself. Nothing is sent anywhere. */
async function gather(session: Session, callback?: string): Promise<string[]> {
  const out: string[] = [];
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const h = now.getHours();
  out.push(
    `It's ${time} where you are. ${
      h >= 23 || h < 5
        ? "You should be asleep."
        : h < 9
          ? "Up early. Good."
          : h < 18
            ? "Shouldn't you be doing something else?"
            : "Long day?"
    }`,
  );
  const d = device();
  if (d) out.push(`You're on ${d}. ${d === "an iPhone" ? "Nice phone. For now." : "Interesting choice."}`);
  try {
    const getBattery = (navigator as unknown as { getBattery?: () => Promise<BatteryManager> }).getBattery;
    const b = getBattery ? await Promise.race([getBattery.call(navigator), sleep(600).then(() => null)]) : null;
    if (b) {
      const pct = Math.round(b.level * 100);
      out.push(
        b.charging
          ? `You're charging, at ${pct}%. Smart. You'll need it.`
          : `Battery: ${pct}%. ${pct < 30 ? "That won't be enough." : "Don't let it die."}`,
      );
    }
  } catch {
    /* not available */
  }
  const secs = Math.round((Date.now() - session.startedAt) / 1000);
  out.push(`You've been in The Game for ${Math.floor(secs / 60)} min ${secs % 60} s.`);
  out.push(
    session.escapes > 0
      ? `You tried to escape ${session.escapes === 1 ? "once" : `${session.escapes} times`}.`
      : "You haven't tried to escape. Yet.",
  );
  if ((session.hesitationMs ?? 0) >= 800) {
    out.push(`You hesitated ${((session.hesitationMs ?? 0) / 1000).toFixed(1)} seconds before signing.`);
  }
  const answer = session.answers[session.answers.length - 1];
  if (callback && answer && answer !== "(no answer)") out.push(callback.replace("{answer}", answer));
  return out;
}

export function Knows({ stage, audio, next, session }: StageProps<"knows">) {
  const [lines, setLines] = useState<string[]>([]);
  const [typing, setTyping] = useState("");
  const [punch, setPunch] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const facts = await gather(session, stage.callback);
      audio.startDrone();
      await sleep(700);
      for (const f of facts) {
        for (let k = 1; k <= f.length; k++) {
          if (cancelled) return;
          setTyping(f.slice(0, k));
          if (k % 3 === 0) audio.sfx("type");
          await sleep(24);
        }
        setLines((l) => [...l, f]);
        setTyping("");
        await sleep(700);
      }
      if (cancelled) return;
      await sleep(500);
      audio.sfx("heartbeat");
      vibrate([60, 120, 60]);
      setPunch(1);
      await sleep(2600);
      if (cancelled) return;
      setPunch(2);
      await sleep(1400);
      if (!cancelled) setDone(true);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="stage knows">
      <div className="terminal">
        <div className="terminal-head">{stage.title.toUpperCase()}</div>
        {lines.map((l, k) => (
          <p key={k} className="t-line">
            <span className="t-prompt">›</span> {l}
          </p>
        ))}
        {typing && (
          <p className="t-line">
            <span className="t-prompt">›</span> {typing}
            <span className="caret">▌</span>
          </p>
        )}
        {punch >= 1 && <p className="t-line t-big">We know where you are.</p>}
        {punch >= 2 && <p className="t-line t-relief">(In The Game. You&apos;re in The Game.)</p>}
      </div>
      {done && (
        <>
          <p className="fine-print">Relax: all of this was read from your own screen. Nothing left your device.</p>
          <button className="btn btn-primary" onClick={next}>
            …okay
          </button>
        </>
      )}
    </div>
  );
}
