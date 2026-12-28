# ARC

A one-screen arcade game. You are a single glowing arc orbiting a white core in the dark.
Everything that comes at you bounces off the arc, and the debris kills whatever it hits on the way out.

No images, no libraries, no build step, no accounts. Four scripts and one stylesheet.

## Run it

Open `index.html` in a browser. That is the whole install.

To put it online, drag the folder into a GitHub repo and turn on GitHub Pages, or run
`vercel` in the folder. Nothing needs to be built or compiled.

## Controls

- Move the mouse, or drag a thumb, and the arc turns to face the pointer.
- Click, tap, or press space to SURGE: the arc widens for a moment. It has a cooldown,
  shown as the bar at the bottom of the screen.

## Rules

- A shard that hits the arc is deflected outward and becomes debris. Debris that hits another
  shard kills it and adds to your combo.
- You have three lives. Every shard that reaches the core takes one.
- Waves never stop. Every wave adds shards and speed. Splitters appear from wave 3 and break
  into two when deflected. Sparks appear from wave 5 and steer toward the core.
- Score is 10 plus your combo per deflect, and 25 plus combo times three per chain kill.
  A chain of three or more drops a moment of slow motion.

## The files

| File | What it does |
| --- | --- |
| `index.html` | The page: canvas, HUD, start and game-over screen. |
| `style.css` | All the layout and type. Dark, one accent colour. |
| `engine.js` | Canvas sizing, pointer input, particles, screen shake, the glow helper. |
| `draw.js` | Every pixel you see: arena, enemies, trails, the arc, the core, the wave banner. |
| `game.js` | State, waves, spawning, deflect and chain scoring, the HUD, game over. |
| `loop.js` | The clock: physics, collisions, the wave director, the frame loop. |

Scripts load in that order, so `engine.js` first and `loop.js` last.

## Numbers worth playing with

All in `game.js` and `loop.js`:

- `ARC.base` (0.34) is how wide the arc is, in radians of half-angle. Bigger is easier.
- `CD` (2.2) is the surge cooldown in seconds.
- `queue` in `nextWave()` is how many shards a wave sends.
- `sp` in `spawn()` is enemy speed; it already scales with the wave number.
- `hp` starts at 3.

## Honest note

The concept, the design and this code were built with AI assistance (Claude, through Instinct),
working from my direction. I typed it in, ran it, and changed what I wanted changed. It is not
presented as hand-written code.
