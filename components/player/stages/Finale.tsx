"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { drawCaseCard } from "@/lib/client/case-card";
import { isPreview } from "@/lib/demo";
import { getGame } from "@/lib/games";
import { Confetti } from "../Confetti";
import { formatDuration, sleep, statsOf, type StageProps } from "../shared";

export function Finale({ stage, cfg, audio, session }: StageProps<"finale">) {
  const [burst, setBurst] = useState(1);
  const [typed, setTyped] = useState(0);
  const [busy, setBusy] = useState(true);
  const [shared, setShared] = useState("");
  const hasVoice = audio.hasClip("main");
  // Frozen at the moment they arrive.
  const stats = useMemo(() => statsOf(session), [session]);
  const game = getGame(cfg.game);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      audio.sfx("sparkle");
      await sleep(700);
      if (cancelled) return;
      if (hasVoice) {
        await audio.play("main", "warm");
        await sleep(400);
      }
      if (cancelled) return;
      setBurst((b) => b + 1);
      await audio.birthdaySong();
      if (!cancelled) setBusy(false);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (typed >= cfg.message.length) return;
    const t = setTimeout(() => setTyped((n) => n + 1), typed === 0 ? 1600 : 28);
    return () => clearTimeout(t);
  }, [typed, cfg.message.length]);

  const replay = async (what: "song" | "voice") => {
    if (busy) return;
    setBusy(true);
    audio.unlock();
    setBurst((b) => b + 1);
    if (what === "song") await audio.birthdaySong();
    else await audio.play("main", "warm");
    setBusy(false);
  };

  const verdict = cfg.age ? `Officially ${cfg.age}` : "One year older";
  const time = formatDuration(stats.ms);
  const gameTitle = game?.title ?? "The Game";

  const shareResult = async () => {
    const url = `${window.location.origin}/?ref=case`;
    const text = `I survived ${gameTitle === "The Game" ? "THE GAME" : gameTitle} 🐈‍⬛\n⏱ ${time} · 🚪 ${stats.escapes} escape attempts · 😰 ${stats.paranoia}% paranoia\nYour turn →`;
    try {
      const blob = await drawCaseCard({
        name: cfg.recipientName,
        gameTitle,
        stats,
        time,
        verdict,
        signature: session.signature,
        host: window.location.host,
      });
      const file = blob ? new File([blob], "case-closed.png", { type: "image/png" }) : null;
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `${text} ${url}` });
        return;
      }
      if (navigator.share) {
        await navigator.share({ text, url });
        return;
      }
      if (file) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(file);
        a.download = "case-closed.png";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }
      await navigator.clipboard?.writeText(`${text} ${url}`);
      setShared("Image saved and text copied ✓");
    } catch {
      /* share sheet closed */
    }
  };

  const extras = cfg.extras;
  let giftHost = "";
  try {
    giftHost = extras?.giftUrl ? new URL(extras.giftUrl).hostname.replace(/^www\./, "") : "";
  } catch {
    giftHost = "";
  }
  const depth = cfg.chain?.depth ?? 1;

  return (
    <div className="stage finale">
      <Confetti burst={burst} />
      <div className="finale-inner">
        <div className="age-badge">{cfg.age ? `Turning ${cfg.age}` : "Happy birthday"}</div>
        <h1 className="finale-title">{stage.headline}</h1>
        <p className="finale-sub">{stage.subline}</p>

        {cfg.photos.length > 0 && (
          <div className="polaroids">
            {cfg.photos.map((p, i) => (
              <figure key={p.url} className="polaroid" style={{ ["--tilt" as string]: `${(i - 1) * 6}deg` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="" />
              </figure>
            ))}
          </div>
        )}

        <div className="letter">
          <p className="pre">
            {cfg.message.slice(0, typed)}
            {typed < cfg.message.length && <span className="caret">|</span>}
          </p>
          <p className="signature">— {cfg.senderName}</p>
        </div>

        <div className="finale-actions">
          <button className="btn btn-light" disabled={busy} onClick={() => replay("song")}>
            🎵 Play the song again
          </button>
          {hasVoice && (
            <button className="btn btn-light" disabled={busy} onClick={() => replay("voice")}>
              🔊 Hear {cfg.senderName} again
            </button>
          )}
        </div>

        {(extras?.party || extras?.giftUrl) && (
          <section className="real-surprise">
            <div className="eyebrow">And this part is real</div>
            {extras?.party && (
              <p className="party">
                <span aria-hidden>📍</span> {extras.party}
              </p>
            )}
            {extras?.giftUrl && (
              <>
                <a className="btn btn-primary btn-lg" href={extras.giftUrl} target="_blank" rel="noopener noreferrer nofollow">
                  🎁 Open your real gift
                </a>
                <p className="fine-print">Opens {giftHost}</p>
              </>
            )}
          </section>
        )}

        <section className="case-file" aria-label="Case file">
          <div className="case-head">
            <span>CASE FILE Nº {cfg.id.slice(0, 4).toUpperCase()}</span>
            <span className="case-stamp">CLOSED</span>
          </div>
          <dl>
            <div>
              <dt>Player</dt>
              <dd>
                {cfg.recipientName}
                {depth > 1 ? ` · #${depth}` : ""}
              </dd>
            </div>
            <div>
              <dt>Time in the game</dt>
              <dd>{time}</dd>
            </div>
            <div>
              <dt>Escape attempts</dt>
              <dd>{stats.escapes}</dd>
            </div>
            {stats.taps > 0 && (
              <div>
                <dt>Forbidden taps</dt>
                <dd>{stats.taps}</dd>
              </div>
            )}
            <div>
              <dt>Paranoia</dt>
              <dd>{stats.paranoia}%</dd>
            </div>
            {stats.skipped && (
              <div>
                <dt>Exit used</dt>
                <dd>The secret 🎈 button</dd>
              </div>
            )}
            <div>
              <dt>Verdict</dt>
              <dd>{verdict}. Released with love.</dd>
            </div>
          </dl>
          {session.signature && (
            <div className="case-sig">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={session.signature} alt={`${cfg.recipientName}'s signature`} />
              <span>Signed under no pressure whatsoever</span>
            </div>
          )}
          <button className="btn btn-quiet wide" onClick={shareResult}>
            Share my result
          </button>
          {shared && <p className="ok small">{shared}</p>}
        </section>

        <section className="pass-on">
          <div className="eyebrow">Your turn</div>
          <h2>Whose birthday is next?</h2>
          <p className="muted">
            {depth > 1
              ? `This game has now reached ${depth} people. Don't be the one who breaks the chain.`
              : "The Game chose you. Now you choose someone."}
          </p>
          {isPreview(cfg) ? (
            <Link href={`/create?game=${cfg.game}`} className="btn btn-primary btn-lg">
              Make one for a friend →
            </Link>
          ) : (
            <Link href={`/create?chain=${cfg.id}`} className="btn btn-primary btn-lg">
              Pass The Game on →
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
