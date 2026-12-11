import type { PlayStats } from "@/lib/types";

/** Draws a shareable "case closed" card (1080×1350, Instagram-friendly) and returns it as a PNG. */
export async function drawCaseCard(opts: {
  name: string;
  gameTitle: string;
  stats: PlayStats;
  time: string;
  verdict: string;
  signature?: string;
  host: string;
}): Promise<Blob | null> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const css = getComputedStyle(document.documentElement);
  const serif = `${css.getPropertyValue("--font-serif").trim() || "Georgia"}, Georgia, serif`;
  const sans = `${css.getPropertyValue("--font-sans").trim() || "system-ui"}, system-ui, sans-serif`;

  // background
  ctx.fillStyle = "#0b0a09";
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 260, 20, W / 2, 260, 700);
  glow.addColorStop(0, "rgba(242,194,48,0.22)");
  glow.addColorStop(1, "rgba(242,194,48,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // the eyes
  const eye = (cx: number) => {
    ctx.save();
    ctx.translate(cx, 230);
    ctx.shadowColor = "rgba(242,194,48,0.8)";
    ctx.shadowBlur = 40;
    ctx.beginPath();
    ctx.moveTo(-90, 0);
    ctx.quadraticCurveTo(0, -68, 90, 0);
    ctx.quadraticCurveTo(0, 68, -90, 0);
    ctx.fillStyle = "#f2c230";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 44, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#0b0a09";
    ctx.fill();
    ctx.restore();
  };
  eye(W / 2 - 110);
  eye(W / 2 + 110);

  ctx.textAlign = "center";
  ctx.fillStyle = "#c8102e";
  ctx.font = `700 34px ${sans}`;
  ctx.fillText("CASE CLOSED", W / 2, 400);

  ctx.fillStyle = "#efe9df";
  ctx.font = `italic 400 104px ${serif}`;
  ctx.fillText(`${opts.name} survived`, W / 2, 520, W - 120);
  ctx.font = `400 64px ${serif}`;
  ctx.fillStyle = "#f2c230";
  ctx.fillText(opts.gameTitle, W / 2, 600, W - 120);

  // stats
  const rows: [string, string][] = [
    ["Time in the game", opts.time],
    ["Escape attempts", String(opts.stats.escapes)],
    ["Paranoia", `${opts.stats.paranoia}%`],
    ["Verdict", opts.verdict],
  ];
  if (opts.stats.taps) rows.splice(2, 0, ["Forbidden taps", String(opts.stats.taps)]);
  if (opts.stats.skipped) rows.splice(rows.length - 1, 0, ["Exit used", "The secret 🎈 button"]);
  let y = 700;
  for (const [k, v] of rows) {
    ctx.strokeStyle = "rgba(239,233,223,0.14)";
    ctx.beginPath();
    ctx.moveTo(140, y + 26);
    ctx.lineTo(W - 140, y + 26);
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.fillStyle = "#8f877b";
    ctx.font = `500 34px ${sans}`;
    ctx.fillText(k, 140, y);
    ctx.textAlign = "right";
    ctx.fillStyle = "#efe9df";
    ctx.font = `600 38px ${sans}`;
    ctx.fillText(v, W - 140, y, 520);
    y += 82;
  }

  // signature on a strip of paper
  if (opts.signature) {
    try {
      const img = new Image();
      img.src = opts.signature;
      await img.decode();
      const sw = 520;
      const sh = (img.height / img.width) * sw;
      ctx.fillStyle = "#f6efe3";
      ctx.fillRect(W / 2 - sw / 2 - 20, y + 10, sw + 40, Math.min(200, sh) + 30);
      ctx.drawImage(img, W / 2 - sw / 2, y + 25, sw, Math.min(200, sh));
      y += Math.min(200, sh) + 70;
    } catch {
      /* no signature */
    }
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#efe9df";
  ctx.font = `500 36px ${sans}`;
  ctx.fillText("Your turn →", W / 2, H - 110);
  ctx.fillStyle = "#f2c230";
  ctx.font = `700 40px ${sans}`;
  ctx.fillText(opts.host, W / 2, H - 60);

  return new Promise((resolve) => c.toBlob((b) => resolve(b), "image/png"));
}
