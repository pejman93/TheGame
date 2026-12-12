"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { vibrate } from "@/lib/client/audio-engine";
import { STUDIO, headBoxStyle } from "@/lib/news-art";
import { CRAZY, CrazyHead, type CrazyKind } from "../CrazyHead";
import { TalkingHead } from "../TalkingHead";
import { sleep, type StageProps } from "../shared";

type Phase = "incoming" | "live" | "poll" | "result" | "lost";
type Head = { kind: "anchor" } | { kind: "face"; fx?: "spin" | "big" } | { kind: "crazy"; crazy: CrazyKind };

const ANCHOR: Head = { kind: "anchor" };
const rand = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * A fake TV news broadcast about the birthday person. The anchor reads it
 * out, and every few seconds his head turns into theirs (or into something
 * crazy when there's no face to borrow).
 */
export function News({ stage, cfg, audio, next }: StageProps<"news">) {
  const [phase, setPhase] = useState<Phase>("incoming");
  const [line, setLine] = useState("");
  const [creepy, setCreepy] = useState(false);
  const [vote, setVote] = useState<number | null>(null);
  const [clock, setClock] = useState("");
  const [head, setHead] = useState<Head>(ANCHOR);
  const [talking, setTalking] = useState(false);
  const [flash, setFlash] = useState(0);
  const cancelled = useRef(false);
  const holding = useRef(false);
  const lastCrazy = useRef<CrazyKind | null>(null);

  // Never show the admirer's face: that would spoil the reveal.
  const face = stage.picture === "suspect" ? undefined : cfg.head;
  const photo = cfg.photos[0]?.url;

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    tick();
    const t = setInterval(tick, 10_000);
    // Warm the pictures up while the "incoming" screen is showing.
    for (const src of [STUDIO.src, STUDIO.head, face?.url]) {
      if (!src) continue;
      const img = new Image();
      img.src = src;
    }
    return () => {
      clearInterval(t);
      cancelled.current = true;
      audio.stopSpeech();
    };
  }, [audio, face?.url]);

  const pick = useCallback(
    (preferFace = false): Head => {
      if (face) {
        const r = preferFace ? 0 : Math.random();
        if (r < 0.6) return { kind: "face" };
        if (r < 0.74) return { kind: "face", fx: "spin" };
        if (r < 0.88) return { kind: "face", fx: "big" };
      }
      const options = CRAZY.filter((k) => k !== lastCrazy.current);
      const crazy = options[Math.floor(Math.random() * options.length)];
      lastCrazy.current = crazy;
      return { kind: "crazy", crazy };
    },
    [face],
  );

  const swap = useCallback(
    (h: Head) => {
      setFlash((f) => f + 1);
      setHead(h);
      if (h.kind !== "anchor") {
        audio.sfx("static", 0.16);
        vibrate(25);
      }
    },
    [audio],
  );

  // Sudden swaps while the anchor talks.
  useEffect(() => {
    if (phase !== "live") return;
    let stop = false;
    (async () => {
      await sleep(rand(2400, 3600));
      while (!stop && !cancelled.current) {
        if (!holding.current) {
          swap(pick());
          await sleep(rand(650, 1500));
          if (stop || cancelled.current) break;
          if (!holding.current) swap(ANCHOR);
        }
        await sleep(rand(1700, 3800));
      }
    })();
    return () => {
      stop = true;
    };
  }, [phase, pick, swap]);

  const signalLost = async () => {
    setPhase("lost");
    audio.stopSpeech();
    audio.sfx("glitch");
    audio.sfx("static", 1.4);
    vibrate([80, 40, 80]);
    await sleep(1700);
    if (!cancelled.current) next();
  };

  const start = async () => {
    audio.unlock(); // inside the tap, so phones allow sound and speech
    setPhase("live");
    audio.sfx("news");
    vibrate(60);
    await sleep(2300);
    const lines = stage.lines;
    // One line in the middle is read entirely by the birthday face.
    const held = lines.length >= 4 ? 2 : -1;
    for (let i = 0; i < lines.length; i++) {
      if (cancelled.current) return;
      const text = lines[i];
      const spooky = stage.variant === "haunt" && i === lines.length - 1;
      if (i === held || spooky) {
        holding.current = true;
        swap(pick(true));
      }
      setLine(text);
      if (spooky) {
        setCreepy(true);
        audio.sfx("glitch");
      }
      setTalking(true);
      const speech = audio
        .speak(text, spooky ? { rate: 0.55, pitch: 0.1 } : { rate: 0.98, pitch: 0.9 })
        .then(() => setTalking(false));
      await Promise.all([speech, sleep(900 + text.length * 40)]); // captions stay readable without speech
      if (i === held && !spooky) {
        holding.current = false;
        swap(ANCHOR);
      }
      await sleep(250);
    }
    if (cancelled.current) return;
    setTalking(false);
    // In the haunted version the face stays: "I can see you watching."
    if (stage.variant !== "haunt") {
      holding.current = false;
      setHead(ANCHOR);
    }
    if (stage.poll) setPhase("poll");
    else await signalLost();
  };

  const answer = async (i: number) => {
    setVote(i);
    setPhase("result");
    audio.sfx("ding");
    await sleep(2600);
    if (!cancelled.current) await signalLost();
  };

  const ticker = stage.ticker.join("   ●   ");

  if (phase === "incoming") {
    return (
      <div className={`stage news news-${stage.variant} news-incoming`}>
        <div className="news-noise" aria-hidden />
        <div className="news-alert">⚠ INCOMING BROADCAST</div>
        <p className="news-alert-sub">An urgent message is interrupting this program.</p>
        <button className="btn btn-news btn-lg" onClick={start}>
          ▶ Watch now
        </button>
      </div>
    );
  }

  return (
    <div className={`stage news news-${stage.variant} ${creepy ? "news-creepy" : ""}`}>
      <div className="tv">
        <div className="tv-top">
          <span className="tv-logo">{stage.channel}</span>
          <span className="tv-live">● LIVE</span>
          <span className="tv-clock">{clock}</span>
        </div>
        <div className="tv-screen studio">
          <div className={`ots ${stage.picture === "suspect" ? "ots-suspect" : ""}`}>
            <div className="ots-pic">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="" />
              ) : (
                <span className="ots-ph" aria-hidden>
                  {stage.picture === "suspect" ? "👤" : "🎂"}
                </span>
              )}
            </div>
            <span className="ots-label">{stage.label}</span>
          </div>
          {/* The studio and the head move together (slow camera push-in). */}
          <div className="studio-cam">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="studio-bg" src={STUDIO.src} alt="" draggable={false} />
            <div className="anchor-slot" style={headBoxStyle()}>
              {head.kind === "anchor" && (
                <TalkingHead src={STUDIO.head} mouth={STUDIO.mouth} talking={talking} className="th-anchor" />
              )}
              {head.kind === "face" && face && (
                <TalkingHead
                  src={face.url}
                  mouth={face.mouth}
                  talking={talking}
                  className={`th-face ${head.fx ? `th-${head.fx}` : ""}`}
                />
              )}
              {head.kind === "crazy" && <CrazyHead kind={head.crazy} talking={talking} />}
            </div>
          </div>
          <div className="tv-scan" aria-hidden />
          {flash > 0 && <div key={flash} className="tv-flash" aria-hidden />}
        </div>
        <div className="lower-third">
          <div className="lt-tag">BREAKING NEWS</div>
          <div className="lt-headline">{stage.headline}</div>
          <div className="lt-sub">{stage.subhead}</div>
        </div>
        <div className="ticker" aria-hidden>
          <div className="ticker-track">
            <span>{ticker}   ●   </span>
            <span>{ticker}   ●   </span>
          </div>
        </div>
        {phase === "lost" && (
          <div className="tv-lost">
            <span>SIGNAL LOST</span>
          </div>
        )}
      </div>

      {(phase === "live" || phase === "lost") && (
        <div className="captions" aria-live="polite">
          {line && (
            <>
              <span className="cap-who">ANCHOR</span> {line}
            </>
          )}
        </div>
      )}

      {stage.poll && (phase === "poll" || phase === "result") && (
        <div className="poll">
          <div className="poll-q">📊 {stage.poll.question}</div>
          {phase === "poll" ? (
            <div className="poll-options">
              {stage.poll.options.map((o, i) => (
                <button key={o} className="btn btn-news" onClick={() => answer(i)}>
                  {o}
                </button>
              ))}
            </div>
          ) : (
            <div className="poll-result">
              {stage.poll.options.map((o, i) => (
                <div key={o} className="poll-row">
                  <span>
                    {o} {vote === i ? "✓" : ""}
                  </span>
                  <div className="poll-bar">
                    <div style={{ width: i === 0 ? "51%" : "49%" }} />
                  </div>
                </div>
              ))}
              <p className="poll-note">{stage.poll.result}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
