import { NextResponse } from "next/server";
import { saveFile, readJson } from "@/lib/storage";
import { newId } from "@/lib/ids";
import { bump, clientIp, rateLimit, redis, trackingMode } from "@/lib/kv";
import { sign } from "@/lib/secret";
import { parseSurpriseInput } from "@/lib/validate";
import type { SurpriseChain, SurpriseConfig } from "@/lib/types";

export const runtime = "nodejs";

/** "Pass it on": a surprise made from another one's finale continues its chain. */
async function chainFrom(parentId: string | undefined): Promise<SurpriseChain | undefined> {
  if (!parentId) return undefined;
  const parent = await readJson<SurpriseConfig>(`surprises/${parentId}.json`);
  if (!parent) return undefined;
  return {
    parent: parent.id,
    root: parent.chain?.root ?? parent.id,
    depth: Math.min(9999, (parent.chain?.depth ?? 1) + 1),
  };
}

/** Save a finished surprise and return its id (and the sender's private Mission Control key). */
export async function POST(req: Request) {
  if (!(await rateLimit(`surprise:${clientIp(req)}`, 20, 3600))) {
    return NextResponse.json({ error: "That's a lot of surprises. Try again in a while." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = parseSurpriseInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { chainFrom: parentId, ...input } = parsed.value;
  const chain = await chainFrom(parentId);
  const config: SurpriseConfig = {
    v: 1,
    id: newId(12),
    createdAt: new Date().toISOString(),
    ...input,
    ...(chain ? { chain } : {}),
  };
  try {
    await saveFile(`surprises/${config.id}.json`, JSON.stringify(config), "application/json");
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
  // Lets progress reports check the surprise exists without touching Blob (Redis only).
  await redis("SET", `tg:s:${config.id}`, 1, "EX", 60 * 60 * 24 * 365);
  await bump("created");

  const watchKey = trackingMode() === "off" ? null : sign("watch", config.id);
  return NextResponse.json({ id: config.id, watchKey, chain: config.chain ?? null });
}
