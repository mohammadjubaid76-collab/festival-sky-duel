# Solstice Gust

An original **Winter & Harvest Festival Lantern and Wind Runner** built strictly from scratch for Round 2 of the **Festival-Based Game Development Challenge** (Unstop Igniters Club, theme window starting 27 December 2026 at 8:00 AM IST).

Guide a luminous brass-and-paper festival lantern across a twilight alpine valley glowing with undulating aurora ribbons, snow-dusted pines, golden harvest terraces, and warm river reflections. Surf shimmering silver wind currents, thread hanging cedar toran gates for clean harmony combos, gather golden grain sparks and honey embers, and ignite **Solstice Surge** to melt straight through winter snow squalls.

- **Live URL**: https://ais-pre-ircrsy3vjj4s7r32vqk2x5-993705814891.asia-east1.run.app

---

## Originality & Fresh Build Guarantee

- **Zero external sprites, images, fonts, audio files, or game engines.**
- **100% Procedural HTML5 Canvas Rendering**: Every sky gradient, undulating aurora ribbon, alpine ridge, snow-dusted pine, cedar toran gate, brass lantern rib, frost vortex, shimmering river reflection, snowflake, and ember burst is drawn directly with custom Canvas 2D geometry, gradients, and lighting.
- **100% Synthesized Web Audio API**: Crystalline celesta chimes, warm bronze gate bells, filtered wind-current swells, hearth surge chords, and icy impact pings are generated in real time using browser oscillators and noise buffers.

---

## Festival Theme & World

**Solstice Gust** celebrates winter solstice and harvest hearth traditions where communities release glowing lanterns above snow-rimmed valleys to invite warmth back for the new season.

As your run progresses, the sky smoothly cycles through three hand-crafted winter atmospheres:
1. **Alpenglow Dusk** — slate violet zenith fading into rose-amber peaks.
2. **Aurora Night** — deep midnight navy illuminated by rippling emerald-and-teal borealis curtains.
3. **Harvest Dawn** — crisp glacial blue softening into warm golden wheat horizon light.

Below, a tranquil river mirrors your lantern's real-time warmth directly across the water surface.

---

## Core Mechanics

- **Lantern Flame (Vitality)**: Your lantern carries 3 brass flame pips (`Flame`) plus an optional **Hearth Halo** shield charm. Losing all flames ends the run; touching snow squalls or frost silhouettes chills a flame and triggers brief invulnerability plus a micro-shake.
- **Cedar Toran Gates**: Paired timber-and-frost arches scroll steadily toward you. Passing cleanly between the glowing brass finials builds your **Harmony Combo**; threading the dead center awards a **Center Thread** bonus ring and higher chime chord.
- **Wind-Stream Surfing**: Shimmering translucent wind ribbons sweep horizontally through the valley. Entering a stream boosts your pace, gently pulls nearby harvest sparks into your slipstream, and refills your **Surge Meter**.
- **Collectibles**:
  - **Harvest Spark** (`+80` base): Golden grain orb that builds combo & Surge energy.
  - **Honey Ember** (`+130` base): Warm amber ember worth extra Surge charge.
  - **Hearth Halo**: Protective crystal-gold ward absorbing one frost hit.
- **Solstice Surge**: At 100% Surge charge, your lantern flares saffron-gold for `6.5` seconds (`×2` score multiplier). While surging, colliding with **Snow Squalls** or **Winter Moths** melts/disperses them for bonus points and celebratory ember showers.
- **Escalating Distance Tiers**: Every `350m` raises the valley tier, subtly increasing scroll speed, wind frequency, and gate variety while keeping every passage fair and readable.

---

## Controls

| Action | Keyboard | Mouse / Touch |
| --- | --- | --- |
| Guide Lantern | `Arrow Keys` or `W` `A` `S` `D` | Press & drag anywhere in the sky |
| Pause / Resume | `P` or `Esc` | Pause button (top right) |
| Mute / Unmute Audio | `M` | Audio button (top right) |
| Start / Instant Restart | `Enter` or `Space` | **Begin Flight** / **Fly Again** |

*Mobile note*: Touch input applies a gentle horizontal lead offset so your lantern stays clearly visible ahead of your thumb.

---

## Architecture

```
src/
├── App.tsx                       # Full-viewport HiDPI Canvas host, input wiring, loop
├── index.css                     # Tailwind v4 setup, viewport lock, font utilities
├── components/
│   ├── ValleyHud.tsx             # Minimal Score, Combo, Surge bar, Distance, Wind & Controls
│   └── ValleyScreens.tsx         # Title, Pause, and Run Summary overlays
└── game/
    ├── worldTypes.ts             # Clean TypeScript state and entity contracts
    ├── solsticePalette.ts        # Winter sky palettes, harmonic notes, tuning constants
    ├── solsticeAudio.ts          # Procedural Web Audio API chime, bell & wind synthesizer
    ├── valleySimulation.ts       # Fixed-clamp physics, spawners, collisions & localStorage
    └── valleyRenderer.ts         # Layered Canvas 2D renderer (aurora, parallax, water glow)
```

---

## Local Setup

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Type-check
npm run lint

# Build production bundle (dist/)
npm run build

# Preview production build
npm run preview
```

---

## Docker Setup

Run **Solstice Gust** inside a lightweight multi-stage Nginx container (`node:22-alpine` → `nginx:1.27-alpine`).

### Using Docker Compose
```bash
docker compose up --build
```
Then open `http://localhost:8080` in your browser.

### Using Docker CLI
```bash
# Build image
docker build -t solstice-gust .

# Run container
docker run -d --name solstice-gust -p 8080:80 solstice-gust

# Stop & remove container
docker rm -f solstice-gust
```

---

## License

Released under the [MIT License](./LICENSE).
