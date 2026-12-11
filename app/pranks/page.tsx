import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { SiteFooter } from "@/components/site/SiteFooter";
import { PLAYABLE } from "@/lib/games";

export const metadata: Metadata = {
  title: "Birthday prank ideas you can send as a link",
  description:
    "Four harmless, personal birthday pranks that turn into a game and end in a happy surprise: a thriller, a ghost story, endless paperwork and a secret admirer.",
  alternates: { canonical: "/pranks" },
};

export default function PranksPage() {
  return (
    <div className="site">
      <header className="site-head">
        <Logo />
        <Link href="/create" className="btn btn-quiet small">
          Create a surprise
        </Link>
      </header>
      <main>
        <section className="hero">
          <h1 className="display">
            Birthday pranks
            <br />
            <em>that end happy.</em>
          </h1>
          <p className="lead">
            Each one starts as a gift and turns into a strange little game made from your photos, your voice and your
            inside jokes. All of them end with confetti, the birthday song and your message.
          </p>
        </section>
        <section className="section">
          <div className="game-list">
            {PLAYABLE.map((g, i) => (
              <Link key={g.id} href={`/pranks/${g.id}`} className={`game-tile ${g.flagship ? "flagship" : ""}`}>
                <span className="game-num">0{i + 1}</span>
                <span className="game-emoji" aria-hidden>
                  {g.emoji}
                </span>
                <h2>{g.title}</h2>
                <p>{g.pitch}</p>
                <p className="game-ends">Ends with: {g.reveal}</p>
                <span className="game-go">
                  How it plays <span aria-hidden>→</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
