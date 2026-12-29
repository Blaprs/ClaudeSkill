# Architecture

## Contents
- Three layers
- The loop
- Determinism
- Events
- Replays and ghosts
- Input
- Saves
- Failing safely
- File layout
- Choosing the technology

## Three layers

| Layer | Holds | Must not |
|---|---|---|
| `sim` | positions, rules, scoring, level generation, bots | touch the DOM, canvas, audio, clock, `Math.random()`, network |
| `view` | drawing, sound, particles, camera, HUD | change anything in `sim` |
| `app` | menus, saves, input mapping, network | contain rules |

`sim` then runs in Node for tests, on a server for score checks, and twice at once for ghosts. Load it in the browser with a plain script tag that attaches to `globalThis`, and in Node with `import './sim.js'`. No build step is needed until there is a reason for one.

## The loop

Fixed steps for the rules, whatever the screen does for the picture, and blending between the last two states so 144 Hz screens look smooth:

```js
const dt = Math.min(.1, (now - last) / 1000); last = now;      // a background tab must not cause a huge catch-up
acc += dt; let n = 0;
while (acc >= DT && n++ < 6) { acc -= DT; step(DT); }
if (n > 6) acc = 0;                                            // slow device: drop time rather than spiral
draw(acc / DT, dt);                                            // x = lerp(prev.x, cur.x, alpha)
```

- 60 steps a second suits most games; use 120 for fast cars, thin walls and precise jumps.
- Keep `px, py, ph` (previous state) on everything that moves. Blend angles with wrapping.
- After a teleport, respawn or restart, set previous = current and snap the camera, or things streak across the screen.
- Smooth values with `a + (b - a) * (1 - Math.exp(-rate * dt))`. The common `a += (b - a) * 0.1` runs faster on faster screens.
- Slow motion scales time before the accumulator. Hit-stop holds the accumulator still for 40 to 120 ms while drawing goes on.
- Reset `last` and `acc` when the tab comes back.

## Determinism

Same seed and same inputs must give the same run, on every device. To get it:

- Use a seeded generator (`mulberry32` in `kit.js`) with a separate stream per purpose, for example `rng(hash(seed + '/gems'))`. Then adding a cosmetic roll doesn't change the level. Use `Math.random()` only for looks.
- Browsers may differ in the last digit of `sin`, `cos`, `atan2`, `exp` and `pow`. Round the whole state every step, `Math.round(v * 8192) / 8192`, so those differences almost never grow. It is not a mathematical guarantee, so let the server's own replay decide a score rather than comparing for exact equality.
- Step in a fixed order. Don't depend on the order of things added asynchronously.
- No wall clock, no frame time, no screen size in the rules.
- Player settings that change handling (sensitivity, assist) are applied to the *inputs* before they are recorded, or stored with the replay.

**Version the rules.** Give the physics a number, store it with every replay, and keep the old branch when you change the handling, or accept that old replays and ghosts are retired. Changing one constant silently breaks every stored run.

## Events

The rules push small events, `{ k: 'hit', v: 340 }`, and the view reacts. This keeps juice out of the rules, lets a bot run silently, and makes co-op simple because events are what you send.

```js
const ev = run.ev; run.ev = []; for (const e of ev) react(e);
```

## Replays and ghosts

- Buttons as bits, one byte per tick, run-length packed, base64url. A minute of play is around 1 KB, short enough for a link.
- A ghost is a second `sim` fed the recorded inputs beside yours. No separate ghost format needed.
- Hundreds of runs at once: re-simulate each once, a few milliseconds per frame, keep a compact path, draw with instancing.
- Pre-computed levels: if generating one is slow because a bot must check it, store the *result of the search* (which variants worked), not the level.
- Fade the ghost out when it overlaps the player, or it hides the road.

## Input

Every device ends up as the same few flags: `left right gas brake slide`, or an axis plus buttons.

- Use `e.code`, not `e.key`, so WASD is a position and works on other keyboard layouts. Show key names through `navigator.keyboard.getLayoutMap()` where it exists.
- Ignore keys while an input box has focus, and don't `preventDefault` on Space when a button has focus.
- Release everything on `blur`, `pagehide`, `visibilitychange` and `orientationchange`. Stuck keys are the most common "the controls are broken" report.
- Buffer presses that arrive slightly early (see `feel.md`).
- An analog stick into on/off rules: accumulate the tilt and pulse the button, so half tilt steers half the time.
- Switch the on-screen prompts when the player switches device.
- Let players rebind keys once the game has more than four buttons.

## Saves

- One namespaced key, or a small prefix. Read with a default, write inside `try`.
- Put a version number in the save, and *merge* loaded data over fresh defaults so new fields exist: `{ ...fresh(), ...saved }`, nested objects too.
- Clamp and check everything on load. People edit saves, and old versions leave surprises.
- Save on change and again on `pagehide`. `beforeunload` is unreliable on phones.
- **Syncing two devices:** write one `merge(a, b)` that only ever keeps the better or newer value (union of days played, higher score, larger count, latest setting). Then syncing in any order, any number of times, never loses progress. "Last write wins" on the whole save will eventually wipe someone.

## Failing safely

- Wrap the frame in `try/catch`, report the first error, and keep going. One broken particle shouldn't freeze the game.
- If errors repeat for 30 frames, switch to simple graphics.
- Leave a note in storage when heavy play starts and clear it after a second of good frames. If the next visit finds the note, the page locked up last time, so start in simple graphics and say so.
- Handle `webglcontextlost` (call `preventDefault`) and `webglcontextrestored` (rebuild textures and buffers).
- WebGL missing: say so in plain words with something to try.
- Load fonts with a timeout; draw with a fallback if they are late.
- Show a loading screen with a message if a script fails to arrive, plus a reload button.

## File layout

Small: `index.html`, `kit.js`, `sim.js`, `main.js`, `test.mjs`. Split when a file passes roughly 1,000 lines: `sound.js`, `world.js`, `ui.js`, `net.js`, `levels.js`.

Expose a small `window.__game` handle (start, state, fast-forward). It costs nothing and makes automatic playtests and live tuning possible.

## Choosing the technology

| Choose | When |
|---|---|
| Canvas 2D | 2D up to a few hundred sprites, pixel art, quick to load |
| Three.js | 3D in the browser, instant to share |
| Raw WebGL2 on top of canvas | 2D that needs real lighting or blur |
| Godot | Bigger 2D or 3D projects, a visual editor, desktop release as a goal, web as well |
| Roblox | The audience is already there, or multiplayer without running servers |

Ask what they have installed and where friends will play. A link that opens instantly beats a better engine nobody downloads.
