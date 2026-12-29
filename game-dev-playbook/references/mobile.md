# Phones, tablets and controllers

Most people who open a shared link are on a phone. Test there first, not last.

## Contents
- Page setup
- Touch controls
- Stopping stuck buttons
- iPhone quirks
- Portrait and landscape
- Heat and battery
- Controllers

## Page setup

```html
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
```
```css
html, body { height: 100%; overflow: hidden; overscroll-behavior: none; touch-action: none;
  user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
* { -webkit-tap-highlight-color: transparent; }
button { touch-action: manipulation; }
#hud { left: calc(16px + env(safe-area-inset-left)); }
```

- Every edge-hugging element adds the safe-area inset, including the bottom.
- `touch-action: none` on the page kills scrolling, so give scrolling panels `touch-action: pan-y`.
- Size from `innerWidth` and `innerHeight` on `resize`, and again about 200 ms after `orientationchange`.
- Detect touch with `matchMedia('(pointer: coarse)')`, then switch the moment a different device is used. Laptops with touch screens exist.

## Touch controls

- Buttons 64 to 96 px, at least 48. Thumbs sit about 90 to 120 px up from the bottom corner.
- **The stick appears where the thumb lands,** anywhere in the left half. A fixed stick gets missed.
- Once down, the thumb may wander anywhere and still steer. Sideways distance is what counts for steering; drifting up or down shouldn't weaken it.
- Full lock at about 65% of the stick's travel. A thumb moves less than a gamepad stick.
- Left and right as two arrows: make them one zone, so the thumb can rock across without lifting.
- Fewer buttons than on a keyboard. Automate the least interesting one, such as gas or aiming.
- Turn the assist on by default.
- Let people move and resize the buttons in a serious game, and save each orientation's layout separately.
- Short vibration on hits (`navigator.vibrate(30)`), guarded; iPhones don't support it.
- Browsers send `click` for the first finger only. For anything used while another finger is down, act on `pointerdown`.

## Stopping stuck buttons

Track which pointers hold each button in a `Set`, rather than a true/false flag. Then add safety nets:

- any `pointerup` or `pointercancel` anywhere removes that pointer from everything,
- `touchend` with no touches left clears everything,
- `blur`, `visibilitychange` and `orientationchange` clear everything,
- a held button with no finger within about 70 px of it is let go.

`KIT.input` does the first three.

## iPhone quirks

- No fullscreen for web pages in iPhone browsers. Check whether `requestFullscreen` exists and hide the button if not; suggest Add to Home Screen, once or twice, never as a wall.
- A home-screen app has its own storage, separate from Safari's, so progress seems to vanish. Offer an account or a transfer code.
- After a long multi-finger hold, taps sometimes stop producing `click` events. If a clean tap on a button isn't followed by a click in about 450 ms, trigger it yourself.
- Leftover pointer capture on a button that then disappears confuses later taps. Release capture when controls hide.
- Memory is tight. Big textures and undisposed scenes get the page reloaded without an error.
- Test in the browsers inside social apps too. Links get opened there, and storage and fullscreen behave differently.

## Portrait and landscape

- Support both if you can: portrait gets a wider field of view and a camera further back.
- If only one works, show a "turn your phone" card and pause.
- Lock orientation only in fullscreen and only where supported.
- On short landscape screens (under 420 px tall) shrink headings and put menu buttons side by side.

## Heat and battery

- Cap 90 and 120 Hz phones at 60 with a skip when frames are under 12 ms apart.
- Lower the pixel ratio before cutting effects.
- Stop drawing when hidden or when a full-screen menu covers the game.

## Controllers

- Poll `navigator.getGamepads()` every frame and use pads with `mapping === 'standard'`.
- Dead zone 0.2, then rescale so it starts from 0.
- Triggers for gas and brake, stick or d-pad to steer.
- Menus need focus movement, A to pick, B to go back, and something highlighted at all times.
- Show prompts for the pad in use, drawn as simple shapes and letters.
- Fire on press, not while held, for menus and restart.
