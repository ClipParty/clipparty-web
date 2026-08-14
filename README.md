# ClipParty Web

TV display and mobile controller for ClipParty, wired to the
[room service](../clipparty-room-service). Next.js App Router, TypeScript,
Tailwind. No component library — everything here is hand-built to a
custom token system (see "Design" below).

## Setup

```bash
npm install
cp .env.local.example .env.local
```

Point `.env.local` at wherever the room service is running:

```
NEXT_PUBLIC_SERVER_URL=http://localhost:3001
```

Then:

```bash
npm run dev
```

You need the room service running too (see its README — `npm run
start:dev` there, with Redis up). Open `http://localhost:3000`.

## Pages

| Route | Who | What it does |
|---|---|---|
| `/` | Everyone | Host vs. join entry point. |
| `/host` | Host | Nickname + avatar, then `room:create` → redirects to `/tv/[code]`. |
| `/join` | Players | 5-digit code entry + nickname/avatar, then `room:join` → redirects to `/play/[code]`. |
| `/tv/[code]` | Host, on the big screen | Room code, player presence, now-playing clip, queue, host controls (advance/shuffle/start Laugh Battle/mark broken), round phases, results, scoreboard. |
| `/play/[code]` | Everyone, on their phone | Clip submission (always available, thumb-zone anchored), captioning during the caption phase, voting during the vote phase, own round score. |

## How the two surfaces stay in sync

Both `/tv/[code]` and `/play/[code]` reconnect into the room the same
way on mount: read `{ code, playerId, nickname, avatar }` from
`sessionStorage` (written by `/host` or `/join` right after the initial
`room:create` / `room:join`) and re-emit `room:join` with that
`playerId`. The server treats a matching `playerId` as a reconnect, not
a new join — so refreshing either page mid-game doesn't drop your seat
or lose your score. This is the same reconnect path the room service's
own test suite exercises.

Every other piece of state — presence, queue, round phase, captions,
votes, scoreboard — comes entirely from server broadcasts. Neither page
holds any authoritative state; they're both just rendering whatever the
server says happened. If the TV and a phone ever disagree about what
round it is, that's a server bug, not a sync bug, because there's only
one source of truth.

## Design

Brief: a party game whose whole identity is "point everyone's phone at
the TV and use a room code like tuning a channel." The token system
leans into that directly rather than defaulting to a generic dark-mode
SaaS look:

- **Color** — near-black background (`#0A0A10`) with three accents used
  for distinct meanings, not one blanket brand color: pink (`#FF3D81`,
  host/primary actions), cyan (`#35F0C8`, now-playing/live state),
  violet (`#7C5CFF`, structure/secondary). Amber for warnings.
- **Type** — Space Grotesk (display), Inter (body), IBM Plex Mono
  (room codes, timers, scores, provider labels) — the mono face is
  doing real work here, not just decoration, because room codes and
  countdowns are the things people actually stare at across a room.
- **Signature element** — the room code rendered as glowing individual
  digit tiles with a subtle scanline texture behind them
  (`RoomCodeBadge`), echoing an old channel-change overlay. It's the
  first thing anyone sees on the TV and the thing players are typing
  on their phones, so it earns being the one place the design takes a
  real swing.
- **Motion** — kept deliberately quiet: a soft pulse on the room code
  tiles, a docking animation when a player bubble appears, a linear
  countdown ring. `prefers-reduced-motion` is respected globally in
  `globals.css`.

## Video embeds

The now-playing panel on `/tv/[code]` renders real, controllable embeds
for two of the three providers, and an honest fallback for the third —
their capabilities genuinely aren't equivalent, so the UI doesn't
pretend they are:

- **YouTube Shorts** (`components/embeds/YouTubeEmbed.tsx`) — the real
  [IFrame Player API](https://developers.google.com/youtube/iframe_api_reference),
  loaded once per page via `lib/youtube-loader.ts`. Starts muted+autoplay
  (the one autoplay path every browser reliably allows without a user
  gesture) with a "🔇 Tap for sound" overlay — that tap is a real click,
  which satisfies the gesture requirement for unmuted playback, and most
  browsers remember a site's unmute choice for the rest of the tab
  session, so later clips often just play with sound automatically.
- **TikTok** (`components/embeds/TikTokEmbed.tsx`) — TikTok's own
  [Embed Player](https://developers.tiktok.com/doc/embed-player), a
  postMessage-controlled iframe (`tiktok.com/player/v1/{postId}`) with
  real play/pause/mute events, not just a static oEmbed blockquote. Same
  muted-autoplay + tap-to-unmute pattern as YouTube.
- **Instagram Reels** (`components/embeds/InstagramFallback.tsx`) — no
  fake embed here. Instagram has no autoplay, no playback control API,
  and its oEmbed needs a Meta developer app token this project doesn't
  have configured. The fallback is upfront about it: an "Open on
  Instagram ↗" link, styled to match the rest of the UI rather than
  looking broken.

Both real embeds need a provider-specific ID (a YouTube video ID, a
TikTok post ID) that the room service now extracts at submission time
and includes on each clip as `embedId` — see its README for the
extraction logic and test coverage. When a link can't be resolved to an
ID without following a redirect (a `vm.tiktok.com` short link, for
example), `ClipEmbed.tsx` falls back to the same "open externally"
pattern as Instagram rather than rendering a broken player.

## What's not built yet

- **No live playback verification.** The embed code follows both
  platforms' documented APIs precisely, and the room service's
  extraction logic is tested against real-shaped URLs (see its README),
  but this sandboxed environment can't reach youtube.com or tiktok.com
  to actually watch a video play. Confirm this yourself before trusting
  it in front of a room — specifically that autoplay actually starts
  muted, that the tap-for-sound button works, and that a clip actually
  renders rather than erroring for both providers.
- **No headless-browser testing** more generally. Everything here was
  verified by building (`next build` — zero type errors), serving the
  production build, and confirming every route returns 200 with the
  right initial content, plus a scripted cross-check that every socket
  event name the frontend emits/listens for has an exact match in the
  server's `@SubscribeMessage`/`.emit()` calls. Actual click-through
  interaction in a real browser hasn't been exercised in this
  environment.
- **Casual Mode reactions** (emoji overlay) — not built, mentioned as
  a future item in the room service README too.
