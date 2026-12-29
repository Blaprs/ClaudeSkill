# Genre recipes

What to build first, what makes each one good, and what goes wrong. Pair with `feel.md`.

## Contents
- Daily racer or score attack
- Point-to-point and open-route racer
- Traffic and road driving
- Low flying
- Dungeon crawler
- Wave survival roguelike
- Boss fights and small adventures
- Idle and incremental
- Simulator or toy
- Open city

## Daily racer or score attack

**First version:** one closed track, one car, 60 seconds, a score, restart.

- Build tracks from a closed list of control points smoothed into evenly spaced samples. Store centre, direction, curvature and running length per sample. Everything else (walls, progress, scenery, corner markers) comes from that.
- Find the nearest sample by searching a window around the last one. Searching the whole track each step is slow and jumps across when two parts run close together.
- Reject tracks with corners tighter than the car can take, or sections closer than the scenery needs.
- Keep props off the road by testing against the *whole* track, not the nearest piece.
- Progress is distance along the centre, unwrapped across the start line, so laps can't be faked by reversing.
- Add life: a queue at the start, spectators, a start gantry, parked cars. Merge them into a few meshes.
- Name cars close enough to be recognised, never the real names or badges.
- Give all cars the same performance in ranked play. Looks and sounds are the reward.

## Point-to-point and open-route racer

**First version:** a visible finish, two ways to get there.

- Several complete routes between checkpoints, colour-coded, each with its own kind of trick, and crossovers to change your mind.
- Drive every route with the bot. If times differ by more than about 3.4 seconds, rebuild; if a route is a little slow, add boost pads to it instead of redesigning.
- A rival who goes straight for the finish at a steady pace is a better clock than a clock.
- **Momentum gears:** hold full speed to climb four steps; braking and crashing spend them. This makes one clean run feel completely different from a messy one.
- On the results screen, draw every attempt on the map and play them together.

## Traffic and road driving

- Give every lane one speed, so cars never overlap and the pattern is fair.
- Let the car half-follow the road by itself. The player handles lanes and lines.
- Slipstream: up to two thirds less drag behind a truck, charging in about 1.9 seconds, then a slingshot.
- A resource that burns with engine work (fuel) turns hills, drafting and coasting into decisions.
- Build the road as curvature along its length with the heading limited to about 50 degrees, and it can never cross itself.

## Low flying

**First version:** one valley, one aircraft, points for height above the ground.

- Bands of height with multipliers (under 100 ft pays most). Time too high drops the combo, then costs points.
- Bonuses for named things: under the wires, through the arch, smooth flying, a spotter's photo.
- Real places: open elevation data gives the valley, simplified, with the interesting bits exaggerated. Check the data's licence and credit it.
- Terrain in chunks, and make sure the collision height uses the same triangles you draw, or people crash into thin air.
- Rings to fly through suit an endless canyon: two per chunk, wandering, narrowing with distance.

## Dungeon crawler

**First version:** one room, one hero, two enemies, one drop.

- Hooks to build around: rare drops, making a build, wiping out crowds, going deeper.
- Generate floors from the seed: rooms, corridors, walls at least two tiles thick so faces read well, water only in corners.
- Three abilities, a dodge, a potion, and one big move that charges. All labelled.
- Levels give a choice of three cards. A skill tree can sit behind it for those who want one.
- Keep the hero between runs, and add a daily floor with twists for variety.
- A hub village gives shops, pets, houses and mini-games a place to live, and gives co-op somewhere to meet.
- Lamps and darkness do more for mood than detailed tiles.
- Ambush rooms, breakable pillars and bosses that can be lured into them create stories.

## Wave survival roguelike

**First version:** three waves, one weapon, one shop.

- Wave length `min(60, 20 + 2.3 * (wave - 1))` seconds over 20 waves worked.
- Spawn interval `max(0.32, 1.6 - 0.065 * wave)` seconds, with a hard cap on enemies (170) for the frame rate.
- One clear health bar for whatever is being defended.
- Weapons fire on their own, the player moves and aims. Add one thing that needs hands, like a cannon to walk to.
- Bosses at fixed waves with fewer small enemies, mid-bosses between them.
- Every upgrade should be visible on the character or base. Buying a sail should add a sail.
- Pity: guarantee healing and money often enough that a bad start isn't fatal.

## Boss fights and small adventures

**First version:** one boss, three attacks, one arena.

- Three or four attacks per phase, each with a different answer (dodge through, step aside, reflect, punish).
- Phase two adds one new attack and speeds up the old ones. Refill part of the health bar as theatre if the phase is announced.
- The boss's health bar carries a name.
- Between bosses, one short puzzle per room using things already taught.
- Rewards are new abilities and more health, given straight after the fight and useful in the next room.
- Difficulty settings change damage taken and enemy speed, not the patterns.
- Checkpoint at the boss door. Never make people walk back.
- When rebuilding somebody's older game, keep what they were proud of: the poses, the colours, the jokes, the original moves. Redraw it cleaner rather than replacing the style.

## Idle and incremental

**First version:** click, helper, upgrade, and progress while away.

- The first helper within 60 seconds, the first "wow" upgrade within three minutes.
- Combos between things on the table (pairs, straights, matching colours) make placement a choice.
- Powers the player triggers should recharge in seconds, not half a minute.
- Offline: work out the rate, multiply by time away up to a cap, show it as a gift. Use the saved time and guard against clocks that go backwards.
- Lots of toys. Variety of things to poke matters more here than depth.
- Large numbers need suffixes (K, M, B, T, Qa). Test the format at every size.

## Simulator or toy

**First version:** the one sensation (the sound, the weight, the explosion), perfect.

- Model causes, not effects. An engine whose sound comes from its firing order and pipe lengths answers every change to its parts convincingly.
- Realistic limits are fun: heat, over-revving, breaking something and hearing it.
- Offer presets, then the details. A blank page is intimidating.
- Speed up real waiting (warm-up in seconds, not ten minutes).
- No score needed. Give it things to discover instead.

## Open city

**First version:** four blocks, one car, one job.

- Lay streets on a grid and give a few blocks a special purpose; the player learns the map from landmarks.
- One mesh for all buildings, one for windows, one for paint lines, and a grid of cells for collision.
- A time-of-day table (sky top, horizon, sun colour, strength) blended by the hour costs nothing and changes everything.
- Missions reuse the same few verbs: go, chase, lose them, collect, deliver.
- Mini-map always, with the target pinned to its edge when far away.
