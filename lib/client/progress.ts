/** Fire-and-forget progress report for the sender's Mission Control. */
export function sendProgress(body: object) {
  try {
    const data = JSON.stringify(body);
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      if (navigator.sendBeacon("/api/progress", new Blob([data], { type: "application/json" }))) return;
    }
    fetch("/api/progress", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: data,
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* never let reporting break the game */
  }
}
