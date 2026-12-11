import { NextResponse } from "next/server";
import { ID_PATTERN } from "@/lib/ids";
import { bump, clientIp, hasRedis, rateLimit, redis, trackingMode } from "@/lib/kv";
import { loadProgress, merge, parseReport, saveProgress } from "@/lib/progress";
import { verify } from "@/lib/secret";
import { readJson } from "@/lib/storage";

export const runtime = "nodejs";

async function surpriseExists(id: string): Promise<boolean> {
  if (hasRedis()) {
    const flag = await redis<number>("EXISTS", `tg:s:${id}`);
    if (flag) return true;
  }
  return Boolean(await readJson(`surprises/${id}.json`));
}

/** A player reports how far they got (sent with sendBeacon, no answer needed). */
export async function POST(req: Request) {
  if (trackingMode() === "off") return new NextResponse(null, { status: 204 });
  const raw = await req.text();
  if (raw.length > 16_000) return NextResponse.json({ error: "Too large" }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const report = parseReport(body);
  if (!report || !ID_PATTERN.test(report.id)) return NextResponse.json({ error: "Invalid report" }, { status: 400 });
  if (!(await rateLimit(`progress:${clientIp(req)}`, 120, 3600))) {
    return NextResponse.json({ error: "Slow down" }, { status: 429 });
  }
  if (!(await surpriseExists(report.id))) return NextResponse.json({ error: "Unknown surprise" }, { status: 404 });

  try {
    const prev = await loadProgress(report.id);
    await saveProgress(merge(prev, report));
    if (!prev && report.stage > 0) await bump("played");
    if (report.finished && !prev?.finished) await bump("finished");
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
  return new NextResponse(null, { status: 204 });
}

/** Mission Control reads the progress with its private key. */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") ?? "";
  if (!ID_PATTERN.test(id) || !verify("watch", id, searchParams.get("k"))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const progress = await loadProgress(id);
  return NextResponse.json({ progress, mode: trackingMode() }, { headers: { "cache-control": "no-store" } });
}
