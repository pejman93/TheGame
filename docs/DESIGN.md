# The Game: design

## Concept
A birthday surprise disguised as a gift. The receiver opens a link, accepts some "conditions", and gets pulled
into a loop of escalating, absurd and slightly creepy steps, until everything collapses into a happy birthday
reveal with music, confetti, photos and a personal message.

**Tone rule:** playfully weird, never truly scary or harmful. No fake bank charges, no password prompts, no
long-lasting "you've been hacked" panic. There is always a hidden way to skip straight to the surprise.

## Brand
Noir and minimal: warm black, bone-white text, one yellow accent (the cat's eyes) and a touch of ribbon red.
Headlines in Instrument Serif, everything else in Inter. The mark is a pair of glowing cat eyes that blink
and follow the pointer.

## Sender flow
A step-by-step creator, one question per screen, with a progress bar, Back, and Skip on optional steps:
1. Which prank? (skipped when a game was picked on the home page)
2. Who's the birthday? (name, optional age, your name)
3. Photos (optional, up to 3; "Restyle" appears only when photo transforms are switched on). For games with the
   face swap, a card finds the face on the device and shows the anchor wearing it, live, with Adjust and Turn off.
4. Your voice (one big mic button, "Hear it creepy" preview, optional creepy line)
5. Inside jokes (optional, up to 3)
6. Your message
7. When should it open? Right away, or on their birthday (sealed with a countdown)

Then: copy the link, share it (system share sheet or WhatsApp) or preview it.

**Seeing it before sending it.** The game picker offers a 2-minute demo of any prank. From step 2 on, a 👀 Preview
button (and a big one on the last step) plays the real game full screen with everything entered so far; sample
details fill whatever isn't filled in yet. Photos and voice notes play straight from the device, nothing is
uploaded or reported. The public `/demo/<game>` pages do the same for visitors, with an optional selfie, and end
with "Make one for a friend".

## Receiver flow (shared skeleton)
`gate` (tap unlocks sound) → `voice note` (normal, then cut off) → game-specific escalation →
`glitch` (voice distorted) → `blackout` (silence, then a whisper) → `finale-gate` → `finale`.

## The flagship: The Game
Inspired by the paranoid thrillers where a birthday present turns into a game and nothing is what it seems,
with its own world: **Curiosity Inc.**, an Operator who is "watching, mostly in a supportive way", and a
**reality meter** at the top of the screen that drops with every step.

`gate` (invitation) → `voice` (sponsor's message, withheld) → `intake` (6 timed questions, profile, ACCEPTED
stamp) → `rules` (revealed one by one, signed with a finger) → `chat` (the Operator) → `knows` (a dossier read
from their own device: local time, device, battery, time played, escape attempts, hesitation, an intake answer;
then "We know where you are." … "(In The Game.)") → `call` (Unknown calls; hang up and they call back; your
voice through the phone) → `news` (the anchor talks to them directly) → `crack` ("do not tap the screen") →
`glitch` → `fake-end` (confetti and song, record scratch, ERROR 418) → `jump` ("Do you trust {sender}?", hold to
jump, fall through the city, crash through glass) → `finale`.

## Why people keep playing (and keep sending)
- **Curiosity gaps:** every step ends on a question (a withheld message, a call, "we know where you are").
- **Variable surprises:** no two steps work the same way; the fake ending breaks the pattern right when they
  relax.
- **Investment pays back:** their answers, hesitation and signature return later in the dossier and the case file.
- **A score worth sharing:** the case file and the share image (escape attempts, paranoia).
- **Two loops:** the receiver passes it on (a chain with player numbers); the sender watches live in Mission
  Control and comes back through "your traps".
- **Lines we don't cross:** no money, passwords, real hacking or location tracking; the dossier says plainly that
  nothing left the device; the 🎈 skip always works.

## Building blocks (stages)
| Stage | What it does |
|---|---|
| gate | The "gift" screen. First tap unlocks audio on phones. |
| voice | Plays the sender's voice with an effect, optionally "interrupted". |
| chat | Scripted conversation (agent chat or ghost text) with choices, free input, voice cues, sfx. |
| terms | Absurd Terms & Conditions with inside jokes; the Decline button runs away. |
| loading | Endless loading bar: 99%, "Recalculating…", back down, then done. |
| captcha | "Select all images of {name} being dramatic", using the sender's photos. Always fails twice. |
| glitch | Full-screen breakdown with distorted voice, static and vibration. |
| news | Fake breaking-news broadcast: a studio with a (fictional) anchor at his desk, LIVE badge, their photo in an "over the shoulder" box, headline bar, ticker built from inside jokes, a news jingle and an anchor voice (the device's built-in text-to-speech) with captions. The anchor lip-syncs; every 2–4 s his head flashes into the birthday face for about a second (sometimes spinning or ballooning), one whole line is read by their face, and in the haunted version the face stays for the last line. Without a face: crazy heads (cat, glowing eyes, cake, clown, alien, static). Secret Admirer never uses a face and shows the blurred "suspect". Optional live poll. |
| blackout | Black screen, silence, then a whisper. |
| candles | Light the candles, make a wish, they blow out. |
| reveal | Blurred photo with clues, then "connection lost". |
| finale-gate | "Final step: press to claim" (also re-unlocks audio). |
| intake | Timed psychological evaluation, then a profile with a stamp. |
| rules | Rules revealed one at a time, signed with a finger on a signature pad. |
| knows | A typed dossier built on the device (time, device, battery, behaviour). Nothing is sent. |
| call | Fake incoming call from Unknown; declining makes them call back; speech + the sender's voice "through the phone". |
| crack | "Do not tap the screen." Each tap cracks the glass; the third shatters it. Waiting earns "Now tap." |
| fake-end | A fake finale (confetti, song) that crashes into ERROR 418. |
| jump | Rooftop at night, "Do you trust…?", hold-to-jump, fall, glass, finale. |
| finale | Confetti, voice note (normal), birthday song, photos, typed message, replay buttons, real gift/party, case file with share image, "pass it on". |

## Voice effects (Web Audio, in the browser)
normal · warm (light reverb) · deep (slowed, low-passed, reverb) · demon (pitched way down, distorted,
doubled) · reverse · stutter (random chopped slices + static) · whisper (filtered fragment, panning, big
reverb) · radio · disguise (sped-up "anonymous" voice). Output is compressed and capped so the scary parts
are creepy, not ear-blasting.

## Privacy & safety
- Surprise ids are random and unguessable; play pages are `noindex`.
- Link previews never spoil the surprise (each game has a neutral share title).
- Only media uploaded through the app can be referenced by a surprise.
- Faces are found on the creator's device; no photo is sent to a face-recognition service. Only the cut-out head is
  uploaded, like any other photo, and only for games where the news is about the birthday person.
- Prompt transforms ask for recognizable, wholesome edits and block obviously harmful prompts.
- The create page reminds senders to only use photos and voices of people who'd be okay with it.

## Mission Control and storage limits
Players report progress to `/api/progress`. With Redis (Upstash) every step is stored; without it, only
"opened" and "reached the surprise" are written to Vercel Blob, because Blob's free plan allows about 2,000 writes
a month. Mission Control links carry an HMAC key, so they can't be guessed from the surprise id.

## Roadmap
- **v1 (done):** engine, create page (photos, voice, message, lock date), finale, 3 games.
- **v2:** OpenRouter key on Vercel for photo transforms; personalized dialogue and roasts generated from the
  sender's inside jokes; usage limits per link.
- **v3:** remaining 7 games; live selfie twist during the game; receiver records a thank-you reply;
  auto-delete media after the birthday; more languages.
