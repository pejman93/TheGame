import { isPreview } from "@/lib/demo";
import { clean } from "./text";
import type { GameScript } from "./types";

/**
 * The flagship. A birthday present that turns out to be a game, run by a company that
 * seems to know everything, where nothing is what it seems, until the very last jump.
 */
export const theGame: GameScript = {
  theme: "noir",
  hud: true,
  build(cfg) {
    const n = cfg.recipientName;
    const N = n.toUpperCase();
    const s = cfg.senderName;
    const ref = (isPreview(cfg) ? "X7Q2" : cfg.id.slice(0, 4)).toUpperCase();
    const joke = cfg.jokes[0] ? clean(cfg.jokes[0]) : "";

    return [
      {
        type: "gate",
        icon: "eyes",
        kicker: `CURIOSITY INC. · INVITATION Nº ${ref}`,
        title: `${n}, you have been entered into The Game.`,
        text: "Someone who knows you very well paid for this.\nIt's a birthday present. It can't be returned.\nIt has already started.",
        button: "Accept the invitation",
        note: "🔊 Sound on. Headphones if you're brave.",
        timeline: "Opened the invitation",
      },
      {
        type: "voice",
        clip: "main",
        effect: "normal",
        maxDuration: 2.6,
        title: "A message from your sponsor",
        text: "The person who entered you recorded something.",
        after: {
          sfx: "error",
          text: "⚠ Message withheld. Sponsors may not contact players during The Game.",
        },
      },
      {
        type: "intake",
        title: "Intake evaluation",
        questions: [
          { q: "Someone you love sends you a mysterious link. You…", options: ["Open it", "Open it, but nervously"] },
          { q: "Pick a door.", options: ["Door 1", "Door 2", "Door 3"] },
          { q: `When ${s} says "trust me", you…`, options: ["Trust them", "Run"] },
          {
            q: "How old do you feel today?",
            options: ["Younger than I am", cfg.age ? `Exactly ${cfg.age}` : "Exactly my age", "Ancient"],
          },
          { q: "Do you believe everything you see on a screen?", options: ["No", "Yes", "…I do now?"] },
          { q: "Is this real?", options: ["Yes", "No", "I'm not sure anymore"] },
        ],
        verdict: "ACCEPTED",
      },
      {
        type: "rules",
        title: "The Rules",
        rules: [
          "Don't tell anyone you're playing.",
          "You can't quit. You can try.",
          "Nothing is what it seems.",
          `Trust no one. Especially ${s}.`,
          "The Game ends when it ends.",
        ],
        button: "I agree to play",
      },
      {
        type: "chat",
        variant: "chat",
        name: "The Operator",
        avatar: "🐈‍⬛",
        status: "Curiosity Inc. · watching",
        timeline: "Chatting with the Operator",
        steps: [
          { say: `Welcome to The Game, ${n}.` },
          { say: "I'm your Operator. I'll be watching. Mostly in a supportive way." },
          {
            choices: ["Who are you?", "How do I quit?"],
            replies: [
              "Someone who knows you very well. Or someone who knows someone who does.",
              "Rule 2. Did you even read what you signed?",
            ],
          },
          {
            input: "One thing you'd never do on your birthday?",
            reply: "Noted. 🙂",
          },
          { say: "We did our research, by the way." },
          ...(joke ? [{ say: `We know about "${joke}".`, delay: 900 }] : []),
          { say: "Stay calm.", delay: 1100 },
          { drone: true },
          { say: "We're going to show you what we know.", vibrate: true },
        ],
      },
      {
        type: "knows",
        title: "What The Game knows",
        callback: `When we asked if this was real, you said "{answer}". Interesting.`,
      },
      {
        type: "call",
        caller: "Unknown",
        subtitle: "is calling you…",
        timeline: "Got a phone call from Unknown",
        lines: [
          "{greeting}",
          `${n}. Listen carefully. I don't have much time.`,
          "Someone close to you has been sending us messages.",
          "{voice}",
          "Did you recognize that voice?",
          "In a moment, the news will interrupt your screen. It's about you.",
          "Watch it. Don't look away.",
        ],
      },
      {
        type: "news",
        variant: "haunt",
        channel: "TGN NEWS",
        headline: `${n} has entered The Game. Authorities: "stay calm".`,
        subhead: "Curiosity Inc. declines to comment",
        label: "ON THE SCENE",
        picture: "photo",
        lines: [
          "Good evening. This is a special report.",
          `Tonight, ${n} has been entered into The Game.`,
          `Sources close to ${n} confirm that a birthday is involved.`,
          ...cfg.jokes.slice(0, 1).map((j) => `Witnesses report: ${clean(j)}.`),
          "Players are advised not to panic, and not to tap anything they are told not to tap.",
          `${n}. Yes, you. I can see you watching.`,
        ],
        ticker: [
          `${N} SPOTTED LOOKING CONFUSED`,
          "CURIOSITY INC. SHARES UP 400%",
          ...cfg.jokes.map((j) => `SOURCES: "${j.toUpperCase()}"`),
          "REALITY INTEGRITY FALLING NATIONWIDE",
          "EXPERTS: \"IT'S PROBABLY FINE\"",
        ],
        poll: {
          question: `LIVE POLL: Will ${n} survive The Game?`,
          options: ["Yes", "Define \"survive\""],
          result: "Results are classified.",
        },
      },
      { type: "crack", warning: "do not tap the screen." },
      {
        type: "glitch",
        variant: "system",
        lines: [
          "CURIOSITY INC. // REALITY ENGINE",
          "INTEGRITY: 9% ▼",
          `PLAYER ${N} IS ASKING TOO MANY QUESTIONS`,
          "CONTAINMENT FAILURE",
          "INITIATING PROTOCOL: BIRTHDAY",
          "P̷R̵O̶T̸O̴C̷O̵L̶ ̸B̷I̵R̴T̶H̷D̵A̸Y̴",
        ],
        audio: [
          { clip: "main", effect: "stutter" },
          { clip: "creepy", effect: "demon" },
        ],
      },
      {
        type: "fake-end",
        headline: `Happy Birthday, ${n}!`,
        error: "ERROR 418",
        lines: ["That was not the surprise.", "The Game is not over.", "There is one last thing you have to do."],
        button: "…what?",
      },
      { type: "jump", question: `Do you trust ${s}?`, button: "Hold to jump" },
      {
        type: "finale",
        headline: `Happy Birthday, ${n}!`,
        subline: `You survived The Game. It was never really a game: it was a birthday present from ${s}.`,
      },
    ];
  },
};
