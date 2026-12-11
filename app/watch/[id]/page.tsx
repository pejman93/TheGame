import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MissionControl } from "@/components/watch/MissionControl";
import { getGame } from "@/lib/games";
import { ID_PATTERN } from "@/lib/ids";
import { trackingMode } from "@/lib/kv";
import { loadProgress } from "@/lib/progress";
import { verify } from "@/lib/secret";
import { readJson } from "@/lib/storage";
import type { SurpriseConfig } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mission Control",
  robots: { index: false, follow: false },
};

/** The sender's private page: watch the birthday person fall into the trap, live. */
export default async function WatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ k?: string }>;
}) {
  const [{ id }, { k }] = await Promise.all([params, searchParams]);
  if (!ID_PATTERN.test(id) || !verify("watch", id, k)) notFound();
  const cfg = await readJson<SurpriseConfig>(`surprises/${id}.json`);
  if (!cfg) notFound();
  const progress = await loadProgress(id);
  const game = getGame(cfg.game);
  return (
    <MissionControl
      id={id}
      watchKey={k!}
      recipient={cfg.recipientName}
      gameTitle={game?.title ?? "The Game"}
      gameEmoji={game?.emoji ?? "🎁"}
      unlockAt={cfg.unlockAt}
      mode={trackingMode()}
      initial={progress}
    />
  );
}
