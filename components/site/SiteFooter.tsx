import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { PLAYABLE } from "@/lib/games";
import { PUBLISHER } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="foot-cols">
        <div>
          <Logo />
          <p>Birthday pranks that end in the happiest surprise. Every game has a hidden skip button.</p>
        </div>
        <nav aria-label="Pranks">
          <strong>Pranks</strong>
          {PLAYABLE.map((g) => (
            <Link key={g.id} href={`/pranks/${g.id}`}>
              {g.title}
            </Link>
          ))}
        </nav>
        <nav aria-label="More">
          <strong>More</strong>
          <Link href="/create">Create a surprise</Link>
          <Link href="/pranks">All pranks</Link>
          <Link href="/#faq">FAQ</Link>
        </nav>
      </div>
      <p className="foot-by">
        Made by{" "}
        <a href={PUBLISHER.url} rel="noopener">
          {PUBLISHER.name}
        </a>
      </p>
    </footer>
  );
}
