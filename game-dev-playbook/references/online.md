# Online: leaderboards, ghosts, accounts, co-op

## Contents
- Leaderboards that hold up
- Names and safety
- Accounts and sync
- Sharing runs
- Co-op: one player's page is the server
- A real game server
- Shared hubs and chat
- Privacy

## Leaderboards that hold up

Any score sent from a browser can be faked in a minute. Don't send scores, send **the inputs**:

1. The client posts `{ level, version, car, inputs }`.
2. The server runs the same `sim.js`, gets the score itself, and stores that.
3. It rejects runs with the wrong version, impossible length, a locked level, or a level that isn't open yet.

This stops invented numbers. It doesn't stop bots or slowed-down play, so also:

- require runs to take at least as long as the game time since the page asked for a start token,
- limit requests per address and per player,
- keep replays of the top scores watchable, because players spot fakes quickly,
- have a hidden flag for removing a run, and an owner-only page to do it.

Practical points:
- Unique key: level + player. Update only if better, in one atomic statement.
- Validate everything as if hostile: types, lengths, characters, ranges.
- Return the top of the board, the player's own rank, and the few people just above and below. The person to beat is always the next one.
- Cache boards for a few seconds. They are read far more than written.
- Work offline: queue the run and post it later. Never block the results screen on the network.
- Decide the day on the server, using the same time-zone rule as the client.
- Keep secret keys on the server only. Anything in page code is public.

## Names and safety

- Let people play as `guest#123` first and pick a name after a good run, renaming earlier entries.
- 3 to 16 characters, a filter for slurs and impersonation, and a report button.
- Escape names wherever they are shown (`textContent`, never `innerHTML`).
- Don't show ages, locations or real names. Assume children play.

## Accounts and sync

- Local first. An account is for people who want progress on two devices.
- Use an existing sign-in provider rather than storing passwords yourself.
- Merge with "keep the better" rules (see `architecture.md`), on the server as well as the client, so an old tab can't wipe progress.
- Sync when something changed, when the page hides (`sendBeacon` or `keepalive`), and on return.
- Offer a way to delete the account and its data.

## Sharing runs

- A replay link carries the inputs or a short id and opens straight into racing that person.
- Make the id from the run's own content (a hash), so the share sheet opens instantly and the same run always has the same link.
- The preview picture and title of the link matter more than the page: score, level, "beat this".

## Co-op: one player's page is the server

Good for two to four friends, and needs only a message channel (WebRTC, or a small relay).

- **The host runs the only real `sim`.** Friends send inputs and draw what comes back.
- Friends move *themselves* at once and the host checks it is sane. Everything else they see is eased toward the latest positions.
- Send 10 to 16 snapshots a second. Send small numbers, not JSON objects per enemy: two characters each for id, x and y, one for health, one for flags.
- **Two kinds of message:** state (only the latest matters) and events. Important events (loot, level up, death) are numbered, repeated until acknowledged and applied once, in order. Unimportant ones (hit sparks) are sent once.
- The same seed builds the same dungeon on every page, so never send the map.
- Clamp and check everything received, including a friend's hero. Rebuild it from allowed values.
- **People drop out.** Hold a place for about 25 seconds and let them back in. Say what is happening: "Lost touch with your leader. Reconnecting".
- The host's tab in the background stops animation frames. Keep the world stepping from a small Web Worker timer.
- If the host leaves, end kindly with rewards kept, or hand over.
- Scale enemy health per player, give everyone their own loot, and let teammates revive.

Test co-op with two real browsers from the start. Adding it to a finished single-player game means rewriting it, unless the rules were already separate.

## A real game server

Needed for strangers, more than about four players, or competition. Keep `sim.js` unchanged and run it in a room on the server (a Durable Object, a small Node process, or a hosted service).

- 20 to 30 server steps a second for action, less for casual.
- Client prediction for your own player, about 100 ms of interpolation for others.
- One room per match. Close empty rooms.
- Check current prices with a rough sum: players x messages per second x hours.

## Shared hubs and chat

- Copies of the hub with a cap (20 to 50 people), filling the busiest first so nobody arrives alone.
- Positions at 5 to 10 a second are plenty for walking around.
- Emotes and preset phrases cover most of what chat is for, with almost none of the risk.
- Free text needs a filter, mute, report, rate limits and someone to read reports. Don't open it without them, especially when children may play.

## Privacy

- Collect as little as possible and say what in one plain paragraph on the site.
- Portals and stores require a privacy notice and have their own rules on children's data. Look them up before launch.
