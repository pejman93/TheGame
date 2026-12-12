"use client";
import { useEffect, useState } from "react";
import { STUDIO, headBoxStyle } from "@/lib/news-art";
import type { SurpriseHead } from "@/lib/types";
import { TalkingHead } from "./TalkingHead";

/**
 * A close-up of the news anchor, used to preview the face swap in the
 * creator and on the demo page. With `alternate`, it flips between the
 * anchor and the face every couple of seconds, like in the real thing.
 */
export function NewsMini({
  face,
  alternate = false,
  className = "",
}: {
  face?: SurpriseHead | null;
  alternate?: boolean;
  className?: string;
}) {
  const [showFace, setShowFace] = useState(true);
  const [flash, setFlash] = useState(0);

  useEffect(() => {
    if (!alternate || !face) {
      setShowFace(true);
      return;
    }
    const t = setInterval(() => {
      setShowFace((v) => !v);
      setFlash((f) => f + 1);
    }, 1900);
    return () => clearInterval(t);
  }, [alternate, face]);

  const useFace = face && showFace;
  return (
    <div className={`news-mini ${className}`} aria-hidden>
      <div className="tv-screen studio">
        <div className="studio-cam">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="studio-bg" src={STUDIO.src} alt="" draggable={false} />
          <div className="anchor-slot" style={headBoxStyle()}>
            {useFace ? (
              <TalkingHead src={face.url} mouth={face.mouth} talking className="th-face" />
            ) : (
              <TalkingHead src={STUDIO.head} mouth={STUDIO.mouth} talking className="th-anchor" />
            )}
          </div>
        </div>
        <span className="news-mini-tag">● LIVE</span>
        {flash > 0 && <div key={flash} className="tv-flash" />}
      </div>
    </div>
  );
}
