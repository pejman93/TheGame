import { Eyes } from "@/components/brand/Eyes";

/** What the anchor's head turns into when there's no face to borrow. */
export const CRAZY = ["cat", "void", "cake", "clown", "alien", "static"] as const;
export type CrazyKind = (typeof CRAZY)[number];

const EMOJI: Partial<Record<CrazyKind, string>> = { cake: "🎂", clown: "🤡", alien: "👽" };

export function CrazyHead({ kind, talking }: { kind: CrazyKind; talking: boolean }) {
  return (
    <div className={`cz cz-${kind} ${talking ? "talking" : ""}`} aria-hidden>
      {kind === "cat" && <CatHead />}
      {kind === "void" && (
        <div className="cz-void">
          <Eyes size={120} follow={false} />
        </div>
      )}
      {kind === "static" && (
        <div className="cz-static">
          <span>NO SIGNAL</span>
        </div>
      )}
      {EMOJI[kind] && (
        <svg viewBox="0 0 100 100" className="cz-emoji">
          <text x="50" y="56" fontSize="84" textAnchor="middle" dominantBaseline="middle">
            {EMOJI[kind]}
          </text>
        </svg>
      )}
    </div>
  );
}

/** The brand's tuxedo cat, reading the news. */
function CatHead() {
  return (
    <svg viewBox="0 0 100 112" className="cz-cat">
      <path d="M12 44 L20 4 L44 30 Z" fill="#141414" />
      <path d="M88 44 L80 4 L56 30 Z" fill="#141414" />
      <path d="M19 36 L22 14 L35 29 Z" fill="#e88aa2" />
      <path d="M81 36 L78 14 L65 29 Z" fill="#e88aa2" />
      <ellipse cx="50" cy="60" rx="43" ry="44" fill="#141414" />
      <path d="M50 58 C36 58 27 74 29 86 C31 98 41 104 50 104 C59 104 69 98 71 86 C73 74 64 58 50 58 Z" fill="#f4f1ea" />
      <g className="cz-cat-eyes">
        <ellipse cx="32" cy="50" rx="10" ry="11" fill="#ffd21f" />
        <ellipse cx="68" cy="50" rx="10" ry="11" fill="#ffd21f" />
        <ellipse cx="32" cy="50" rx="2.6" ry="9" fill="#111" />
        <ellipse cx="68" cy="50" rx="2.6" ry="9" fill="#111" />
      </g>
      <path d="M45 72 L55 72 L50 78 Z" fill="#e8799a" />
      <ellipse className="cz-mouth" cx="50" cy="86" rx="7" ry="5" fill="#4a0b17" />
      <g stroke="#bbb" strokeWidth="1.2" strokeLinecap="round">
        <path d="M30 78 L8 74" />
        <path d="M30 82 L8 84" />
        <path d="M70 78 L92 74" />
        <path d="M70 82 L92 84" />
      </g>
    </svg>
  );
}
