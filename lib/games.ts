import type { GameId } from "./types";

export interface GameInfo {
  id: GameId;
  title: string;
  emoji: string;
  trick: string;
  reveal: string;
  bestFor: string;
  available: boolean;
  /** One short line for the game picker. */
  pitch?: string;
  /** Shown on the create page for this game. */
  tip?: string;
  /** Title of the link preview the receiver sees (must not spoil the surprise). */
  shareTitle: string;
  shareDescription: string;
  /** The headline game, shown first. */
  flagship?: boolean;
  /** Content for the game's public page (/pranks/[id]), written for people searching the web. */
  seo?: {
    title: string;
    description: string;
    intro: string;
    steps: string[];
  };
}

export const GAMES: GameInfo[] = [
  {
    id: "the-game",
    flagship: true,
    title: "The Game",
    emoji: "🐈‍⬛",
    pitch: "A mysterious company enters them into a game. Nothing is what it seems.",
    trick:
      "An invitation from Curiosity Inc. A timed psych test, rules signed with a finger, a phone call from Unknown, a screen that cracks, a fake ending, and a rooftop.",
    reveal: "They jump. They land in their birthday.",
    bestFor: "Anyone who loves a thriller",
    available: true,
    tip: "Your voice comes back through a phone call from Unknown. Add a real party or gift and the final jump lands there.",
    shareTitle: "🎟️ You've been selected",
    shareDescription: "Your invitation is waiting. It expires at midnight.",
    seo: {
      title: "The Game: a mind-bending birthday prank you send as a link",
      description:
        "A paranoid-thriller birthday surprise: a mysterious company, a psych test, a call from Unknown, a fake ending and a leap of faith that lands in a happy birthday. Free, personal, ready in 3 minutes.",
      intro:
        "The Game turns a birthday into a 5-minute thriller. Your friend gets an invitation from a company that seems to know everything about them. Every step pulls them deeper, until the only way out is to trust you and jump.",
      steps: [
        "An invitation arrives: they have been entered into The Game. It can't be returned.",
        "A timed psychological evaluation, then the rules, signed with their own finger.",
        "The Operator starts chatting. Then a dossier of things The Game knows about them, read from their own screen.",
        "A phone call from Unknown, with your voice somewhere in the static. Then breaking news about them, where the anchor's head suddenly turns into theirs.",
        "\"Whatever you do, do not tap the screen.\" They tap. It cracks.",
        "A happy ending… that crashes. ERROR 418: that was not the surprise.",
        "A rooftop. \"Do you trust them?\" They hold to jump, fall through the city and crash into their birthday party: your voice, the song, your photos and your message.",
      ],
    },
  },
  {
    id: "gift-department",
    pitch: "A gift that comes with very, very long terms and conditions.",
    title: "The Gift Department",
    emoji: "📦",
    trick:
      "\"You've been selected for a gift.\" Endless absurd terms, forms and a very polite agent who slowly loses it.",
    reveal: "The paperwork was a birthday card all along.",
    bestFor: "Anyone",
    available: true,
    tip: "Inside jokes show up as clauses in the Terms & Conditions. The sillier the better.",
    shareTitle: "📦 A gift has been reserved in your name",
    shareDescription: "Gift Department — please claim your package.",
    seo: {
      title: "Birthday gift prank: endless terms and conditions",
      description:
        "Send a birthday \"gift\" that needs a very long claim process: absurd terms with your inside jokes, a runaway Decline button, an endless loading bar, and a sweet surprise at the end.",
      intro:
        "The Gift Department is the friendliest prank: a gift reserved in their name, and a very polite agent named Gerald who just needs a few formalities first. Then a few more.",
      steps: [
        "A package is reserved in their name. Your voice note starts… and gets interrupted.",
        "Gerald from the Gift Department needs them to accept the Terms & Conditions, which include your inside jokes.",
        "The Decline button runs away. The loading bar reaches 99% and starts over.",
        "A security check: \"select all images of them being dramatic\". It fails. Twice.",
        "Breaking news about their birthday (the anchor keeps turning into them), then Gerald starts acting strange and the system crashes.",
        "Silence. Then the finale: confetti, your voice, the birthday song and your message.",
      ],
    },
  },
  {
    id: "the-haunting",
    pitch: "A ghost takes over their screen, and your voice comes back wrong.",
    title: "The Haunting",
    emoji: "🕯️",
    trick:
      "A ghost slowly takes over the screen, and your voice comes back… wrong.",
    reveal: "The ghost just wanted to sing happy birthday.",
    bestFor: "Brave friends",
    available: true,
    tip: "Record a creepy line too (\"Don't close this window…\"). It gets the full ghost treatment.",
    shareTitle: "You have 1 unread message",
    shareDescription: "Sender: unknown",
    seo: {
      title: "Haunted birthday prank: a ghost takes over their screen",
      description:
        "A spooky birthday prank you send as a link: ghost messages, candles, your voice played backwards and demonic, and a ghost who just wanted to sing happy birthday.",
      intro:
        "The Haunting is for brave friends. A message from an unknown sender, words that appear by themselves, and your voice coming back… wrong. It's creepy, never cruel, and it ends with the happiest birthday.",
      steps: [
        "One unread message from an unknown sender.",
        "Ghost text appears letter by letter. A low rumble starts.",
        "Your voice plays backwards, deep and demonic.",
        "Breaking news reports strange activity around them. The anchor's head becomes theirs, and his voice drops.",
        "They light the candles and make a wish. The candles blow out. A whisper.",
        "The ghost just wanted to sing happy birthday: confetti, your voice, your message.",
      ],
    },
  },
  {
    id: "secret-admirer",
    pitch: "Mysterious love notes that get a little too intense.",
    title: "Secret Admirer",
    emoji: "💌",
    trick:
      "Mysterious anonymous messages. \"I've been thinking about you…\" Then things get a little too intense.",
    reveal: "It was you. With a sweet message.",
    bestFor: "Partners & beloved",
    available: true,
    tip: "Put a photo of YOU first: it is shown blurred as the admirer's photo and revealed at the end.",
    shareTitle: "💌 Someone has a crush on you",
    shareDescription: "An anonymous message is waiting for you.",
    seo: {
      title: "Secret admirer birthday surprise for your partner",
      description:
        "A romantic birthday prank for your partner: anonymous love notes, a disguised voice, a blurred photo with clues, and the reveal that it was you all along.",
      intro:
        "Secret Admirer is made for partners and crushes. Mysterious messages from someone who has been thinking about them, a little too intensely, until the mask comes off.",
      steps: [
        "Someone has a crush on them. An anonymous message is waiting.",
        "A disguised voice note and flirty messages that get a little too intense.",
        "A blurred photo of the admirer, with clues only they would get.",
        "Breaking news: a secret admirer has been spotted nearby.",
        "Connection lost. Then the reveal: it was you, with your real voice and your message.",
      ],
    },
  },
  {
    id: "system-breach",
    title: "System Breach",
    emoji: "💻",
    trick: "Their device seems taken over: a fake terminal and a mysterious hacker giving orders.",
    reveal: "The hacker's final demand: accept being one year older.",
    bestFor: "Friends who can take a joke",
    available: false,
    shareTitle: "Security notice",
    shareDescription: "Action required.",
  },
  {
    id: "you-won",
    title: "You Won!",
    emoji: "🎰",
    trick: "A shady prize, a rigged spin wheel and a never-ending claim process.",
    reveal: "The real prize is the message from you.",
    bestFor: "Anyone",
    available: false,
    shareTitle: "🎉 Congratulations, you won",
    shareDescription: "Claim your prize.",
  },
  {
    id: "case-file",
    title: "The Case File",
    emoji: "🕵️",
    trick: "\"You are a suspect.\" Clues, evidence photos and an interrogation full of inside jokes.",
    reveal: "The crime: getting older. Verdict: celebrate.",
    bestFor: "Friends & siblings",
    available: false,
    shareTitle: "Case #4471 — you are listed",
    shareDescription: "Please review the evidence.",
  },
  {
    id: "locked-in",
    title: "Locked In",
    emoji: "🔐",
    trick: "A digital escape room with puzzles only they can solve.",
    reveal: "The final door opens onto the party.",
    bestFor: "Puzzle lovers",
    available: false,
    shareTitle: "Can you get out?",
    shareDescription: "One room. One way out.",
  },
  {
    id: "performance-review",
    title: "Performance Review",
    emoji: "📊",
    trick: "A cold HR assessment of their past year of life, with a ridiculous scorecard.",
    reveal: "Promoted to the next age.",
    bestFor: "Coworkers & friends",
    available: false,
    shareTitle: "Your annual review is ready",
    shareDescription: "Please review before end of day.",
  },
  {
    id: "mission-control",
    title: "Mission Control",
    emoji: "🚀",
    trick: "A launch countdown that keeps failing with alarms and emergencies.",
    reveal: "Lift-off into a new year, with fireworks.",
    bestFor: "Kids & family",
    available: false,
    shareTitle: "Launch sequence pending",
    shareDescription: "Mission Control needs you.",
  },
  {
    id: "rigged-quiz",
    title: "The Rigged Quiz Show",
    emoji: "🎤",
    trick: "A sarcastic host roasts every answer and the scoreboard is fixed.",
    reveal: "The jackpot round is the birthday surprise.",
    bestFor: "Family & friends",
    available: false,
    shareTitle: "You're the next contestant",
    shareDescription: "Lights. Camera. Questions.",
  },
];

export const PLAYABLE = GAMES.filter((g) => g.available);

/**
 * Games whose breaking news is about the birthday person, so their face can
 * take over the anchor's head. (In Secret Admirer the photo is of the sender,
 * the mystery: showing it would spoil the reveal.)
 */
export const FACE_SWAP_GAMES: GameId[] = ["the-game", "gift-department", "the-haunting"];

export function getGame(id: string): GameInfo | undefined {
  return GAMES.find((g) => g.id === id);
}
