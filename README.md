# ARC

A one-screen arcade game. You are a single glowing arc orbiting a white core in the dark.
Everything that comes at you bounces off the arc, and the debris kills whatever it hits on the way out.

No images, no libraries, no build step, no accounts. Three scripts and one stylesheet.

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
- Waves never stop, and each one is written out by hand. Splitters first appear in wave 4 and
  break into two when deflected. Sparks first appear in wave 6 and steer toward the core.
- Score is 10 plus your combo per deflect, and 25 plus combo times three per chain kill.
  A chain of three or more drops a moment of slow motion.

## The files

| File | What it does |
| --- | --- |
| `index.html` | The page: canvas, HUD, start and game-over screen. |
| `style.css` | All the layout and type. Dark, one accent colour. |
| `paint.js` | Canvas sizing, the arena, threats, trails, the arc, the core, the wave banner, particles. |
| `play.js` | The rules: the wave table, spawning, bouncing, scoring, and the physics of a frame. |
| `game.js` | The run: state, the HUD, the frame clock, input, start and game over. |

Scripts load in that order: `paint.js`, `play.js`, `game.js`.

## Numbers worth playing with

The waves are a table, `WAVES`, at the top of `play.js`: twelve hand-written rows. Each row says
how many threats arrive (`count`), how they are split between shards, splitters and sparks, the
gap in seconds between two arrivals, the speed in pixels per second on a 720px arena, and `cone`,
the half-width in radians of the slice of sky they come from, centred on the top. `cone: Math.PI`
means they can come from anywhere.

Past wave twelve, `planFor()` keeps the last row and adds two threats, a little speed and a
shorter gap each wave, so the table stays readable and the game still never ends.

The rest of the knobs, all in `game.js`:

- `SHIELD_BASE_HALF` (0.62) is how wide the arc is, in radians of half-angle. Bigger is easier.
- `SURGE_COOLDOWN` (2.2) is the surge cooldown in seconds. A surge widens the arc to
  `SURGE_WIDTH` (1.3) for `SURGE_SECONDS` (0.22).
- `lives` starts at 3.

## Honest note

The concept, the design and this code were built with AI assistance (Claude, through Instinct),
working from my direction. I typed it in, ran it, and changed what I wanted changed. It is not
presented as hand-written code.
