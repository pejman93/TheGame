import type { CSSProperties } from "react";

/**
 * The breaking-news studio. The picture of a (fictional) anchor at his desk
 * was made in Figma; his head was found with the same face finder the
 * creator uses (lib/client/face.ts), so a cut-out can sit exactly on top.
 */
export const STUDIO = {
  src: "/news/studio.webp",
  /** The anchor's own head, cut out, used for lip-sync. */
  head: "/news/anchor-head.webp",
  /** Size of the original picture, in pixels. */
  w: 1536,
  h: 864,
  /** The head oval, in the original picture's pixels. */
  cx: 423.43,
  cy: 238.02,
  headH: 245.7,
  tilt: -3.09,
  /** Mouth line inside the oval (0 top, 1 bottom). */
  mouth: 0.783,
} as const;

/** Where the head sits on the screen, in percent, so it scales with the TV. */
export function headBoxStyle(): CSSProperties {
  const height = STUDIO.headH;
  const width = height * 0.8;
  return {
    left: `${((STUDIO.cx - width / 2) / STUDIO.w) * 100}%`,
    top: `${((STUDIO.cy - height / 2) / STUDIO.h) * 100}%`,
    width: `${(width / STUDIO.w) * 100}%`,
    height: `${(height / STUDIO.h) * 100}%`,
    transform: `rotate(${STUDIO.tilt}deg)`,
  };
}
