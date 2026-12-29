# Testing

## Contents
- Before handing over
- Headless rules tests
- Bots
- Browser playtest
- When to playtest
- Live errors
- Fixing without breaking

## Before handing over

1. `node test.mjs` passes.
2. `node scripts/playtest.mjs index.html --start "#go"` shows no errors.
3. **Look at the screenshots.** Phone, sideways phone, desktop. Is the player visible? Is any text cut off or covered? Would a stranger know what to do?
4. Check the thing that was asked for, specifically, in a screenshot or a number.
5. Say honestly what wasn't tested: real phones, real sound, how it *feels*. Automatic checks can't judge fun, so tell the person what to try and what to notice.

Screenshots from a test machine use software rendering. Use them for layout, never to judge speed.

## Headless rules tests

Because the rules don't touch the screen, thousands of steps run in milliseconds. Worth checking in nearly every game:

- **Winnable:** a decent bot finishes every level in the next batch.
- **Fair:** the spread of bot scores between levels is small.
- **Repeatable:** replaying the inputs gives exactly the same score and position.
- **Unbreakable:** random button mashing never gets out of bounds, stuck or `NaN`.
- **Not cheesable:** idling, circling and hugging a wall score far below real play.
- **Fits the budget:** a full run simulates in a few milliseconds, or the server check will be expensive.
- **Economy:** print the time to afford each upgrade.
- **Old saves and replays** still load.

## Bots

A simple bot is one of the best things you can write. It checks levels, sets target times, plays behind the menu, tests balance and films trailers.

- Steer toward a point ahead on the line, slow for the sharpest bend in view, jump when the ground ends.
- Try a few personalities (cautious, normal, daring) and take the best. One fixed bot fails levels a person could do.
- Give up after a time limit. If a level fails, rebuild only the bad part, and start fresh after about 30 tries.
- After fixing one part, check the whole level again; neighbours affect each other.
- A bot isn't a player. It proves a level is possible, not that it is fun or readable.

## Browser playtest

`scripts/playtest.mjs` starts a small server, opens the page at three sizes, presses start, plays, and reports script errors, missing files, buttons off the screen, covered or too small, and sideways scrolling.

- It fast-forwards through `window.__game.fast(seconds)` if the page has it, otherwise it holds keys: `--keys "KeyW,Space"`.
- For anything specific, write a short Playwright script: hold real keys, send two touches at once, blur the window mid-press, resize, reload during a run, block storage.
- In test pages, expose a way to draw one frame on demand, so screenshots are repeatable.

## When to playtest

- After changes to handling, enemies, scoring, levels or controls: yes, a real session, about 5 to 10 minutes at most. Longer finds little more.
- After text, colours or menus: a screenshot is enough.
- Ask the person how much testing they want if they have a view, and stick to it.

People watch better than they describe. Ask them to try one thing and say what happened, or to send a screen recording. Watch for where they hesitate.

## Live errors

- Report the first few errors per visit with `sendBeacon`: message, file and line, which screen, version, browser. No personal data.
- Include a version number in the page and in every report.
- Cap reports per visit, or one broken loop sends thousands.
- Read them after each release, sorted by how many people were hit.

## Fixing without breaking

- Reproduce first. If you can't, add a report and say so instead of guessing.
- Find the cause, not the symptom. "It sometimes gets stuck on" is nearly always input release.
- After a fix, add a check for it to `test.mjs`.
- For big changes to a live game, publish a separate copy, let the owner (or the players) compare, then switch. Keep the old version for a quick way back.
- Don't change handling and scoring in the same update; you won't know which one people disliked.
- Release when you're around for the next hour, not just before the daily change.
