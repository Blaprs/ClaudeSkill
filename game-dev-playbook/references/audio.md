# Audio

Sound is half of feel and usually left until last. Add the first five sounds in the first playable version.

## Contents
- Starting sound on every device
- One-shot effects
- Continuous sounds
- Engines
- Music
- Mixing
- Recorded files and voices

## Starting sound on every device

- Create or resume the `AudioContext` inside a real tap or key press. iPhones only allow it in `touchend` or `click`, so listen for those as well as `keydown`, and keep listening: the context can be suspended again after a call or an app switch.
- Suspend on `visibilitychange` when hidden, resume when shown.
- Put a mute button on the first screen and remember it. Play nothing important only as sound.
- Any failure sets sound off and the game carries on.
- Create nodes after the context runs; don't schedule sounds into a suspended one, or they all play at once later.

## One-shot effects

Everything can be made from two parts, a **tone** (oscillator with a falling envelope) and a **noise** burst (looped noise through a filter). `KIT.audio` has both. Good effects layer two or three:

| Sound | Recipe |
|---|---|
| Hit | Noise 700 to 160 Hz for 0.16 s, plus a sine from about 110 to 45 Hz |
| Pickup | Two short notes, a fifth or an octave apart, rising along a scale with the combo |
| Swing | Band-passed noise sweeping 900 to 2600 Hz in 0.13 s |
| Explosion | Low-passed noise 340 to 45 Hz for 0.9 s, a sine 72 to 26 Hz, small random clicks after |
| Boost | Noise sweeping 400 to 3400 Hz, plus a rising saw |
| Rare drop | A five-note major arpeggio with an echo |
| Refused | One low, short, falling tone. Never harsh |
| Menu | A click under 40 ms, very quiet |

- Vary pitch by a few percent each time.
- Limit repeats: ignore the same sound within 30 to 50 ms, or ten hits in one frame will clip.
- Ramp the gain up over 4 to 8 ms and down to near zero, or you'll hear clicks.
- `exponentialRampToValueAtTime` can't reach 0. Go to 0.001.

## Continuous sounds

Start once and keep running at volume 0. Each frame, move the volume and pitch with `setTargetAtTime(value, now, 0.04)`. Restarting a loop every frame sounds broken.

- Tyre squeal: two detuned tones with a slow uneven wobble plus filtered noise. A steady tone sounds like a test signal. Change the character by surface: screech on tarmac, spray on gravel, crunch on snow.
- Wind: filtered noise whose volume follows speed squared.
- Recorded loops: let the file hold slightly more than one period and loop inside it, because MP3 adds silence at the ends.

## Engines

People who like cars notice engine sound before they notice graphics. In order of quality:

1. **Simple:** a saw wave through a low-pass filter, pitch following revs. Fine for a kart or a background car.
2. **Good:** an `AudioWorklet` that fires one short pulse per combustion and feeds a bank of resonators.
   - Pulses per crank turn: cylinders / 2 for four-strokes, one per rotor for a rotary.
   - Uneven spacing and separate left and right banks give V engines their burble. Even spacing gives a smooth straight-six.
   - Vary the strength of each pulse a little, more at idle.
   - Lumpy idle: skip or weaken random pulses below a set rev.
   - Saturate (`tanh`), then a low-pass for the silencer whose cutoff rises with revs.
   - Off the gas: random crackles and pops, more with a freer exhaust.
3. **Best:** model the pipes with delay lines: each cylinder's pulse travels down its own pipe, meets the others, reflects at the open end. Changing the pipe length then changes the sound correctly.

Extras worth adding: turbo whistle that lags behind the throttle, blow-off hiss on lifting, ignition cut on upshifts, a rev-match blip on downshifts, straight-cut gear whine.

Make gears cosmetic but believable, and drive revs from speed and gear plus wheelspin. Measure loudness silently for each engine and level them so none jumps out. Test on phone speakers, which have no bass: add some mid-range body.

## Music

A small scheduler is enough: every tick, schedule notes up to 0.25 seconds ahead on the audio clock (never with `setTimeout` alone).

- One scale, one chord list of eight bars, a wandering melody that moves one or two steps at a time.
- **Layers that follow the action:** pads when calm, bass and drums when enemies wake up, a faster tempo and darker scale for bosses. Ease between them.
- Duck the music for a second under big moments.
- Different key and lead instrument per area.
- If the gap to the next note is more than half a second behind (tab was hidden), skip forward instead of playing the backlog.

## Mixing

- Everything into a compressor (threshold -16 dB, ratio 5) at the end.
- Separate volume for music and effects, and for engines in car games.
- Loudness order: danger, player actions, rewards, ambience, music.
- A little shared reverb (generated noise that dies away) glues it together. Keep it off the interface sounds.

## Recorded files and voices

- Fetch sounds when they are first needed and use a synthesised stand-in until they arrive.
- Mono, 96 kbps is plenty for effects.
- Ask before spending someone's credits on generated audio, and keep licences for anything downloaded.
