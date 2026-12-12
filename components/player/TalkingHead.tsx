/**
 * A cut-out head that "talks": the chin is a second copy of the picture,
 * clipped below the mouth line, that drops and closes like a puppet jaw.
 */
export function TalkingHead({
  src,
  mouth,
  talking,
  className = "",
}: {
  src: string;
  /** Mouth line, 0 (top) to 1 (bottom). */
  mouth: number;
  talking: boolean;
  className?: string;
}) {
  return (
    <div
      className={`th ${talking ? "talking" : ""} ${className}`}
      style={{ ["--mouth" as string]: String(mouth) }}
      aria-hidden
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="th-base" src={src} alt="" draggable={false} />
      <i className="th-gap" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="th-jaw" src={src} alt="" draggable={false} />
    </div>
  );
}
