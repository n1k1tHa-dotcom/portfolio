# Naga Nikitha Sanaka — portfolio

A single-page, scroll-driven portfolio: a moonlit lake at the top, then a
hyperspace tunnel whose walls are her media. Gold spark dust follows the cursor.
Portfolio - https://n1k1tha-dotcom.github.io/portfolio/

## Run it

```sh
bun install
bun run dev        # http://localhost:5173
bun run build      # dist/client (assets) + dist/portfolio/index.js (Worker)
bun run typecheck
bun test
```

## The background video

The hero uses `/media/moon-lake.webm` (or `.mp4`) when that file exists, and the
painted plate `/media/moon-lake.jpg` until then. To use the original video, drop
it in `public/media/` with one of those names — no code change. Keep the poster
`moon-lake.jpg` in place so the first frame is instant.

## Where things live

- `src/data/site.ts` — every word on the site: bio, projects, skills, flight log,
  achievements, links. Nothing is invented; entries she has not supplied are
  marked `placeholder` and shown as such.
- `src/three/tunnel.ts` — the tunnel. Rings of eight panels face the camera and
  recycle behind it; scroll moves the camera with inertia, camera speed drives
  the warp (panel stretch, FOV, bloom, chromatic aberration, dust streaks).
  Bloom and the gold grade are a two-pass post chain.
- `src/app/lib/textures.ts` — the wall tiles, painted on canvases (projects,
  portrait, events, one marked media slot).
- `src/app/lib/portrait.ts` — keys the white studio background off the portrait
  at load time and crops to the subject.
- `src/app/components/SparkCursor.tsx` — gold dot, lagging ring and a pooled
  spark canvas (300 particles, petals, bursts).
- `src/app/sections/Journey.tsx` — the sticky stage and the six stations.
- `src/styles.css` — tokens, type and layout. Gold on deep navy, Cormorant
  Garamond for display, Inter for body, JetBrains Mono for labels.

## Behaviour

- The hero is pinned while the page scrolls: the moon blooms, the plate fades and
  the tunnel resolves underneath.
- Six stations (About, Projects, Skills, Experience, Achievements, Contact) open
  as the camera slows; the walls dim behind them. The right-hand rail jumps
  between stations with a warp pulse.
- Wall panels glow and lean on hover; clicking a project panel opens its case
  study. Project cards open the same dialog.
- Type `warp` anywhere for maximum warp. Sound is generated with WebAudio and is
  off until **SOUND OFF** is pressed.
- `prefers-reduced-motion` (or **FX FULL**) stops the tunnel, the sparks and the
  scroll effects; the stations still work.
- Credits: Three.js (MIT), Cormorant Garamond / Inter / JetBrains Mono (SIL OFL).

## Deploy with Freebuff Sites

`deploy.json` points at the build output. After `bun run build`, deploy with the
`sites_deploy` tool from this directory.
