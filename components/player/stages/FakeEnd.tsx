"use client";
import { useEffect, useState } from "react";
import { vibrate } from "@/lib/client/audio-engine";
import { Confetti } from "../Confetti";
import { sleep, type StageProps } from "../shared";

type Phase = "party" | "crash" | "error";

/** Looks exactly like the happy ending. Then the record scratches. */
export function FakeEnd({ stage, audio, next }: StageProps<"fake-end">) {
  const [phase, setPhase] = useState<Phase>("party");
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      audio.stopAll();
      audio.sfx("sparkle");
      void audio.birthdaySong();
      await sleep(3300);
      if (cancelled) return;
      audio.stopAll();
      audio.sfx("scratch");
      vibrate([200, 80, 200]);
      setPhase("crash");
      await sleep(1100);
      if (cancelled) return;
      audio.sfx("error");
      setPhase("error");
      for (let i = 1; i <= stage.lines.length; i++) {
        await sleep(1200);
        if (cancelled) return;
        setShown(i);
        audio.sfx("type");
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`stage fake-end fake-phase-${phase}`}>
      {phase === "party" && <Confetti burst={1} />}
      {phase !== "error" ? (
        <div className="fake-party">
          <div className="age-badge">Happy birthday</div>
          <h1 className="finale-title">{stage.headline}</h1>
          <p className="finale-sub">You made it.</p>
        </div>
      ) : (
        <div className="fake-error">
          <div className="fake-code">{stage.error}</div>
          {stage.lines.slice(0, shown).map((l, i) => (
            <p key={i} className={i === 0 ? "fake-big" : ""}>
              {l}
            </p>
          ))}
          {shown >= stage.lines.length && (
            <button className="btn btn-primary" onClick={next}>
              {stage.button}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
