# The Game 🎁

**Prank them. Then make their day.**

The Game lets you send a birthday "gift" link to a friend, partner or family member. When they open it, it
pulls them into a strange, escalating game built from *your* photos, *your* inside jokes and *your* voice
(which slowly turns creepy), and it always ends with a big, happy birthday surprise: confetti, the birthday
song, your photos and your message.

## How it works

1. **Pick a game.** Each one is a different trap with a different twist.
2. **Make it personal.** One question per screen: their name, a photo, your voice, a few inside jokes and your
   birthday message. Choose whether it opens right away or on their birthday (sealed with a countdown).
3. **Send the link.** Say nothing. 😈

Not sure what they'll get? Every prank has a **free demo** at `/demo/<game>` (play it yourself, optionally with
your own selfie), and the creator has a **👀 Preview** button that plays the real thing with your photos and
voice, before anything is uploaded.

### The voice arc
Your voice note plays **normally** when they open the gift (then gets "interrupted"), comes back **twisted** in
the middle (deep, demonic, backwards, glitching, whispering), and plays **normally and warmly** again at the
finale before the birthday song. All effects run live in the browser with the Web Audio API.

## Games

| Game | Status | The trick | The reveal |
|---|---|---|---|
| 🐈‍⬛ **The Game** (flagship) | ✅ Playable | An invitation from Curiosity Inc.: a timed psych test, rules signed with a finger, a dossier of what The Game "knows", a call from Unknown, breaking news, a screen that cracks, a fake ending and a rooftop | They hold to jump, fall through the city and crash into their birthday |
| 📦 The Gift Department | ✅ Playable | Absurd terms, endless loading, a polite agent who slowly loses it | The paperwork was a birthday card |
| 🕯️ The Haunting | ✅ Playable | A ghost takes over the screen; your voice comes back wrong | The ghost just wanted to sing happy birthday |
| 💌 Secret Admirer | ✅ Playable | Anonymous messages that get a little too intense | It was you all along |
| 💻 System Breach | Coming soon | Fake device takeover by a "hacker" | Final demand: accept being a year older |
| 🎰 You Won! | Coming soon | A rigged prize claim | The real prize is your message |
| 🕵️ The Case File | Coming soon | "You are a suspect" | The crime: getting older |
| 🔐 Locked In | Coming soon | A digital escape room | The last door opens onto the party |
| 📊 Performance Review | Coming soon | A cold HR review of their year | Promoted to the next age |
| 🚀 Mission Control | Coming soon | A launch that keeps failing | Lift-off into a new year |
| 🎤 The Rigged Quiz Show | Coming soon | A host who roasts every answer | The jackpot is the surprise |

Every game also has a **fake breaking-news broadcast** about the birthday person: a studio with an anchor at his
desk, their photo "on the scene", a ticker made from your inside jokes, and an anchor who says their name out loud.
Every few seconds **the anchor's head turns into theirs** (and talks, with a puppet jaw), and one whole line is
read by their face. No face in the photo? The head turns into something crazy instead (a tuxedo cat, glowing
eyes, a cake, a clown, an alien, static). In Secret Admirer it never uses a face, so the mystery survives.

The face is found and cut out **on the creator's own phone** (`lib/client/face.ts`, a tiny face detector with 68
landmarks, loaded only when a photo is added). Only the finished cut-out, a ~20 KB image, is uploaded. The
creator can drag the oval, change the size, tilt and mouth line, or switch the swap off.

Every game takes 3–6 minutes, has a hidden 🎈 "skip to the surprise" button, and always ends happy.

## The loops that keep it spreading

- **Case file (receiver).** The finale closes their case: time in the game, escape attempts, forbidden taps,
  paranoia score and their own finger signature. "Share my result" makes a 1080×1350 image for stories.
- **Pass it on (receiver → new sender).** "Whose birthday is next?" starts a new surprise that continues the
  chain ("Ali will be player #2 in this chain").
- **Mission Control (sender).** A private link shows the moment they open it, every step, every escape attempt,
  and when they reach the surprise. "Your traps" on the home page leads back to it.
- **A real ending.** Optionally add a real gift link or the place and time of a real party; it's revealed last.

## Tech

- [Next.js](https://nextjs.org) (App Router, TypeScript), deployed on [Vercel](https://vercel.com)
- [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) for photos, voice notes and saved surprises
- Optional Redis ([Upstash](https://upstash.com) through Vercel Storage) for live Mission Control, counters and
  rate limits
- [OpenRouter](https://openrouter.ai) for "transform my photo with a prompt" (optional)
- Web Audio API for voice effects, sound effects and the synthesized birthday song: no audio files needed

## Run locally

```bash
npm install
cp .env.example .env.local   # optional: add OPENROUTER_API_KEY
npm run dev                  # http://localhost:3000
```

Without `BLOB_READ_WRITE_TOKEN`, files are saved to `./.data` (local development only).
Without `OPENROUTER_API_KEY`, everything works and the original photos are used.

## Deploy to Vercel

1. Import this repository in Vercel (framework: Next.js, no extra settings).
2. **Storage → Create → Blob**, and connect it to the project. This adds `BLOB_READ_WRITE_TOKEN` automatically.
3. Optional but recommended: **Storage → Upstash for Redis** (free), connected to the project. Without it,
   Mission Control only shows "opened" and "reached the surprise", to stay inside Blob's free write quota.
4. **Settings → Environment Variables**: add `OPENROUTER_API_KEY` (and optionally `OPENROUTER_IMAGE_MODEL`,
   `NEXT_PUBLIC_SITE_URL`, `THEGAME_SECRET`, `GOOGLE_SITE_VERIFICATION`).
5. Redeploy.

### Custom domain (thegame.pejlab.com)
Add the domain under **Settings → Domains** in Vercel, then in Cloudflare add a `CNAME` record named
`thegame` pointing to the target Vercel shows, with the proxy **off** (grey cloud, "DNS only").

### Search engines
The site has a sitemap (`/sitemap.xml`), `robots.txt`, canonical links, structured data and one page per prank
(`/pranks/...`). Surprises (`/play/...`) and Mission Control (`/watch/...`) are never indexed. To get listed
faster, add the domain in Google Search Console and submit `https://<your domain>/sitemap.xml`.

Never commit API keys. They only live in Vercel's environment variables (or your local `.env.local`).

## News studio art
The studio and the (fictional) anchor were generated in Figma (file: "The Game – Breaking news art"), then
exported to `public/news/`. The anchor's head was found with the same face finder, so his own cut-out
(`anchor-head.webp`, used for lip-sync) sits exactly on top; the numbers are in `lib/news-art.ts`. The demo's
sample birthday person ("Sam", `public/demo/`) is also a Figma-generated, fictional face. To replace the art,
export a new 16:9 studio, run the face finder on it, and update `lib/news-art.ts`.

Face detection: [@vladmandic/face-api](https://github.com/vladmandic/face-api) (MIT). Its tiny detector and
landmark models are served from `public/models/face/`.

## Brand assets
- App icon (pixel-art gift box with glowing cat eyes): `public/brand/app-icon-1024.png`, the master for the
  App Store and any other size. The browser tab, home-screen and link-preview images in `app/` are made from it.
- Logo mark: the animated cat eyes in `components/brand/Eyes.tsx`.

## Project structure

```
app/
  page.tsx                 home page
  pranks/                  one public page per prank (for search engines)
  create/page.tsx          sender: step-by-step creator (one question per screen)
  play/[id]/page.tsx       receiver: plays the surprise
  demo/[game]/page.tsx     free demo of each prank (sample details, optional selfie)
  watch/[id]/page.tsx      sender: Mission Control (private, signed link)
  sitemap.ts, robots.ts    search engine files
  api/upload               stores a photo or voice clip
  api/transform            photo + prompt → new image (OpenRouter)
  api/surprise             saves a finished surprise, returns its id and Mission Control key
  api/progress             receives play progress; Mission Control reads it
  api/media/[...key]       serves local files in development
components/
  brand/                   logo and the animated cat-eyes mark
  creator/                 step-by-step wizard, photo picker, face finder card + editor, mic recorder
  preview/                 full-screen preview layer and the demo player
  player/                  game engine, stages, talking heads, crazy heads, finale, case file, confetti
  watch/                   Mission Control and "your traps"
  site/                    footer and structured data
games/                     one script per game (list of stages)
lib/
  client/audio-engine.ts   voice effects, sound effects, birthday song
  client/face.ts           finds a face and cuts out the head (on the device)
  news-art.ts              the studio picture and where the anchor's head is
  demo.ts                  sample details for previews and demos
  games.ts                 game catalog
  storage.ts               Vercel Blob / local storage
  kv.ts                    optional Redis: tracking mode, counters, rate limits
  progress.ts              live progress storage for Mission Control
  secret.ts                signed private links
  validate.ts              input validation
docs/DESIGN.md             product design and roadmap
```

### Adding a new game
Write a script in `games/` that returns a list of stages (gate, chat, terms, loading, captcha, glitch,
news, blackout, candles, reveal, intake, rules, knows, call, crack, fake-end, jump, finale-gate, finale), register
it in `games/index.ts`, and set `available: true` (plus `seo` text for its public page) in `lib/games.ts`.
