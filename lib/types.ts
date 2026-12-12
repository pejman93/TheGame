export type GameId =
  | "the-game"
  | "gift-department"
  | "the-haunting"
  | "secret-admirer"
  | "system-breach"
  | "you-won"
  | "case-file"
  | "locked-in"
  | "performance-review"
  | "mission-control"
  | "rigged-quiz";

export interface SurprisePhoto {
  url: string;
}

/** A head cut out of one of the photos (on the creator's device), for the news anchor. */
export interface SurpriseHead {
  url: string;
  /** Mouth line in the cut-out, 0 (top) to 1 (bottom). */
  mouth: number;
}

/** Something real waiting at the end of the game (all optional). */
export interface SurpriseExtras {
  /** Where and when the real party is, e.g. "Café Roma, Saturday 8pm". */
  party?: string;
  /** A link to a real gift (gift card, playlist, tickets…). Always https. */
  giftUrl?: string;
}

/** "Pass it on": every surprise made from a finale continues a chain. */
export interface SurpriseChain {
  /** Player number of the person receiving this surprise (the first one is 1). */
  depth: number;
  /** Id of the surprise this one was made from. */
  parent: string;
  /** Id of the very first surprise in the chain. */
  root: string;
}

export interface SurpriseConfig {
  v: 1;
  id: string;
  game: GameId;
  recipientName: string;
  senderName: string;
  age?: number;
  message: string;
  jokes: string[];
  photos: SurprisePhoto[];
  /** Takes over the news anchor's head during the breaking news. */
  head?: SurpriseHead;
  voice: {
    /** The main voice note: normal at the start, warped in the middle, normal at the end. */
    main?: string;
    /** Optional extra line used for the creepy moments. */
    creepy?: string;
  };
  extras?: SurpriseExtras;
  chain?: SurpriseChain;
  /** ISO timestamp. Before this moment the package stays sealed. */
  unlockAt?: string;
  createdAt: string;
}

/** What the create page sends to the API (server fills id/createdAt/chain). */
export type SurpriseInput = Omit<SurpriseConfig, "v" | "id" | "createdAt" | "chain"> & {
  /** Id of the surprise whose finale led here ("pass it on"). */
  chainFrom?: string;
};

/** What happened while someone played, shown in the case file and to the sender. */
export interface PlayStats {
  /** Time spent in the game, in milliseconds. */
  ms: number;
  /** Tries to get out: Decline, hanging up, "No", … */
  escapes: number;
  /** Taps after being told not to tap. */
  taps: number;
  /** Failed checks (captcha, wrong answers). */
  fails: number;
  /** 0–100, grows with escapes, taps and hesitation. */
  paranoia: number;
  /** Used the hidden skip button. */
  skipped: boolean;
}

/** One line in the sender's live timeline. */
export interface ProgressEvent {
  /** ISO time. */
  t: string;
  label: string;
}

/** Live progress of one surprise, as the sender sees it in Mission Control. */
export interface PlayProgress {
  id: string;
  startedAt: string;
  updatedAt: string;
  /** Index of the stage they are on, and how many there are. */
  stage: number;
  total: number;
  label: string;
  finished: boolean;
  stats: PlayStats;
  events: ProgressEvent[];
}

/** How much live tracking this deployment can afford (see lib/kv.ts). */
export type TrackingMode = "full" | "milestones" | "off";
