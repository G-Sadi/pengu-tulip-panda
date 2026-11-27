# Panda & Penguin Birthday Storybook

A cozy, mobile-first interactive birthday wishing web app starring animated inline SVG Panda & Penguin characters, a suspenseful 5.5-second animated November calendar search, interactive birthday cake candles, a gift-box modal letter, HTML5 Canvas fireworks/confetti/balloons, and synthesized Web Audio music.

## Features

- **Stage 1 — Interactive Name Input:** Peeking Panda & Penguin characters react curiously as you enter the birthday star's name.
- **Stage 2 — November Date Picker:** Month locked to November (`1–30`) with both numeric input and 1-tap date chips.
- **Stage 3 — 5.5s Animated November Calendar Search:** Panda & Penguin flank a 30-day November calendar grid while a glowing spotlight hops briskly, slows dramatically in the final 1.5s, and locks onto the target birthday square with golden-pink neon glow and chime ticks.
- **Stage 4 — Grand Birthday Celebration:**
  - Kinetic typography reveal (`Happy Birthday [Name]!`)
  - 60fps HTML5 Canvas confetti cannons, fireworks, and floating pastel balloons
  - Interactive SVG Birthday Cake with flickering flames, smoke puffs, and mega-fireworks when blown out
  - Gift Box Surprise opening a native accessible `<dialog>` birthday wish card
  - Pure Web Audio API Music-Box *"Happy Birthday"* melody + SFX with Sound On/Off toggle
  - Instant shareable URLs via query params (e.g. `?name=Tamuni&day=27`) and **Replay Magic**

## Development

```bash
npm install
npm run dev
npm run build
```

Configured with `base: './'` in `vite.config.ts` for effortless GitHub Pages deployment.
