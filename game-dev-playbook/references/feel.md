# Feel

## Contents
- Tuning method
- Movement basics
- Cars: arcade slide
- Cars: simulated drift with help
- Jumping
- Flying
- Combat
- Collisions
- Cameras
- Juice
- Accessibility

Units are metres, seconds and radians unless noted. Numbers are proven starting points, not laws.

## Tuning method

1. All tunables in one object (`TUNE`), readable from the console, so `SIM.TUNE.top = 700` works while playing.
2. Change one thing at a time, by a big step (30%). If you can't feel it, it doesn't matter.
3. Tune in this order: camera, acceleration and stopping, turning, top speed, then everything else. Half of all "speed" complaints are camera complaints.
4. When the person says too fast or too slow, move 15 to 25%, not half. Overshooting both ways costs two more rounds.
5. Offer two or three presets to feel side by side when words aren't settling it.
6. Keep notes of what was tried. Name each handling version and keep it runnable.

## Movement basics

- Responsive beats realistic. Reach most of top speed in 0.3 to 0.6 seconds on foot, 1.5 to 3 in a car.
- Reversing direction should be faster than starting from rest.
- Turn rate should fall as speed rises: `rate = 2.5 / (1 + (v / 7.2) ** 1.7)` for a small, slow cart.
- Smooth the *steering input*, not the result: ease toward the target at a rate of 10 to 14 per second.
- Never let the player get stuck. If they have moved less than 3.5 m in 1.7 seconds while trying, hop them back on the course facing the right way.

## Cars: arcade slide

Split velocity into along-the-nose (`f`) and sideways (`s`). Grip eats `s`:

```js
const keep = Math.exp(-(sliding ? 1.5 : 7.5) * dt);
const lost = Math.abs(s) * (1 - keep); s *= keep;
f += Math.sign(f) * lost * 0.55;      // hand some of it back, or sliding feels like braking
```

- Grip 6 to 7.5 is planted, 1.5 to 2 is a slide, under 1 is ice.
- Kart-style drift: press drift while steering to commit to a side with a little hop. Then steering only tightens or widens it: slip angle `0.62 + 0.27 * steer`. Let go for a boost.
- Boost tiers at about 0.55, 1.2 and 2.05 seconds of drift, each with its own spark colour and rising pitch. The colours matter as much as the boost.
- Chain drifts within 1.1 seconds to charge faster (+16% each, up to five).
- Forgive: drifting into a wall lightly should slide along it, not stop.

## Cars: simulated drift with help

For a game *about* drifting, use a two-axle model where the car helps the player:

- Bicycle model with a tyre curve that peaks at a slip angle near 0.1 rad and then *keeps* 80 to 90% of its grip. That plateau is what makes slides smooth instead of snappy.
- Rear grip lower than front (0.74 against 0.90), so the tail goes first. Throttle uses up rear grip, so gas adds angle.
- **Countersteer for the player.** Once the slide passes a few degrees, point the front wheels along the direction of travel automatically.
- **Give the slide a target angle set by the buttons:** gas about 0.74 rad, steering into it +0.36, steering out -0.46, handbrake +0.42, no gas nearly 0. Ease the body toward it. Now holding an angle is a choice, not a fight.
- Remember "I am drifting" for about 0.4 seconds, so flicking from side to side doesn't snap back to grip mode in the middle.
- Weight transfer: lifting off or braking loads the front and frees the rear. Cap it at 30%.
- Bend the direction of travel slightly toward the nose (0.25 rad per second), so slides don't always run wide.
- Collide two circles, front and rear bumper, each with a proper impulse. A tail tap then turns the car instead of killing it.
- Only a hard hit on the *nose* counts as a crash.

**Assist for thumbs**, applied to the inputs before they are recorded: holding a direction at speed for 0.1 seconds gives a short handbrake kick; if the nose is about to hit a wall hard, brake for them; past 58 degrees ignore more steering in; past 70 catch the slide. Players feel skilful and never notice.

If people say it's like ice, the usual cure is more help holding the angle, not more grip. Too much grip kills the slide, which is the fun.

## Jumping

- **Buffer** a press for 0.10 to 0.13 seconds before landing. **Coyote time** of 0.08 to 0.1 seconds after leaving an edge.
- **Short hop:** letting go early halves the upward speed.
- Gravity well above real, 20 to 30 m/s². Fall faster than you rise if it still feels floaty.
- A little air steering, always.
- Clip the lip of a ledge by a small amount and scramble up with a speed penalty instead of falling.
- Carry some slope speed into the jump.

## Flying

- Bank first, and let the turn rate follow the bank with a delay. Rolling and turning at the same instant feels like a drone.
- Pitch as a damped spring (damping 0.7), so the nose settles rather than snapping.
- Trade height for speed: diving speeds you up, climbing and hard turns cost it.
- Steep banks lose a little lift, so the player has to pull. That one detail makes it feel like a plane.
- Test wingtips as well as the centre against the ground, and say what was hit ("Wingtip strike").
- Heavier aircraft: longer input delay, slower roll, less bounce from gusts.
- Gusts must come from the seed and the clock of the run, so a daily is fair.
- Low is only fast if there is something near to judge it against: trees, walls, poles, water ripples.

## Combat

- **Player attack:** hit on frame 3 to 6, and let them cancel into a dodge.
- **Enemy tell:** 0.45 to 0.5 seconds for a basic swing, 0.7 for a ground slam, always with a pose, a sound and a floor marker that fills up to the moment of impact.
- **Opening after a big attack:** 0.85 to 1.6 seconds. Reading the move is the game; the opening is the reward.
- **Dodge:** 0.2 to 0.25 seconds of safety that begins at once.
- **Knockback** on almost everything, decaying at a rate of about 8 per second.
- Make enemies push each other apart or they stack into one blob.
- Spawn marker for 0.9 seconds before anything appears, never within reach of the player.
- After being hit, about a second of safety with a flicker.
- Aim help on touch: pick the nearest enemy inside a cone around the thumb direction.
- Mix manual aim and auto-attack builds. Many players love one and dislike the other.

Write enemy brains as generators; it reads like a script and needs no state machine:

```js
function* brute(e) {
  for (;;) {
    while (dist(e, P) > 58) { seek(e); yield; }
    for (let t = 0; t < .48; t += DT) { e.arm = windUp(t / .48); yield; }   // the tell
    swing(e); yield* wait(.6);                                             // the opening
  }
}
```

## Collisions

- Push out along the surface normal, remove the inward part of the velocity, keep the rest. Bounce 0.15 to 0.35.
- Cool down hit reactions (0.5 seconds), or scraping a wall fires fifty crash sounds.
- Scale the reaction to the inward speed, not the total speed.
- Fast things: raise the step rate, or test the swept line.
- Use a grid of cells for more than about 50 solid things.
- Solid shapes slightly smaller than they look for danger, slightly bigger for pickups.

## Cameras

- **Follow with a rate, not a lock:** 5 to 6 per second for direction, much stiffer (20+) for position. Slower while airborne.
- **Look ahead** by 0.3 to 0.4 seconds of travel.
- **Aim between the nose and the direction of travel** during a slide, about halfway. Following only the nose makes people sick.
- **Field of view** 60 at rest, plus a little with speed, plus a short kick on a boost.
- Portrait phones: 70 to 78 degrees and further back.
- Chase camera distance about 1.8 times the vehicle's length, higher than feels natural, so the road ahead is visible.
- Keep it out of walls: raise it over what it is about to enter rather than zooming in.
- Pixel art: round the camera to whole pixels, and keep the hero steady while the world moves.
- Clamp to the level edge, and centre when the level is smaller than the view.
- Offer at least one alternative view in driving and flying games.

## Juice

Use several small answers together, scaled to importance. Order by value for effort:

1. **Sound** on every action, with a little random pitch.
2. **Hit-stop:** 40 to 90 ms for a hit, 120 for a finisher. Particles keep moving.
3. **Screen shake:** store an amount from 0 to 1, square it, fade it out in under half a second, use sine waves rather than pure noise. Little and rarely.
4. **Squash and stretch** on landing, firing and collecting.
5. **Particles:** 7 to 20 per event, fast start, quick fade, a pooled array with a cap.
6. **Numbers** that pop up big and shrink, with an outline.
7. **Flash** the thing that was hit white for 60 to 100 ms.
8. **Trails:** skid marks, dust, afterimages. They show skill.
9. **Slow motion** for something that happens once a run.
10. **Rising pitch** along a scale as a combo grows. Cheap and addictive.

Celebrate a new best properly. Make coins fly to the counter. Let small props be knocked over for no reason: hydrants, cones, geese.

Too much juice hides the game. If a player can't see the next danger, take some out.

## Accessibility

- Honour `prefers-reduced-motion`: no shake, no hit-stop, no camera roll.
- Settings for shake, music, effects and damage numbers.
- Don't rely on colour alone or on sound alone.
- Text at least 16 px on phones, with an outline or panel behind it over gameplay.
