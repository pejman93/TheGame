import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { JsonLd } from "@/components/site/JsonLd";
import { SiteFooter } from "@/components/site/SiteFooter";
import { FAQ } from "@/lib/faq";
import { FACE_SWAP_GAMES, getGame, PLAYABLE } from "@/lib/games";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return PLAYABLE.map((g) => ({ slug: g.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = getGame(slug);
  if (!g?.seo) return {};
  return {
    title: { absolute: g.seo.title },
    description: g.seo.description,
    alternates: { canonical: `/pranks/${g.id}` },
    openGraph: {
      title: g.seo.title,
      description: g.seo.description,
      url: `/pranks/${g.id}`,
      type: "article",
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "A black gift box with glowing cat eyes" }],
    },
    twitter: { card: "summary_large_image", title: g.seo.title, description: g.seo.description },
  };
}

export default async function PrankPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = getGame(slug);
  if (!g?.available || !g.seo) notFound();
  const others = PLAYABLE.filter((o) => o.id !== g.id);
  const create = `/create?game=${g.id}`;

  return (
    <div className="site">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              name: g.seo.title,
              description: g.seo.description,
              url: `${SITE_URL}/pranks/${g.id}`,
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "The Game", item: `${SITE_URL}/` },
                { "@type": "ListItem", position: 2, name: "Pranks", item: `${SITE_URL}/pranks` },
                { "@type": "ListItem", position: 3, name: g.title, item: `${SITE_URL}/pranks/${g.id}` },
              ],
            },
          ],
        }}
      />
      <header className="site-head">
        <Logo />
        <Link href={create} className="btn btn-quiet small">
          Create this prank
        </Link>
      </header>

      <main>
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span aria-hidden>/</span> <Link href="/pranks">Pranks</Link>{" "}
          <span aria-hidden>/</span> <span>{g.title}</span>
        </nav>

        <section className="hero prank-hero">
          <div className="prank-emoji" aria-hidden>
            {g.emoji}
          </div>
          {g.flagship && <span className="tag big">Flagship</span>}
          <h1 className="display">{g.title}</h1>
          <p className="lead">{g.seo.intro}</p>
          <div className="hero-ctas">
            <Link href={create} className="btn btn-primary btn-lg">
              Create it, free →
            </Link>
            <Link href={`/demo/${g.id}`} className="btn btn-quiet btn-lg">
              ▶ Play the demo
            </Link>
          </div>
          <p className="fine-print">Best for: {g.bestFor} · No app needed · Always ends happy</p>
        </section>

        <section className="section">
          <div className="section-head">
            <span className="eyebrow">How it plays</span>
            <h2 className="title">What they&apos;ll go through</h2>
          </div>
          <ol className="playthrough">
            {g.seo.steps.map((step, i) => (
              <li key={i}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="section">
          <div className="section-head">
            <span className="eyebrow">Made by you</span>
            <h2 className="title">Built from things only you know</h2>
          </div>
          <ul className="ingredients">
            <li>
              <strong>📸 A photo</strong>
              <span>
                {FACE_SWAP_GAMES.includes(g.id)
                  ? "Their face takes over the news anchor's head. Then the finale."
                  : "In the news, the clues and the finale."}
              </span>
            </li>
            <li>
              <strong>🎙️ Your voice</strong>
              <span>Normal, then creepy, then sweet again.</span>
            </li>
            <li>
              <strong>🤫 Inside jokes</strong>
              <span>Turned into clauses, headlines and whispers.</span>
            </li>
            <li>
              <strong>💌 Your message</strong>
              <span>The last thing they read.</span>
            </li>
          </ul>
          <div className="center hero-ctas">
            <Link href={create} className="btn btn-primary btn-lg">
              Make it for someone →
            </Link>
            <Link href={`/demo/${g.id}`} className="btn btn-quiet btn-lg">
              ▶ Try it first
            </Link>
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <span className="eyebrow">Other ways to play</span>
            <h2 className="title">More pranks</h2>
          </div>
          <div className="game-list">
            {others.map((o) => (
              <Link key={o.id} href={`/pranks/${o.id}`} className="game-tile">
                <span className="game-emoji" aria-hidden>
                  {o.emoji}
                </span>
                <h3>{o.title}</h3>
                <p>{o.pitch}</p>
                <span className="game-go">
                  {o.bestFor} <span aria-hidden>→</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="section faq">
          <div className="section-head">
            <span className="eyebrow">Questions</span>
            <h2 className="title">Good to know</h2>
          </div>
          {FAQ.slice(0, 4).map((f) => (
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
