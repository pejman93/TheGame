import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoPlayer } from "@/components/preview/DemoPlayer";
import { FACE_SWAP_GAMES, getGame, PLAYABLE } from "@/lib/games";

export const dynamicParams = false;

export function generateStaticParams() {
  return PLAYABLE.map((g) => ({ game: g.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }): Promise<Metadata> {
  const { game } = await params;
  const g = getGame(game);
  if (!g) return {};
  const title = `${g.title}: play the free birthday prank demo`;
  const description = `Try ${g.title} yourself before you send it: play the whole birthday prank as the birthday person, in 2 minutes, free. ${g.pitch ?? ""}`.trim();
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/demo/${g.id}` },
    openGraph: {
      title,
      description,
      url: `/demo/${g.id}`,
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "A black gift box with glowing cat eyes" }],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function DemoPage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  const g = getGame(game);
  if (!g?.available) notFound();
  return <DemoPlayer game={g.id} title={g.title} emoji={g.emoji} faceSwap={FACE_SWAP_GAMES.includes(g.id)} />;
}
