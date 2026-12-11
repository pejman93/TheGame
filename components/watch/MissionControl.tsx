"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Eyes } from "@/components/brand/Eyes";
import { Logo } from "@/components/brand/Logo";
import type { PlayProgress, TrackingMode } from "@/lib/types";

const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const fmtDur = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** Live view for the sender. Polls quietly; stops once the surprise is reached. */
export function MissionControl({
  id,
  watchKey,
  recipient,
  gameTitle,
  gameEmoji,
  unlockAt,
  mode,
  initial,
}: {
  id: string;
  watchKey: string;
  recipient: string;
  gameTitle: string;
  gameEmoji: string;
  unlockAt?: string;
  mode: TrackingMode;
  initial: PlayProgress | null;
}) {
  const [p, setP] = useState<PlayProgress | null>(initial);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLink(`${window.location.origin}/play/${id}`);
  }, [id]);

  useEffect(() => {
    if (mode === "off" || p?.finished) return;
    const every = mode === "full" ? 4000 : 20000;
    const stopAt = Date.now() + 3 * 60 * 60 * 1000;
    let alive = true;
    const t = setInterval(async () => {
      if (!alive || document.hidden) return;
      if (Date.now() > stopAt) return clearInterval(t);
      try {
        const res = await fetch(`/api/progress?id=${id}&k=${encodeURIComponent(watchKey)}`, { cache: "no-store" });
        const data = await res.json();
        if (alive && data.progress) setP(data.progress);
      } catch {
        /* try again next tick */
      }
    }, every);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [id, watchKey, mode, p?.finished]);

  const started = Boolean(p && p.stage > 0);
  const pct = p ? Math.round(((p.stage + 1) / Math.max(1, p.total)) * 100) : 0;
  const status = !p
    ? `Waiting for ${recipient} to open it…`
    : p.finished
      ? `${recipient} reached the surprise. 🎉`
      : !started
        ? `${recipient} opened the link.`
        : `${recipient} is in. ${p.label}.`;

  return (
    <div className="watch">
      <header className="site-head">
        <Logo />
        <span className="watch-badge">
          <span className={`dot ${p && !p.finished ? "live" : ""}`} /> Mission Control
        </span>
      </header>

      <main className="watch-main">
        <Eyes size={140} className="watch-eyes" />
        <p className="eyebrow">
          {gameEmoji} {gameTitle} · for {recipient}
        </p>
        <h1 className="display small watch-status">{status}</h1>
        {!p && unlockAt && Date.parse(unlockAt) > Date.now() && (
          <p className="muted">It stays sealed until {new Date(unlockAt).toLocaleString()}.</p>
        )}

        {p && (
          <div className="watch-progress" aria-label={`${pct}% through the game`}>
            <div style={{ width: `${p.finished ? 100 : pct}%` }} />
          </div>
        )}

        {p?.finished && (
          <div className="watch-stats">
            <div>
              <strong>{fmtDur(p.stats.ms)}</strong>
              <span>in the game</span>
            </div>
            <div>
              <strong>{p.stats.escapes}</strong>
              <span>escape attempts</span>
            </div>
            <div>
              <strong>{p.stats.paranoia}%</strong>
              <span>paranoia</span>
            </div>
          </div>
        )}

        {p && p.events.length > 0 && (
          <ol className="timeline">
            {[...p.events].reverse().map((e, i) => (
              <li key={`${e.t}-${i}`}>
                <time>{fmtTime(e.t)}</time>
                <span>{e.label}</span>
              </li>
            ))}
          </ol>
        )}

        {mode === "milestones" && !p?.finished && (
          <p className="fine-print">
            You&apos;ll see when they open it and when they reach the surprise. This page updates on its own.
          </p>
        )}
        {mode === "off" && <p className="fine-print">Live tracking isn&apos;t switched on for this site yet.</p>}

        {!p && link && (
          <div className="link-card">
            <input readOnly value={link} aria-label="Their link" onFocus={(e) => e.target.select()} />
            <button
              className="btn btn-primary"
              onClick={async () => {
                await navigator.clipboard?.writeText(link).catch(() => {});
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? "Copied ✓" : "Copy their link"}
            </button>
          </div>
        )}

        <p className="fine-print">Only you have this page. Bookmark it, don&apos;t share it.</p>
        <Link href="/create" className="text-btn">
          Set another trap →
        </Link>
      </main>
    </div>
  );
}
