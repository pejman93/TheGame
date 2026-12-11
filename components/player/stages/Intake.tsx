"use client";
import { useEffect, useRef, useState } from "react";
import { seeded, sleep, type StageProps } from "../shared";

const SECONDS = 7;

type Phase = "intro" | "question" | "analyzing" | "profile";

/** A rapid "psychological evaluation" with a timer on every question, then a profile with a stamp. */
export function Intake({ stage, cfg, audio, next, session, track }: StageProps<"intake">) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(SECONDS);
  const [note, setNote] = useState("");
  const [stamped, setStamped] = useState(false);
  const answered = useRef(false);
  const cancelled = useRef(false);

  useEffect(
    () => () => {
      cancelled.current = true;
    },
    [],
  );

  const choose = async (option: string | null) => {
    if (answered.current) return;
    answered.current = true;
    if (option === null) {
      session.answers.push("(no answer)");
      track("fail", "Froze on a question in the evaluation");
      setNote("Hesitation noted.");
      audio.sfx("error");
    } else {
      session.answers.push(option);
      audio.sfx("click");
    }
    await sleep(option === null ? 1100 : 280);
    if (cancelled.current) return;
    setNote("");
    if (i + 1 < stage.questions.length) {
      setI(i + 1);
      return;
    }
    setPhase("analyzing");
    audio.sfx("glitch");
    await sleep(2400);
    if (cancelled.current) return;
    setPhase("profile");
    await sleep(1600);
    if (cancelled.current) return;
    setStamped(true);
    audio.sfx("stamp");
  };

  // One timer per question.
  useEffect(() => {
    if (phase !== "question") return;
    answered.current = false;
    const started = Date.now();
    setLeft(SECONDS);
    const t = setInterval(() => {
      const l = SECONDS - (Date.now() - started) / 1000;
      setLeft(Math.max(0, l));
      if (l <= 3 && l > 2.9) audio.sfx("heartbeat");
      if (l <= 0) {
        clearInterval(t);
        choose(null);
      }
    }, 100);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, i]);

  const pct = (k: number, min: number, max: number) => Math.round(min + seeded(cfg.id, k) * (max - min));
  const ran = session.answers.includes("Run");
  const profile: [string, number][] = [
    ["Curiosity", 100],
    ["Drama", pct(1, 64, 97)],
    ["Trust issues", ran ? pct(2, 81, 99) : pct(2, 12, 44)],
    ["Chance of crying at the end", pct(3, 55, 92)],
  ];

  if (phase === "intro") {
    return (
      <div className="stage intake">
        <div className="dossier">
          <div className="dossier-head">CURIOSITY INC. · {stage.title.toUpperCase()}</div>
          <h2>Six questions.</h2>
          <p className="muted">Answer fast. Don&apos;t think. Hesitation is recorded.</p>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => {
              audio.unlock();
              audio.sfx("whoosh");
              setPhase("question");
            }}
          >
            Begin evaluation
          </button>
        </div>
      </div>
    );
  }

  if (phase === "question") {
    const q = stage.questions[i];
    return (
      <div className="stage intake">
        <div className="dossier" key={i}>
          <div className="dossier-head">
            QUESTION {i + 1} / {stage.questions.length}
          </div>
          <div className="timer" aria-hidden>
            <div style={{ width: `${(left / SECONDS) * 100}%` }} className={left < 3 ? "low" : ""} />
          </div>
          <h2 className="intake-q">{q.q}</h2>
          <div className="intake-options">
            {q.options.map((o) => (
              <button key={o} className="btn btn-choice" onClick={() => choose(o)}>
                {o}
              </button>
            ))}
          </div>
          {note && <p className="warn">{note}</p>}
        </div>
      </div>
    );
  }

  if (phase === "analyzing") {
    return (
      <div className="stage intake">
        <div className="dossier analyzing">
          <div className="dossier-head">PROCESSING</div>
          <h2>Analyzing subject…</h2>
          <div className="scan" aria-hidden />
        </div>
      </div>
    );
  }

  return (
    <div className="stage intake">
      <div className="dossier profile">
        <div className="dossier-head">SUBJECT PROFILE · {cfg.recipientName.toUpperCase()}</div>
        {profile.map(([label, value], k) => (
          <div key={label} className="trait" style={{ animationDelay: `${k * 0.25}s` }}>
            <span>{label}</span>
            <div className="trait-bar">
              <div style={{ width: `${value}%`, animationDelay: `${k * 0.25}s` }} />
            </div>
            <span className="trait-num">{value}%</span>
          </div>
        ))}
        <p className="muted small">Survival odds: questionable.</p>
        {stamped && <div className="stamp">{stage.verdict}</div>}
        {stamped && (
          <button className="btn btn-primary" onClick={next}>
            Continue
          </button>
        )}
      </div>
    </div>
  );
}
