# Graphics

## Contents
- Choosing a look
- Making it look good without assets
- Lighting and colour
- Three.js: getting speed back
- Quality that adjusts itself
- 2D and pixel art
- Particles and marks
- HUD and menus
- Using models and generated art

## Choosing a look

Get a reference and name what makes it work: camera height, palette, outline or none, hard or soft shadows, how much detail and where. Say it back in one sentence before building. If the person rejects the look, ask for a picture instead of guessing again.

Looks that work well with code alone:

| Look | How | Watch out for |
|---|---|---|
| Painted toon | `MeshToonMaterial` with a 3-step ramp, vertex colours, strong sky colour | Needs good shapes; flat boxes look flat |
| Low-poly | `flatShading`, jittered vertices, small palette | Everybody does it; use an unusual palette |
| Outlined cartoon | A back-face shell pushed out along merged normals, or thick 2D strokes | Same outline width everywhere looks cheap; thicker outside, thinner inside |
| Pixel art | Low-resolution canvas scaled by whole numbers | One pixel size on screen, always |
| Blueprint or technical | Thin lines, one background colour, mono labels | Must be accurate to be charming |
| Semi-realistic | Real textures with normal maps, soft shadows, tone mapping | The most work, the least forgiving |

## Making it look good without assets

- **Silhouette first.** Fill it in black. If you can't tell what it is, detail won't save it.
- **Five colours.** Background, midground, player, danger, reward. The player is never the colour of the ground.
- **Contrast where the action is.** Desaturate and darken the background; keep the brightest things for what matters.
- **Vary size.** A few big shapes, some medium, many small. Rows of same-size props look generated.
- **Break the repetition:** jitter position, rotation, scale and hue a little, from the seed.
- **Ground things.** A soft dark blob under every object does more than fancy shadows.
- **Tell a place's story** with five specific props rather than fifty generic ones.
- Paint textures on a small canvas (noise, planks, tiles) instead of loading files.
- Give the hero one memorable feature: a hat, a scarf, a stripe.

## Lighting and colour

- One warm key light, a cool sky fill (`HemisphereLight`), fog in the horizon colour. That alone fixes most ugly 3D scenes.
- A gradient sky dome, not a flat colour. The horizon colour equals the fog colour.
- Pick one tone mapping and set exposure by eye. Set the colour space on colour textures, not on normal or roughness maps.
- Keep shadows tight: a shadow camera that follows the player, covering 40 to 50 m each side, with a 2048 map. Move it in whole texels to stop shimmer.
- Night needs light sources: a headlight cone, the nearest lamp, glowing windows. Don't just dim the sun.
- A little bloom only on things that glow.

## Three.js: getting speed back

Measure first (`renderer.info.render`, the browser's performance panel). Aim for under 150 draw calls on phones. In order of usual payoff:

1. **Cap the pixel ratio.** 2 at most, 1.5 on phones. Pixels are the most common bottleneck, and post-processing multiplies it.
2. **Merge what never moves.** Join static meshes that share a material into one geometry with baked positions. If materials differ only in colour, roughness or glow, put those numbers on the vertices and share one material.
3. **Instance what repeats** (`InstancedMesh`): trees, cones, people, tyres.
4. **Then cut big batches into neighbourhoods.** One map-wide batch is always "visible", so it is drawn even behind you and again for shadows. Split instanced batches and ground into tiles so culling works, and call `computeBoundingSphere()`.
5. **Freeze static things:** `matrixAutoUpdate = false` after placing them.
6. **Compile shaders before play.** `renderer.compile` while the level loads; one at a time between frames for things that can wait. The hitch the first time smoke appears is this.
7. **Don't change light counts or fog type during play.** It recompiles every material. Set intensity to 0 instead.
8. **Give instanced and normal meshes separate material copies,** or three.js re-checks the material at each switch.
9. **Shadows:** only from things that matter, off for small props, simple depth material for solid objects.
10. **No garbage per frame.** Reuse vectors and arrays; no `new` in the loop. Pool particles.
11. **Free what you replace:** geometry, materials and *all* their textures. Memory growth between levels crashes phones.
12. **Update the DOM only when the text changed,** and use `transform` for bars.

Also cap phones with 120 Hz screens at 60 when heat is a concern, and stop drawing hidden screens.

Terrain: chunks ahead, dispose behind, fog hiding the edge.

## Quality that adjusts itself

- Start from a guess (touch means medium, software renderer means low), then watch the average frame time.
- Every four seconds, if it is worse than 23 ms, lower *one* step: fewer lights, then pixel ratio, then shadows, then effects.
- **Check that the step helped** (at least 7%). If not, undo it and stop: the bottleneck is somewhere else, and you'd only be making it ugly.
- Allow going back up once, after half a minute of smooth frames. Never flip back and forth.
- Remember the level for next time, for about a week.
- Give a manual setting that switches this off.
- Lowering quality must never change the rules, the draw distance of dangers or the fairness of a score.

`KIT.quality` in the starter does this.

## 2D and pixel art

- Draw to a small canvas and scale by a whole number with `imageSmoothingEnabled = false`. Pick the size from the screen so about the same area is visible everywhere.
- Pre-draw sprites and rooms to off-screen canvases once. Spread that work over the title screen, a few milliseconds a frame, so the first fight doesn't stutter.
- Outline sprites in a dark hue of the scene, not pure black.
- Three or four shades per material, shifting hue as they darken (toward blue or purple in shadow).
- Animate by poses: anticipation, hit, recovery. Three good poses beat eight in-betweens.
- Draw arms, weapons, capes and effects live over a drawn body to get many animations from a few frames.
- Sort by foot position for a top-down or three-quarter view.
- Glow: a second canvas for light, blurred and added. For real lighting, upload colour, normal and glow layers to WebGL2 and shade there, and **keep a plain canvas fallback** (dark sheet with soft holes).
- Flash to white with a pre-made white copy of the sprite.

## Particles and marks

- One draw call per kind: instanced quads facing the camera. `gl.POINTS` have a size limit and get clipped into squares up close.
- Smoke: a few overlapping soft blobs, lit from above, fading near the ground so it doesn't cut a hard line.
- Skid marks: a ring buffer of quads whose oldest fade out. Cross-fade the ends so it reads as one line, and use polygon offset so it doesn't flicker.
- Pause and slow motion apply to particles; hit-stop doesn't.

## HUD and menus

- Four things at most during play: score, time or health, combo, and one warning.
- Corners and edges, with the middle clear. Leave room for thumbs at the bottom.
- Fixed-width digits (`font-variant-numeric: tabular-nums`) so numbers don't wobble.
- One strong display font with character, one plain one for reading. Not the browser default.
- Buttons with weight: press states, sounds, a clear main action.
- Menus over the live game rather than a separate page.
- Check it at 390x844, 844x390 and 1440x810 every time.

## Using models and generated art

- Ask what they already have or subscribe to before using a paid generator, and say what it will cost.
- Generate in one style with one saved prompt, or nothing will match. Use the same light direction and background.
- Shrink everything: textures to 512 or 1024, models under a few thousand triangles for props, WebP or JPEG for pictures.
- Check the scale, the origin (feet at zero) and which way it faces straight after import.
- Keep the licence of anything downloaded, in a `CREDITS` file.
