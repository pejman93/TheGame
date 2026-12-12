"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Player } from "@/components/player/Player";
import { NewsMini } from "@/components/player/NewsMini";
import { cutHead, findHead, loadImage } from "@/lib/client/face";
import { resizeImage } from "@/lib/client/image";
import { SAMPLE, sampleConfig } from "@/lib/demo";
import type { GameId, SurpriseConfig } from "@/lib/types";

type Selfie = { photo: string; head: { url: string; mouth: number } | null };

/**
 * The public demo: play a game as if you were the birthday person, with
 * sample details. Optionally with your own selfie for the news twist (it
 * never leaves the phone).
 */
export function DemoPlayer({
  game,
  title,
  emoji,
  faceSwap,
}: {
  game: GameId;
  title: string;
  emoji: string;
  faceSwap: boolean;
}) {
  const [cfg, setCfg] = useState<SurpriseConfig | null>(null);
  const [name, setName] = useState("");
  const [selfie, setSelfie] = useState<Selfie | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const urls = useRef<string[]>([]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  async function pick(file: File) {
    setBusy(true);
    setNote("");
    try {
      const small = await resizeImage(file);
      const photo = URL.createObjectURL(small);
      urls.current.push(photo);
      const img = await loadImage(photo);
      const geo = await findHead(img);
      if (geo) {
        const url = URL.createObjectURL(await cutHead(img, geo));
        urls.current.push(url);
        setSelfie({ photo, head: { url, mouth: geo.mouth } });
        setNote("Found you ✓");
      } else {
        setSelfie({ photo, head: null });
        setNote("Couldn't find a clear face in that one, so the anchor's head will go crazy instead.");
      }
    } catch {
      setNote("That photo didn't work. Try another one.");
    }
    setBusy(false);
  }

  const start = () => {
    const recipientName = name.trim().slice(0, 40) || SAMPLE.recipientName;
    setCfg(
      sampleConfig(game, {
        recipientName,
        ...(selfie ? { photos: [{ url: selfie.photo }], head: selfie.head ?? undefined } : {}),
      }),
    );
    window.scrollTo(0, 0);
  };

  if (cfg) {
    return (
      <div className="demo-run">
        <Link href={`/pranks/${game}`} className="demo-exit">
          Demo · Exit
        </Link>
        <Player cfg={cfg} preview tracking="off" />
      </div>
    );
  }

  const shown = selfie?.head ?? (selfie ? null : SAMPLE.head);
  return (
    <main className="demo-intro">
      <div className="demo-card">
        <div className="eyebrow">Free demo · 2 minutes</div>
        <h1 className="display small">
          {emoji} {title}
        </h1>
        <p className="lead">
          You&apos;re the birthday person. Play it exactly the way your friend will, with sample details. Sound on 🔊
        </p>

        <label className="field">
          <span>Your name (optional)</span>
          <input
            className="field-input"
            value={name}
            maxLength={40}
            placeholder={SAMPLE.recipientName}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        {faceSwap && (
          <div className="demo-selfie">
            <NewsMini face={shown} alternate className="demo-tv" />
            <div>
              <strong>📺 Be the news anchor</strong>
              <p className="muted small">
                Add a selfie and the anchor&apos;s head turns into yours mid-broadcast. It stays on your phone.
              </p>
              <label className={`btn btn-quiet small ${busy ? "disabled" : ""}`}>
                {busy ? "Finding your face…" : selfie ? "Try another selfie" : "📸 Add a selfie"}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  disabled={busy}
                  onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])}
                />
              </label>
              {note && <p className="small demo-note">{note}</p>}
            </div>
          </div>
        )}

        <button className="btn btn-primary btn-lg wide" onClick={start} disabled={busy}>
          ▶ Start the demo
        </button>
        <p className="fine-print">
          Nothing is saved. Want the real thing?{" "}
          <Link href={`/create?game=${game}`} className="text-btn">
            Make one for a friend
          </Link>
        </p>
      </div>
    </main>
  );
}
