"use client";
import { useEffect } from "react";
import { Player } from "@/components/player/Player";
import type { SurpriseConfig } from "@/lib/types";

/**
 * Plays the real game, full screen, on top of the page: what the birthday
 * person will see. Nothing is uploaded or reported; photos and voice notes
 * come straight from this device.
 */
export function PreviewOverlay({
  cfg,
  title,
  onClose,
}: {
  cfg: SurpriseConfig;
  title: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="pv" role="dialog" aria-modal="true" aria-label={title}>
      <div className="pv-bar">
        <span className="pv-chip">Preview</span>
        <span className="pv-title">{title}</span>
        <button type="button" className="pv-x" onClick={onClose}>
          ✕ Close
        </button>
      </div>
      {/* The transform makes this box the "screen" for the game's full-screen scenes. */}
      <div className="pv-body">
        <Player cfg={cfg} preview tracking="off" />
      </div>
    </div>
  );
}
