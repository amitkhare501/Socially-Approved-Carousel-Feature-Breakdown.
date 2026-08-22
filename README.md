# Socially Approved Carousel

A full-stack UGC video carousel in the spirit of the Socially Approved strip on fitness storefronts like [driptrip.in](https://driptrip.in/). The outer strip can hold 36 clips without keeping 36 players alive. Clicking a clip opens an inner modal that shows three videos at a time, with playback controls, likes, comments, and sharing.

## Tech stack

- **Next.js 16** (App Router) + **TypeScript** + **React 19**
- **Tailwind CSS v4** + **shadcn/ui** for buttons, dialogs, inputs, and toasts
- **Route Handlers** for dummy APIs: `GET /videos`, `POST /like`, `POST /share`, `POST /comment`
- Native **IntersectionObserver**, **scroll-snap**, and **pointer swipe** — no carousel library

Videos are never hardcoded in the UI. The frontend loads metadata from `GET /videos`, which reads `src/data/videos.json` and keeps like/share/comment counts in memory.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:43122](http://localhost:43122).

## What to try

1. Scroll the outer strip. Only clips near the viewport get a `<video>` element (capped at 8). The rest are posters.
2. Click a clip. The inner modal shows previous / current / next. Center plays; neighbors stay paused.
3. Use play/pause, mute, the progress bar, arrow keys, or swipe.
4. Like, share (copy link / WhatsApp / X / Facebook / LinkedIn), and comment — all hit the dummy APIs.
5. Deep-link with `?v=vid-01` to open that clip.

## API

| Method | Path | Body | Result |
| --- | --- | --- | --- |
| `GET` | `/videos?userId=` | — | Catalog with titles, posters, URLs, likes, shares, comments |
| `POST` | `/like` | `{ videoId, userId }` | Toggle like, return count |
| `POST` | `/share` | `{ videoId, platform, userId }` | Increment share count |
| `POST` | `/comment` | `{ videoId, author, text }` | Append a comment |

Like identity is `userId` from `localStorage`, falling back to the request IP.

## Performance choices

- Outer DOM can list all 36 cards; **active `<video>` nodes stay around 8** in the strip and **3** in the modal.
- Opening the modal unloads outer players so the decoder budget stays small.
- `preload="metadata"` until a clip is in the active window, then play. Leaving the window removes `src`.
- Out-of-view videos pause. The center clip auto-advances when it ends.
