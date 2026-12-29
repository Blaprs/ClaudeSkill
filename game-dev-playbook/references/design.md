# Design

## Contents
- Choosing the idea
- The core loop
- Scoring that can't be cheesed
- Difficulty
- Daily games
- Teaching the player
- Clarity
- Progression, loot and shops
- Session flow

## Choosing the idea

Offer three to five ideas, each as one sentence that names the verb and the twist, and say which you would pick and why. Judge them on:

- **Can you see the fun in a five-second clip?** This decides whether anybody ever tries it. If it needs explaining, it won't spread.
- **Is the verb fun with no goal?** Sliding a car, grazing the ground in a plane and revving an engine pass. "Manage the drop checklist" doesn't, however interesting the subject.
- **Is there a reason to go again?** "I could have taken that corner better" is the strongest one there is.
- **Has it been done?** Search before building. A crowded idea needs a real twist: a different setting is not one, a different verb is.

Personal passion helps a game get finished, but it doesn't make the subject fun to play. When someone's hobby is the theme, look for the part of it that is thrilling in ten seconds rather than the part that is realistic.

Turning an existing game into something new: keep the feeling, change the noun and the verb around it. A rooftop runner with cars instead of people became its own game once the city, the momentum system and the rival were redesigned around cars. Copying a game's characters, name, maps or art is off the table.

## The core loop

Write these four lines before coding. If one is weak, fix the design first:

1. **Every second:** steer, aim, dodge, time.
2. **Every ten seconds:** a small win or loss (a corner nailed, a combo kept, a chest).
3. **Every run:** a result you can beat, with a number that shows how close you were.
4. **Every day or week:** a reason to come back (new level, unlock, a friend's score).

A good game has one resource that pulls two ways. Examples that worked:
- Driving close to the wall pays up to 3x, and touching it hard costs the multiplier.
- Flying lower pays more, and the ground is lower.
- Tucking in behind a truck saves fuel and charges a slingshot, but the truck is slow.
- The wheel steers the ship, but nobody fires the guns while you hold it.

## Scoring that can't be cheesed

Players find the boring winning strategy within a day. Before shipping, ask "what is the dumbest way to score?" and test it with a bot. Common ones and their fixes:

| Exploit | Fix |
|---|---|
| Circling on one spot forever | Remember positions for the last four seconds; if they all fit in a small circle, pay 20% and drain the combo |
| Never taking a risk | Make the safe line pay the minimum, and pay risk on a curve |
| Rubbing the wall for the "close" bonus | Touching pays less than nearly touching |
| Farming one easy target | Diminishing returns, or pay each spot once per lap |
| Restarting until the luck is good | Same seed for everybody |

**Multipliers.** A combo that climbs every 1.6 seconds and tops out at x8 feels great but flattens the top of the board. Let it keep creeping (x8 to x12, one step every five seconds) so the best players still have somewhere to go.

**The clock.** With a fixed 60 seconds, everybody good ends up within a few percent. *Overtime* solved it: when time runs out, the run continues for as long as the current combo survives, and the allowed gap between tricks keeps shrinking (1.5 seconds, multiplied by e^(-t/20)). It ends itself, it is thrilling to watch, and the ceiling is gone.

**Mistakes.** Give two seconds to restart a combo, three after a spin. A hard hit costs two multiplier steps, a slam halves it, a light tap is free. Bank the points when a combo ends instead of deleting them. Losing points a player already earned feels like theft; losing the chance of more feels fair.

**Penalise the right thing.** If players complain about a harsh punishment, check that the punished thing is clearly their fault and visible on screen.

## Difficulty

- Aim to have a first-timer finish their first run and feel they nearly did well.
- Prefer *assists* to *easy mode*. A hidden helper that catches the worst mistakes keeps the pride. Put it on by default on touch, optional elsewhere.
- Ramp one thing at a time: speed, then density, then a new kind of threat.
- In waves, grow enemy health faster than damage. A working curve for a 20-wave run: health x (1 + 0.32w + 0.015w²), damage x (1 + 0.09w), speed capped at +35%, where w is wave minus one.
- New enemy types on waves 2, 3, 5, 7 and 9 kept a 20-wave run fresh. Introduce each alone.
- During a boss, slow ordinary spawns to less than half. A boss buried in small fry isn't a boss fight.
- Set targets (gold time, rival pace) from a bot's run, then loosen: 4% slower than the bot's best for the rival, 15% for the time limit.

## Daily games

One level a day, the same for everyone, with a leaderboard. It suits short skill games with instant retry. It does not suit toys, simulators, stories or idle games.

What makes it work:
- **One worldwide changeover.** Pick a time zone and stick to it on both client and server. Local midnight means some players see tomorrow's level early and the board is a mess.
- **Unlimited tries.** Practice is the game; the board shows your best.
- **Preview before playing:** the map outline, the length, today's twist.
- **Vary by layout first, looks second.** Rotate themes and times of day so two days running never look alike.
- **Race your own ghost by default**, and let people race anyone on the board.
- **A calendar of past days**, a countdown to the next, a streak, and a share link that opens straight into racing that run.
- **Generate and check levels ahead of time.** Ship a batch of a month or more so nothing depends on today's generation working.
- Give the day a number and a name; people talk about them.

## Teaching the player

Best results came from this pattern:

1. Drop them into a quiet practice space with no score, no timer and no way to fail.
2. One instruction at a time, under 12 words, pointing at the real button or place, using the names on *their* device (keyboard keys, on-screen button, controller glyph).
3. **Wait until they have actually done it.** Never advance on a timer alone, but do rescue someone who is stuck after about 10 seconds or two misses, and praise a near miss.
4. Slow time down (to 0.3x) for the first hard moment, then ease back.
5. Two minutes at most, with a visible Skip from the first second. Skipping turns off all of it, and Settings can bring it back.
6. Teach everything else at the moment it matters: the heal button the first time they are hurt, loot the first time some drops, the shop the first time they can afford something. Each shows once.

Players split into those who want their hand held and those who want to be left alone. Skippable plus just-in-time hints serves both. A long guided tour serves neither.

If the game is one mechanic, the first level can be the tutorial.

## Clarity

- Put a word on every button. Players of a dungeon game didn't realise the icons along the bottom were abilities.
- One number for "is this better?" (Power, with a green arrow) beats six stats. Keep the detail one tap away.
- Say what a stat does in plain words: "hits harder", not "+12 STR".
- Colour plus shape for rarity, never colour alone.
- Anything off screen that matters gets an arrow at the edge.
- Show where you are on a map before and during anything with a layout.
- If a bonus sounds like it applies to everything, it must apply to everything, including what helpers and automatic things do.

## Progression, loot and shops

- **Level-up: pick one of three cards.** Small choice, instant effect, builds identity.
- **Loot:** rare drops need their own sound, colour, beam and a half-second of attention. Rarity should change *how* you play, not only the numbers.
- **Old gear feeds good gear**, so nothing found is worthless. Never auto-select good items for scrapping.
- **Items as recipes:** store `[seed, slot, level, rarity, version]` and rebuild the item from it. Saves stay tiny and cheating is easier to spot. Append to the tables, never reorder them, or old items change.
- **Shop between waves:** four offers, lock one, reroll for 1 + half the wave number, plus 2 for each reroll already made. Price the first few items so the player can buy something after wave one.
- **Idle games:** table-changing upgrades (another slot, a new helper) get 4 to 7 times dearer per level; cap the time that counts while away and sell longer caps as an upgrade; on return, show what was earned as a treat. Give hands-on play a job the automation can't do.
- Do the sums in a spreadsheet or script. Print time-to-afford for every upgrade; anything over a few minutes early on is a wall.

## Session flow

- Title to playing in two taps, one after the first visit.
- Something alive behind the menu: a bot playing the real game is free marketing and proves the game loads.
- Results: the score, the difference from your best, one thing to aim for, a big Again button that already has focus. Hold the menu back about 0.6 seconds so the ending can be seen.
- Never put a wait, an ad or a sign-up between a player and the retry.
- Ask for a name only after a score worth keeping.
