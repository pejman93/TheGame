import type { Metadata } from "next";
import { Wizard } from "@/components/creator/Wizard";
import { getGame } from "@/lib/games";
import { ID_PATTERN } from "@/lib/ids";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create a birthday surprise",
  description:
    "Make a personalized birthday prank in 3 minutes: pick a game, add a photo, your voice and inside jokes, and send the link.",
  alternates: { canonical: "/create" },
};

export default async function CreatePage({ searchParams }: { searchParams: Promise<{ game?: string; chain?: string }> }) {
  const { game, chain } = await searchParams;
  const preset = game ? getGame(game) : undefined;
  return (
    <Wizard
      initialGame={preset?.available ? preset.id : undefined}
      transformEnabled={Boolean(process.env.OPENROUTER_API_KEY)}
      chainFrom={chain && ID_PATTERN.test(chain) ? chain : undefined}
    />
  );
}
