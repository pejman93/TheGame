import type { GameId, SurpriseConfig } from "./types";

/** The id every preview and demo uses. Nothing is ever saved or reported under it. */
export const PREVIEW_ID = "preview";

export function isPreview(cfg: Pick<SurpriseConfig, "id">): boolean {
  return cfg.id === PREVIEW_ID;
}

/** A fictional birthday person for demos (the face was made in Figma). */
export const SAMPLE = {
  recipientName: "Sam",
  senderName: "Alex",
  photo: "/demo/sam.jpg",
  head: { url: "/demo/sam-head.webp", mouth: 0.752 },
  jokes: ["You still owe me $5 from 2019", "You cried at a dog food commercial"],
  message:
    "Sorry for the scare 😅 You survived. Happy birthday! Thanks for being the person who laughs the loudest at my worst jokes. Here's to another year of you.",
} as const;

/** A complete surprise filled with sample details, with any of them replaced. */
export function sampleConfig(game: GameId, over: Partial<SurpriseConfig> = {}): SurpriseConfig {
  // In Secret Admirer the photo is of the (mystery) sender, so Sam's face doesn't fit.
  const admirer = game === "secret-admirer";
  return {
    v: 1,
    id: PREVIEW_ID,
    game,
    recipientName: SAMPLE.recipientName,
    senderName: SAMPLE.senderName,
    message: SAMPLE.message,
    jokes: [...SAMPLE.jokes],
    photos: admirer ? [] : [{ url: SAMPLE.photo }],
    head: admirer ? undefined : { ...SAMPLE.head },
    voice: {},
    createdAt: new Date().toISOString(),
    ...over,
  };
}
