# Game dev playbook, a skill for Claude

Teaches Claude how to design, build, tune, test and publish small games. It comes from building about a dozen browser games: racing and drifting, flying, a dungeon crawler, a roguelike, an idle game, boss fights and simulators.

## Install it

**Claude on the web or desktop**

1. Download [`game-dev-playbook.skill`](game-dev-playbook.skill) (open it, then press the download button).
2. In Claude, open **Plugins** in the sidebar, press **Add**, then **Upload plugin**.
3. Pick the file. If Claude only accepts a ZIP, rename the ending from `.skill` to `.zip`. It is the same kind of file.

Menus move around, so if that doesn't match what you see, follow [Claude's help page on skills](https://support.claude.com/en/articles/12512180-use-skills-in-claude).

**Claude Code**

Copy the `game-dev-playbook` folder into `~/.claude/skills/`, so that `~/.claude/skills/game-dev-playbook/SKILL.md` exists. Start Claude Code and run `/skills` to check that it is listed.

## Use it

Just ask for a game, or for help with one. For example:

- "Make me a browser game where you drift a forklift around a warehouse"
- "The controls feel like ice, fix it"
- "It lags on my phone"
- "Add a daily level and a leaderboard"

## What's inside

| Path | What it is |
|---|---|
| `game-dev-playbook/SKILL.md` | The main guide: how to work, and what player feedback usually means |
| `game-dev-playbook/references/` | Ten guides: design, architecture, feel, genres, graphics, audio, mobile, online, testing, shipping |
| `game-dev-playbook/assets/starter/` | A small working game to build from. Open `index.html` to play it, run `node test.mjs` to test it |
| `game-dev-playbook/scripts/playtest.mjs` | Opens a game at phone and desktop sizes, takes screenshots and lists errors. Needs Node and Playwright |
| `game-dev-playbook.skill` | All of the above in one file, for uploading to Claude |

If you change anything in the folder, zip the `game-dev-playbook` folder again and replace the `.skill` file so the two match.
