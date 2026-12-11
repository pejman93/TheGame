"use client";
import { useEffect, useRef, useState } from "react";
import { Eyes } from "@/components/brand/Eyes";
import { vibrate } from "@/lib/client/audio-engine";
import { sleep, type StageProps } from "../shared";

type Phase = "ringing" | "declined" | "live" | "ended";
const MAX_DECLINES = 2;

/** A fake incoming call. Hang up and they call back. The caller speaks with the device's voice. */
export function Call({ stage, audio, next, track }: StageProps<"call">) {
  const [phase, setPhase] = useState<Phase>("ringing");
  const [declines, setDeclines] = useState(0);
  const [caption, setCaption] = useState("");
  const [secs, setSecs] = useState(0);
  const [cantHangUp, setCantHangUp] = useState(false);
  const cancelled = useRef(false);

  useEffect(() => {
    audio.stopDrone();
    return () => {
      cancelled.current = true;
      audio.stopSpeech();
    };
  }, [audio]);

  useEffect(() => {
    if (phase !== "ringing") return;
    const ring = () => {
      audio.sfx("ring");
      vibrate([500, 250, 500]);
    };
    ring();
    const t = setInterval(ring, 2300);
    return () => clearInterval(t);
  }, [phase, audio]);

  useEffect(() => {
    if (phase !== "live") return;
    const t = setInterval(() => setSecs((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  const decline = async () => {
    audio.unlock();
    track("escape", "Hung up on the call");
    audio.sfx("hangup");
    vibrate(0);
    setPhase("declined");
    await sleep(1700);
    if (cancelled.current) return;
    setDeclines((d) => d + 1);
    setPhase("ringing");
  };

  const accept = async () => {
    audio.unlock();
    vibrate(0);
    setPhase("live");
    await sleep(1000);
    for (const raw of stage.lines) {
      if (cancelled.current) return;
      if (raw === "{voice}") {
        if (!audio.hasClip("main") && !audio.hasClip("creepy")) continue;
        setCaption("(a familiar voice, far away…)");
        await audio.play("creepy", "radio");
        await sleep(400);
        continue;
      }
      const text =
        raw === "{greeting}"
          ? declines > 0
            ? `You hung up on us ${declines === 1 ? "once" : `${declines} times`}. That was rude.`
            : "Good. You picked up."
          : raw;
      setCaption(text);
      await Promise.all([audio.speak(text, { rate: 0.88, pitch: 0.5 }), sleep(800 + text.length * 42)]);
      await sleep(250);
    }
    if (cancelled.current) return;
    audio.sfx("hangup");
    setPhase("ended");
    await sleep(1600);
    if (!cancelled.current) next();
  };

  const mm = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;

  if (phase === "ringing" || phase === "declined") {
    return (
      <div className={`stage call ${phase === "declined" ? "call-declined" : "call-ringing"}`}>
        <div className="call-top">
          <div className="call-avatar">
            <Eyes size={92} follow={false} />
          </div>
          <div className="call-name">
            {stage.caller}
            {declines > 0 && ` (${declines + 1})`}
          </div>
          <div className="call-sub">
            {phase === "declined"
              ? "Call declined"
              : declines === 0
                ? stage.subtitle
                : declines < MAX_DECLINES
                  ? "is calling you again…"
                  : "This call cannot be declined."}
          </div>
        </div>
        {phase === "ringing" && (
          <div className="call-buttons">
            {declines < MAX_DECLINES && (
              <div className="call-btn-wrap">
                <button className="call-btn decline" onClick={decline} aria-label="Decline">
                  ✕
                </button>
                <span>Decline</span>
              </div>
            )}
            <div className="call-btn-wrap">
              <button className="call-btn accept" onClick={accept} aria-label="Accept">
                ✆
              </button>
              <span>Accept</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="stage call call-live">
      <div className="call-top">
        <div className="call-avatar small">
          <Eyes size={70} follow={false} />
        </div>
        <div className="call-name">{stage.caller}</div>
        <div className="call-sub">{phase === "ended" ? "Call ended" : mm}</div>
      </div>
      <div className="call-caption" aria-live="polite">
        {caption}
      </div>
      {phase === "live" && (
        <div className="call-buttons">
          <div className="call-btn-wrap">
            <button
              className="call-btn decline"
              aria-label="End call"
              onClick={() => {
                if (!cantHangUp) track("escape", "Tried to hang up mid-call");
                setCantHangUp(true);
                audio.sfx("error");
              }}
            >
              ✕
            </button>
            <span>{cantHangUp ? "You can't hang up now." : "End"}</span>
          </div>
        </div>
      )}
    </div>
  );
}
