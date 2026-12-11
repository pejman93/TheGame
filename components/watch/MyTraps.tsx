"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getGame } from "@/lib/games";
import { loadTraps, type Trap } from "@/lib/client/traps";

/** "Your traps": quick links back to Mission Control for surprises made in this browser. */
export function MyTraps() {
  const [traps, setTraps] = useState<Trap[]>([]);
  useEffect(() => setTraps(loadTraps()), []);
  if (!traps.length) return null;
  return (
    <section className="section my-traps">
      <div className="section-head">
        <span className="eyebrow">Your traps</span>
        <h2 className="title">Watch them play</h2>
      </div>
      <ul className="trap-list">
        {traps.slice(0, 5).map((t) => (
          <li key={t.id}>
            <Link href={`/watch/${t.id}?k=${encodeURIComponent(t.k)}`}>
              <span aria-hidden>{getGame(t.game)?.emoji ?? "🎁"}</span>
              <strong>{t.name}</strong>
              <span className="muted">{getGame(t.game)?.title}</span>
              <span className="trap-go">Mission Control →</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
