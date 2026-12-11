import type { ClipName, SfxName, VoiceEffect } from "@/lib/client/audio-engine";
import type { SurpriseConfig } from "@/lib/types";

export type ChatStep =
  | { say: string; delay?: number; sfx?: SfxName; vibrate?: boolean }
  | { choices: string[]; replies?: string[] }
  | { input: string; reply?: string }
  | { voice: ClipName; effect: VoiceEffect; maxDuration?: number; caption?: string }
  | { pause: number }
  | { sfx: SfxName }
  | { drone: boolean };

export interface VoiceCue {
  clip: ClipName;
  effect: VoiceEffect;
}

type StageBody =
  /** `icon: "eyes"` shows the animated cat eyes instead of an emoji. */
  | { type: "gate"; icon: string; kicker?: string; title: string; text: string; button: string; note?: string }
  | {
      type: "voice";
      clip: ClipName;
      effect: VoiceEffect;
      title: string;
      text?: string;
      maxDuration?: number;
      after?: { sfx?: SfxName; text?: string };
    }
  | { type: "chat"; variant: "chat" | "ghost"; name?: string; avatar?: string; status?: string; steps: ChatStep[] }
  | { type: "terms"; title: string; intro: string; items: string[]; accept: string; decline: string }
  | { type: "loading"; title: string; messages: string[] }
  | { type: "captcha"; prompt: string }
  | { type: "glitch"; variant: "system" | "haunt" | "signal"; lines: string[]; audio: VoiceCue[] }
  | { type: "blackout"; text?: string }
  | { type: "candles"; count: number }
  | { type: "reveal"; title: string; clues: string[]; cutText: string }
  | {
      type: "news";
      /** "haunt": darker broadcast, and the anchor's last line drops into a slow, deep voice. */
      variant: "normal" | "haunt";
      channel: string;
      headline: string;
      subhead: string;
      /** Corner label on the picture, e.g. "ON THE SCENE" or "SUSPECT". */
      label: string;
      /** "photo": the first photo as is. "suspect": the first photo heavily blurred. */
      picture: "photo" | "suspect";
      /** What the anchor says, one line at a time. */
      lines: string[];
      ticker: string[];
      poll?: { question: string; options: string[]; result: string };
    }
  | { type: "finale-gate"; icon: string; title: string; text: string; button: string }
  | { type: "finale"; headline: string; subline: string }
  // ---- stages of the flagship game, "The Game"
  | {
      /** A rapid psychological evaluation with a timer per question, then a profile. */
      type: "intake";
      title: string;
      questions: { q: string; options: string[] }[];
      verdict: string;
    }
  | {
      /** The rules, revealed one by one, signed with a finger. The signature returns in the finale. */
      type: "rules";
      title: string;
      rules: string[];
      button: string;
    }
  | {
      /** "We know things": a dossier built live from their own screen (time, device, battery, behaviour). */
      type: "knows";
      title: string;
      /** Line that calls back to an intake answer; `{answer}` is replaced. */
      callback?: string;
    }
  | {
      /** A fake incoming call. Declining makes them call again. */
      type: "call";
      caller: string;
      subtitle: string;
      /** What the caller says (device voice + captions). `{voice}` plays the sender's clip through the phone. */
      lines: string[];
    }
  | { /** "Whatever you do, do not tap the screen." */ type: "crack"; warning: string }
  | {
      /** A fake happy ending that crashes: the game is not over. */
      type: "fake-end";
      headline: string;
      error: string;
      lines: string[];
      button: string;
    }
  | {
      /** The leap of faith from a rooftop, landing in the real finale. */
      type: "jump";
      question: string;
      button: string;
    };

/** Every stage may carry its own line for the sender's live timeline. */
export type Stage = StageBody & { timeline?: string };

export type StageType = Stage["type"];

export interface GameScript {
  /** CSS theme applied while playing (the finale has its own look). */
  theme: "office" | "haunt" | "admirer" | "noir";
  /** Show the "reality integrity" meter, which drops as the game goes on. */
  hud?: boolean;
  build(cfg: SurpriseConfig): Stage[];
}
