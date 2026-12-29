# Shipping

Rules, prices and limits here change. Items marked (checked December 2026) were looked up then; check again before relying on them.

## Contents
- Name
- Hosting a browser game
- First load
- Game portals
- App stores and desktop
- Godot, with a web version
- Roblox
- Showing people
- Money
- Rights

## Name

Do this **before** buying a domain or posting anything:

- Search the name alone, with "game", on the app stores, Steam, itch.io and social media. Sharing a name with an existing game splits every search and every view.
- Short, one or two words, easy to spell after hearing it once.
- Check the domain and the social handles together.
- Avoid real brands: car makers, films, other games.
- Use an obvious working title until it is chosen, and keep the name in one constant.

## Hosting a browser game

- Static hosts (Vercel, Cloudflare Pages, Netlify, GitHub Pages, itch.io) are enough until there is a leaderboard. Free tiers usually cover a small game; check the limits on bandwidth.
- A free address is fine to begin with. Buy a domain once people come back.
- Cache game files under a versioned name or query, and never cache `index.html` for long, or players keep the old version after an update.
- Keep tabs current: if a new version is out, offer a refresh between runs, never during one.
- Load libraries from your own files, not a CDN, for anything you want to keep working.
- Social preview: title, one line, and a 1200x630 picture of real play.

## First load

- Playing in under three seconds on a phone. Under 5 MB for the first screen is a good target.
- Show the title at once, load the rest behind it, start fetching sounds only when they are needed.
- A progress message, and a way out if something fails.

## Game portals

Portals bring players but have strict rules, and refusals usually come from the rules rather than the game. Read the current requirements page first and build a separate copy of the game for each portal.

CrazyGames (checked December 2026, see docs.crazygames.com/requirements):
- First download at most 50 MB, 20 MB to be shown on the mobile homepage; 250 MB and 1,500 files in total.
- No fullscreen button of your own; the site provides one.
- Physics must behave the same at every refresh rate, which a fixed step gives you.
- English is required. It is checked at many window sizes, some as small as 800x450.
- The first launch stage works without their SDK. The full stage needs it, and that is where ads and earnings come in.

Usual requirements elsewhere: no links out, no install prompts, no sign-in of your own, no other company's ads, pause and mute during ads, quick start.

Make one flag (`PORTAL`) that switches those things off, and test that copy separately. If refused, read the reason, fix exactly that and resubmit with a note.

itch.io is the easiest first home: upload a zip with `index.html` at the top.

## App stores and desktop

- **Google Play:** personal developer accounts created after 13 November 2023 must run a closed test with at least 12 testers opted in for 14 days in a row before applying for release (checked December 2026, support.google.com/googleplay/android-developer/answer/14151465). Recruit more than 12; one person leaving restarts the count.
- A web game can be wrapped as an Android app (Trusted Web Activity or Capacitor).
- **Apple:** a paid yearly developer account and a Mac or a cloud build. A plain wrapped website is often refused, so it needs to feel like an app.
- **Steam:** a fee per game, a store page up well before launch, and a wishlist campaign. Wrap with Electron or Tauri, or export from the engine.
- **Consoles:** need approval as a developer and their own hardware. Not a first step.
- Signed Windows builds avoid the "unknown publisher" warning. Without signing, say what players will see.

The person creates and pays for developer accounts and accepts the terms themselves.

## Godot, with a web version

- Write in GDScript if the web matters. Godot 4 projects in C# can't be exported to the web (checked December 2026, docs.godotengine.org, "Exporting for the Web").
- Export single-threaded, available since 4.3. Threads need special headers on the host, and those block ads and other outside content.
- Choose the Compatibility renderer from the start, or the web version won't look like the desktop one.
- Web exports need WebAssembly and WebGL 2 and don't run by double-clicking the file; use a local server.
- Expect a much bigger first download than hand-written JavaScript. Trim unused modules and compress.
- The same habits apply: rules in plain scripts, `_physics_process` for fixed steps, interpolation on, all tunables as exported variables or a Resource, signals for events.
- Keep the project outside cloud-synced folders such as OneDrive; syncing fights with the import cache.
- Ask which version is installed and write for that version. Names differ between 4.x releases.
- Edit `.tscn` files with care and keep ids unique. Run the project from the command line (`godot --headless --path . --quit`) to catch errors before handing over.

## Roblox

General knowledge plus Roblox's own docs, not experience from a shipped game.

- The server decides everything. Validate every `RemoteEvent` argument for type, range, distance and permission; players can send anything.
- Clients may show an effect at once and be corrected later.
- Save with `UpdateAsync` rather than `SetAsync` when two servers could write the same key, wrap calls in `pcall`, retry, save on leave and in `BindToClose`.
- Shared code in ReplicatedStorage, secrets and server code in ServerScriptService.
- Most players are on phones: few parts, streaming on, big buttons.
- The first 30 seconds decide whether people stay. Friends joining together is the main way games grow.
- Check platform rules on paid random items, chat and age ratings.
- Prototype the feel in a browser first if that is quicker, then rebuild it. Code won't carry over, numbers and level data will.

## Showing people

- **Show the game in the first second.** No logo, no intro.
- Vertical 9:16, 8 to 20 seconds, big text, sound that works muted too.
- Formats worth making: yesterday's winning run, every run at once, a near miss, before and after, "can you beat this".
- Render from replays: feed the stored inputs back, one frame at a time, with a better camera. No recording, no dropped frames.
- Post often in the same places. One clip a day beats one trailer a month.
- Show people's own runs with their name (ask, or make it a setting).
- Say what changed after an update and credit whoever asked for it.
- A community server helps once there are regulars: one channel for the daily, one for bugs, one for ideas.

## Money

- Nothing before people come back on their own. Look at how many return the next day.
- Cosmetics, portal ad share, a paid desktop version and a tip jar suit small games.
- Never sell an advantage on a leaderboard, and never put an ad inside a run.
- Purchases, children and random rewards have legal rules that differ by country. Look them up.

## Rights

- You own the code and art you make; copyright starts by itself in most countries, and registering is a separate step. Names are covered by trademarks, not copyright. For anything important, ask a lawyer.
- Game mechanics can generally be reused; art, music, text, characters and names can't.
- Keep a `CREDITS` file with the source and licence of every font, sound, model and picture.
