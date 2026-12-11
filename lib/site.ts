/**
 * The public address of the site, used for canonical links, the sitemap and link previews.
 * Set NEXT_PUBLIC_SITE_URL (e.g. https://thegame.pejlab.com) on Vercel to pin it; otherwise
 * Vercel's production domain is used (your custom domain once it is connected).
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const SITE_NAME = "The Game";
export const PUBLISHER = { name: "PejLab", url: "https://pejlab.com" };
