import type { Metadata } from "next";
import Link from "next/link";
import { Eyes } from "@/components/brand/Eyes";
import { Logo } from "@/components/brand/Logo";
import { JsonLd } from "@/components/site/JsonLd";
import { SiteFooter } from "@/components/site/SiteFooter";
import { MyTraps } from "@/components/watch/MyTraps";
import { FAQ } from "@/lib/faq";
import { PLAYABLE } from "@/lib/games";
import { count } from "@/lib/kv";
import { PUBLISHER, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 600;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const flagship = PLAYABLE.find((g) => g.flagship);
  const others = PLAYABLE.filter((g) => !g.flagship);
  const played = await count("played");

  return (
    <div className="site">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              name: SITE_NAME,
              url: `${SITE_URL}/`,
              applicationCategory: "GameApplication",
              operatingSystem: "Any (web browser)",
              description:
                "Personalized birthday prank games you send as a link. They start as a gift, turn strange, and end in a happy birthday surprise.",
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
              publisher: { "@type": "Organization", name: PUBLISHER.name, url: PUBLISHER.url },
            },
            {
              "@type": "FAQPage",
              mainEntity: FAQ.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ],
        }}
      />
      <header className="site-head">
        <Logo />
        <Link href="/create" className="btn btn-quiet small">
          Create a surprise
        </Link>
      </header>

      <main>
        <section className="hero">
          <Eyes size={240} className="hero-eyes" />
          <h1 className="display">
            A birthday gift
            <br />
            <em>with a twist.</em>
          </h1>
          <p className="lead">
            Send a link that looks like a gift. It pulls them into a strange little game made from your photos, your
            inside jokes and your voice, and ends in the happiest surprise.
          </p>
          <div className="hero-ctas">
            <Link href="/create" className="btn btn-primary btn-lg">
              Create a surprise
            </Link>
            <Link href="/demo/the-game" className="btn btn-quiet btn-lg">
              ▶ Play the demo
            </Link>
          </div>
          <p className="fine-print">
            Free · No app · Takes 3 minutes · Always ends happy
            {played && played >= 25 ? ` · ${played.toLocaleString("en-US")} people pulled in so far` : ""}
          </p>
        </section>

        {flagship?.seo && (
          <section className="section">
            <Link href={`/create?game=${flagship.id}`} className="feature">
              <div className="feature-top">
                <span className="tag">Flagship</span>
                <span className="feature-hud" aria-hidden>
                  REALITY <i /> <i /> <i /> <i /> <i className="off" /> <i className="off" /> 41%
                </span>
              </div>
              <h2 className="feature-title">
                {flagship.emoji} {flagship.title}
              </h2>
              <p className="feature-pitch">
                A mysterious company enters them into a game. It knows things. It calls them. It cracks their screen.
                It fakes the ending. Then it asks one question: <em>do you trust me?</em>
              </p>
              <ul className="feature-beats">
                <li>Timed psych test</li>
                <li>Rules signed with a finger</li>
                <li>A call from Unknown</li>
                <li>Breaking news, starring their face</li>
                <li>&ldquo;Don&apos;t tap the screen&rdquo;</li>
                <li>A fake ending</li>
                <li>The jump</li>
              </ul>
              <span className="btn btn-primary">Set the trap →</span>
            </Link>
            <p className="center small">
              <Link href={`/demo/${flagship.id}`} className="text-btn">
                ▶ Play it yourself first
              </Link>
              <span aria-hidden> · </span>
              <Link href={`/pranks/${flagship.id}`} className="text-btn">
                How The Game plays →
              </Link>
            </p>
          </section>
        )}

        <MyTraps />

        <section className="section" id="games">
          <div className="section-head">
            <span className="eyebrow">Or choose another prank</span>
            <h2 className="title">Three more ways to play</h2>
          </div>
          <div className="game-list">
            {others.map((g, i) => (
              <Link key={g.id} href={`/create?game=${g.id}`} className="game-tile">
                <span className="game-num">0{i + 2}</span>
                <span className="game-emoji" aria-hidden>
                  {g.emoji}
                </span>
                <h3>{g.title}</h3>
                <p>{g.pitch}</p>
                <p className="game-ends">Ends with: {g.reveal}</p>
                <span className="game-go">
                  {g.bestFor} <span aria-hidden>→</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <span className="eyebrow">How it works</span>
            <h2 className="title">Simple for you. Unforgettable for them.</h2>
          </div>
          <ol className="how">
            <li>
              <span>1</span>
              <h3>Make it personal</h3>
              <p>A name, a photo, your voice and a few inside jokes. One question at a time.</p>
            </li>
            <li>
              <span>2</span>
              <h3>Send the link</h3>
              <p>It looks like an ordinary gift. Say nothing.</p>
            </li>
            <li>
              <span>3</span>
              <h3>Watch it live</h3>
              <p>Your private Mission Control shows the moment they open it and every time they try to escape.</p>
            </li>
            <li>
              <span>4</span>
              <h3>They pass it on</h3>
              <p>At the end they get a case file with their score, and a button to trap someone else.</p>
            </li>
          </ol>
        </section>

        <section className="section faq" id="faq">
          <div className="section-head">
            <span className="eyebrow">Questions</span>
            <h2 className="title">Before you set the trap</h2>
          </div>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
