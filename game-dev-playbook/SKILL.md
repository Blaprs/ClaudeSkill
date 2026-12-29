---
name: game-dev-playbook
description: How to design, build, tune, test and ship small games that people want to replay, distilled from about a dozen real browser games (racing and drifting, flying, dungeon crawler, roguelike, idle, boss fights, simulators, daily challenges). Use it whenever someone wants to make, change, fix, balance or publish a game, or asks for game ideas, even if they only say "make it more fun", "the controls feel off", "it lags on my phone", "add a leaderboard", "add multiplayer", "add a tutorial" or "recreate this game I saw". Covers HTML5 canvas and Three.js in depth, plus Godot web export and Roblox basics, and includes a tested starter project and a script that playtests a game in a real browser.
---

# Game dev playbook

Most first versions of a game fail the same few ways: the speed is wrong, the player doesn't know what to do, it looks generic, it stutters on phones, or it is a tech demo with nothing to chase. This playbook is mostly about avoiding those, because the code itself is rarely the hard part.

## How to work

**1. Pin down four things before writing code.** Ask only what you can't infer, in one go:
- **The verb.** What does the player do every second, and why is that fun with no score at all?
- **The look.** Ask for a reference (a game, a clip, a screenshot). "Cartoony", "realistic" and "cool" mean different things to different people, and a wrong guess here is the most common reason a finished game gets thrown away and restarted. Take the mood, palette and camera from a reference, never its characters, names, logos or assets.
- **The shape.** Short score run, daily challenge, endless, story, idle, sandbox. Don't add a daily mode or leaderboard to a toy or simulator just because it worked elsewhere.
- **The devices.** Assume phone and computer both, unless told otherwise.

If the person already gave a clear brief, skip the questions and build.

**2. Make the smallest version that proves the fun.** One level, one enemy, one car. Copy `assets/starter/` when the game is a browser game; it already has the loop, input, sound, saves, replays, ghosts and tests working. Get to something playable fast and let them try it. Everything after that is guided by what they say when they play.

**3. Tune the feel before adding content.** Ten levels of bad movement is a bad game. Put every number you might tune in one object. See `references/feel.md`.

**4. Test it yourself, then hand it over.** Run the headless rules test and `scripts/playtest.mjs`, look at the screenshots, fix what you see. See `references/testing.md`.

**5. Change what they asked for, then stop.** When feedback comes back, work out the cause behind the words (table below), fix that, and don't redesign things they didn't mention.

## What feedback usually means

| They say | Usually the real cause | Try first |
|---|---|---|
| "It's too fast" | The camera is too close, or steering is too twitchy for the speed | Pull the camera back, add look-ahead, cut turn rate at speed; then lower top speed by 15 to 25%, not half |
| "Now it's too slow" | Overcorrected, or low acceleration | Raise acceleration before top speed. Add wind, field-of-view kick, camera shake, speed lines |
| "It's too hard" or "it's like ice" | The game demands skill before it teaches it | Add an invisible assist (auto countersteer, coyote time, aim help) before lowering the difficulty |
| "It's boring" | Nothing to decide, or the reward comes too late | Add a risk that pays (closer to the wall scores more), shorten the time to the first reward |
| "I didn't know what to do" | Icons without words, or a system explained in a menu | Label buttons, teach by doing, one thing at a time |
| "The tutorial is too long" | It explains instead of letting them play | Under two minutes, skippable from the first second, teach the rest when it comes up |
| "It looks bad" or "too AI" | Default materials, flat light, everything the same size and saturation | Pick a style and a five-colour palette, fix lighting first. `references/graphics.md` |
| "It lags" | Too many draw calls, too many pixels, or garbage each frame | Measure first. `references/graphics.md`, performance section |
| "The waiting is annoying" | A cooldown over about 10 seconds on something fun | Cut it hard. Fun buttons should be ready again before the player forgets them |
| "I hit a ceiling" | The scoring has a hard cap from the clock or a capped multiplier | Let a good run earn extra time, or keep the multiplier growing slowly |

## Rules that kept paying off

- **Keep rules and picture apart.** One file holds the rules, steps at a fixed rate, and never touches the screen, the clock or `Math.random()`. Replays, ghosts, cheat checks, bots and fair daily levels all come from that one habit. `references/architecture.md`
- **Generated levels must be proven beatable** by a simple bot before a player sees them.
- **Restart in under a second**, with one key or tap, from anywhere. People replay what is quick to retry.
- **Losing should cost progress, not end the fun.** A crash that banks your points and ends the combo beats one that ends the run.
- **Every action gets an answer** in the same frame: a sound, a movement and a visual, sized to how much it mattered.
- **Wrap anything that can be missing** (storage, audio, WebGL, vibration, fullscreen, network) so its failure never stops the game.
- **Never trust the browser with a score.** Send the inputs and replay them on the server. `references/online.md`
- **Performance is a feature.** Test on a phone-sized screen from the first version.

## Reference files

Read the one that fits the task; don't load them all.

| File | Read it when |
|---|---|
| `references/design.md` | Choosing or judging an idea, scoring, difficulty, progression, tutorials, daily games, economy |
| `references/architecture.md` | Starting a project, the game loop, determinism, input, saves, replays, crash safety |
| `references/feel.md` | Movement, driving and drifting, jumping, flying, combat, cameras, juice. Has working numbers |
| `references/genres.md` | Building a specific kind: racer, flyer, dungeon crawler, wave survival, boss fights, idle, simulator, open city |
| `references/graphics.md` | Art direction, Three.js, 2D and pixel art, making things look good without assets, frame rate |
| `references/audio.md` | Sound effects, engines, music, all made in code |
| `references/mobile.md` | Touch controls, iPhone quirks, safe areas, controllers, screen rotation |
| `references/online.md` | Leaderboards, anti-cheat, ghosts, accounts, co-op, chat and safety |
| `references/testing.md` | Bots, playtests, screenshots, crash reports, what to check before handing over |
| `references/shipping.md` | Hosting, game portals, app stores, Godot web export, Roblox, naming, promo videos, making money |

## Bundled files

- `assets/starter/`: a small complete game (top-down sliding car, daily level, ghost of your best run, touch, keyboard and controller). Copy the folder, rename it, replace `sim.js` and the drawing. `kit.js` is meant to be reused as is. It runs by double-clicking `index.html`, with no build step and no libraries. Change its look and name completely: it is scaffolding, not a style to keep.
- `assets/starter/test.mjs`: `node test.mjs` plays 30 levels in about a second and checks that they are winnable, fair, repeatable and hard to break. Extend it with every rule you add.
- `scripts/playtest.mjs`: `node scripts/playtest.mjs path/to/index.html --start "#go"` opens the game at phone, sideways phone and desktop sizes, plays, lists errors and layout problems, and saves screenshots to look at.

## Where this comes from

The numbers and lessons on browser games, feel, sound, testing and leaderboards come from real projects and from what players said about them. The Roblox notes and some of the store notes are general knowledge, marked as such in their files. Treat every number as a starting point to tune from, and check current docs for anything about a store, portal, price or library version.
