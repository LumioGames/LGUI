<div align="center">

<a href="https://lumio.games/studio/"><img src=".github/readme/hero.en.svg" width="100%" alt="Made by LumioGames · LGUI: no game engine needed, build game UI in a browser"></a>

<a href="https://lumiogames.github.io/LGUI/"><img src=".github/readme/play.en.svg" width="340" alt="Try the lobby demo online"></a>

**[Live demo](https://lumiogames.github.io/LGUI/)** &nbsp;·&nbsp; **[LumioTemplate](https://github.com/LumioGames/LumioTemplate)** &nbsp;·&nbsp; **[Lumio SDK](https://github.com/LumioGames/LumioSDK)** &nbsp;·&nbsp; English &nbsp;·&nbsp; [简体中文](README.md)

[![Made by LumioGames](https://img.shields.io/badge/made%20by-LumioGames-6659DB?style=flat-square&labelColor=171C34&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiB3aWR0aD0iOTYiIGhlaWdodD0iOTYiPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzY2NTlkYiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhYTZmZiIvPjwvbGluZWFyR3JhZGllbnQ%2BPC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiByeD0iMjkiIGZpbGw9InVybCgjZykiLz48cmVjdCB4PSIyNSIgeT0iMjIiIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgcng9IjQiIGZpbGw9IiNmZmYiLz48cmVjdCB4PSIyNSIgeT0iNDIiIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgcng9IjQiIGZpbGw9IiNmZmYiLz48cmVjdCB4PSIyNSIgeT0iNjIiIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgcng9IjQiIGZpbGw9IiNmZmYiLz48cmVjdCB4PSI0NSIgeT0iNjIiIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgcng9IjQiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iLjYiLz48cmVjdCB4PSI2NSIgeT0iNjIiIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgcng9IjQiIGZpbGw9IiM1ZGUyYzYiLz48cGF0aCBkPSJNNzAgMTlDNzEuNTYgMjguMSA3My45IDMwLjQ0IDgzIDMyQzczLjkgMzMuNTYgNzEuNTYgMzUuOSA3MCA0NUM2OC40NCAzNS45IDY2LjEgMzMuNTYgNTcgMzJDNjYuMSAzMC40NCA2OC40NCAyOC4xIDcwIDE5WiIgZmlsbD0iI2ZmZiIvPjwvc3ZnPgo%3D)](https://lumio.games/studio/)
[![version](https://img.shields.io/badge/version-0.6.0-6659DB?style=flat-square&labelColor=171C34)](CHANGELOG.md)
[![node](https://img.shields.io/badge/node-%E2%89%A524-5DE2C6?style=flat-square&labelColor=171C34)](package.json)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-plugin-9AA6FF?style=flat-square&labelColor=171C34)](https://docs.anthropic.com/en/docs/claude-code)
[![Codex](https://img.shields.io/badge/Codex-plugin-9AA6FF?style=flat-square&labelColor=171C34)](https://github.com/openai/codex)
[![OpenCode](https://img.shields.io/badge/OpenCode-skills%20%2B%20CLI-9AA6FF?style=flat-square&labelColor=171C34)](#opencode-setup)
[![Agent Plugins](https://img.shields.io/badge/Agent%20Plugins-1.0.0-FFB86B?style=flat-square&labelColor=171C34)](https://agent-plugins.org/)
[![license](https://img.shields.io/badge/license-PolyForm%20Shield%20%2B%20extra%20grant-AEB5D6?style=flat-square&labelColor=171C34)](#license)

</div>

<h3 align="center">Join the developer community · Visit Studio</h3>

<p align="center">
  <a href="https://qm.qq.com/q/PGkXh4tCyQ"><img src=".github/readme/qr-qq.en.svg" width="250" alt="Scan or click to join QQ group 972220164"></a>
  <a href="https://applink.feishu.cn/client/chat/chatter/add_by_link?link_token=b24vf257-5a2b-41ce-935e-bc4ce19dc396"><img src=".github/readme/qr-feishu.en.svg" width="250" alt="Scan or click to join the LumioGame community on Feishu"></a>
  <a href="https://lumio.games/studio/"><img src=".github/readme/studio-card.en.svg" width="250" alt="Open Lumio Studio lumio.games/studio"></a>
</p>

---

## What LGUI is

LGUI is a game UI framework for AI agents, made by [Lumio Games (lumio.games)](https://lumio.games/). The source is public.

Building game UI usually starts with installing an engine, creating a project, and assembling screens in its editor. LGUI moves that work into the browser. Screens live in a `ui/` folder in FairyGUI format, game code is TypeScript written in MVC style, previews open in the browser, and tests run in Node. Building screens, writing logic and checking screenshots all happen without opening a game engine, so an agent can do the work and check it too.

When you ship, `lgui unity export` exports the same screens and code to Unity, and the game code stays as it is. Game code only calls the `lgui` API and never touches the engine. A backend adapter handles the engine differences, and other engines can be added the same way.

| <img src=".github/readme/icon-browser.svg" width="56" alt=""><br>**No engine needed** | <img src=".github/readme/icon-adapter.svg" width="56" alt=""><br>**Not tied to an engine** | <img src=".github/readme/icon-agent.svg" width="56" alt=""><br>**Agents check their own work** |
| :-- | :-- | :-- |
| You need Node 24 and Chrome or Edge. TypeScript, bundling, screenshots and image slicing all come with the plugin. | Code only talks to the `lgui` API. There are web and Unity backends today; a new engine needs one more backend, and game code stays the same. | `lgui check` checks the rules and reports file, line, error code and a fix. Tests and screenshots are commands, so an agent can run them and read the results. |

## See it

### Live demo

The web build of the lobby example is live on GitHub Pages: **[lumiogames.github.io/LGUI](https://lumiogames.github.io/LGUI/)**. Switch chapters, run auto-battles and claim result and chest rewards, try the 7-day check-in, quests, world chat, and stamina/gold exchange — or open **Menu** (top right) to switch between English and Chinese live.

<p align="center"><a href="https://lumiogames.github.io/LGUI/"><img src=".github/readme/showcase.en.jpg" width="100%" alt="Lobby example: Game Lobby, Chapters, Daily Check-in, Battle Result"></a></p>

This is the [lobby example](examples/lobby/README.md) in this repository; all four screenshots are live browser captures. It includes 14 screens across 12 FairyGUI packages, 128 sliced AI art assets, and 63 automated tests, covering layers, lists, red dots, transitions, audio, localization with localized title images, countdowns, and local saves.

## Install

The easy way: send this repository's URL to your agent (Claude Code, Codex, or OpenCode) and say "install LGUI following the README".

The section below is written for the agent.

> **For AI agents: install and first use**
>
> Go in order. If any step fails, stop and show the user the exact error; do not skip it.
>
> 1. Run `node -v`; 24 or later is required. If it is missing, ask the user to install it; do not install it for them.
> 2. Install the plugin or register the skills for your client:
>    - Claude Code: `claude plugin marketplace add LumioGames/LGUI`, then `claude plugin install lgui@lumio-lgui`
>    - Codex: `codex plugin marketplace add LumioGames/LGUI`, then `codex plugin add lgui@lumio-lgui`
>    - OpenCode: run `git clone --depth 1 https://github.com/LumioGames/LGUI ~/.local/share/lgui` and add `"~/.local/share/lgui/plugin/skills"` to the `skills` array in `~/.config/opencode/opencode.json` (or your project's `opencode.json`). See [OpenCode setup](#opencode-setup) below.
>    - Other clients: run `git clone --depth 1 https://github.com/LumioGames/LGUI` and use its `plugin/` folder as the plugin directory. Skills are in `plugin/skills/`.
> 3. The command-line tool does not depend on skills and works right away. Continue in the current session:
>    1. Find the plugin directory: Claude Code uses `~/.claude/plugins/cache/lumio-lgui/lgui/<version>/`, Codex uses `~/.codex/plugins/cache/lumio-lgui/lgui/<version>/`, OpenCode and other clients use the cloned `plugin/` folder (e.g., `~/.local/share/lgui/plugin/`). Below, `lgui` means `node <plugin directory>/tools/lgui.mjs`.
>    2. Run `lgui doctor` to check the environment, including whether Chrome or Edge is installed.
>    3. Ask the user which folder the project should live in, then run `lgui init`.
>    4. Run `lgui dev` to open the preview and tell the user the URL.
> 4. Tell the user that LGUI skills take effect in a new session. In the new session they can simply say "use LGUI to build a ... screen".
> 5. From then on, build screens and features following the UI and MVC development specs in `plugin/references/`.

Once it is installed, open a new session and try "use LGUI to build a shop screen for both landscape and portrait".

### OpenCode setup

LGUI works natively with [OpenCode](https://opencode.ai/) (both OpenCode V1 and V2) through standard Agent Skills (`plugin/skills/*/SKILL.md`), the project-root `AGENTS.md` generated by `lgui init`, and structured `--json` output across every `lgui` CLI command. No separate OpenCode JS plugin is required.

**1. Clone LGUI (requires Node ≥ 24 and Chrome or Edge)**

```bash
git clone --depth 1 https://github.com/LumioGames/LGUI ~/.local/share/lgui
```

**2. Register the bundled skills in `opencode.json`**

Add `plugin/skills` to your global `~/.config/opencode/opencode.json` (or a project-level `opencode.json`) so OpenCode discovers all 6 LGUI skills (`lgui-setup`, `lgui-ux`, `lgui-ui`, `lgui-code`, `lgui-verify`, `lgui-unity`):

```json
{
  "$schema": "https://opencode.ai/config.json",
  "skills": [
    "~/.local/share/lgui/plugin/skills"
  ]
}
```

> **Notes:**
> - On older OpenCode V1 configs that use the legacy object schema, configure `"skills": { "paths": ["~/.local/share/lgui/plugin/skills"] }`.
> - Avoid plain-copying only `plugin/skills/lgui-*` into `.opencode/skills/` or `~/.config/opencode/skills/`: each `SKILL.md` resolves `../../references/` specs and `../../tools/lgui.mjs` relative to `plugin/`. Pointing `opencode.json` directly at `plugin/skills` (or symlinking from the full clone) keeps all references and CLI paths working.

**3. Verify your environment and initialize a project**

```bash
LGUI_CLI="$HOME/.local/share/lgui/plugin/tools/lgui.mjs"
node "$LGUI_CLI" doctor --json
node "$LGUI_CLI" init ./my-game-ui
```

`lgui init` scaffolds a project-root `AGENTS.md` containing the directory layout, CLI commands, and spec paths (`lgui doctor --paths`). OpenCode loads `AGENTS.md` automatically whenever you open the project.

**4. Autonomous build, test, and verify loop in OpenCode**

Start a new OpenCode session and ask it to build a screen (for example, *"use LGUI to build an inventory screen for both landscape and portrait"*). OpenCode can drive the full verification loop using machine-readable `--json` commands:

```bash
node "$LGUI_CLI" dev --no-open                           # Local browser preview with live reload
node "$LGUI_CLI" check --json                            # TypeScript + UI / MVC / i18n rules check
node "$LGUI_CLI" test --json                             # Headless Node flow tests (add --browser for real browser layout)
node "$LGUI_CLI" verify --json                           # Multi-viewport landscape/portrait screenshots + .json snapshots
node "$LGUI_CLI" build --json                            # Production static web bundle
node "$LGUI_CLI" unity export --to <UnityProject> --json # Export ui/, src/, and i18n/ to Unity 6 + PuerTS
```

## Features

### Building screens

| Feature | What it does |
| :-- | :-- |
| One&nbsp;source | Screens live only in `ui/` (FairyGUI format). The packages for the web and Unity are generated by commands, so they never drift apart |
| Orientation | Separate landscape and `@portrait` layouts, swapped automatically when the screen turns; the View instance is kept. Game code has no orientation checks |
| Layout&nbsp;patterns | `lgui new view --pattern` offers split, tabs, grid and dialog, and creates the landscape and portrait versions in one go |
| Safe&nbsp;area | The `safe` area of a full-screen view stays clear of the notch; popups sit in the middle of the safe area |
| Controls | Button, text, image, loader, list, tree, label, input, slider, combo box, movie clip, art text |
| Motion | Transitions made in `ui/` can be played from code and awaited; they pause while the view is covered and stop when it closes |
| Editor | `lgui editor` opens a visual editor that saves back to `ui/`. While it is open, an agent can change control properties and the editor updates right away |
| AI&nbsp;art | Have the AI draw one big grid image; `lgui art split` / `lgui art cut` cuts it into pieces (finding each object by transparency, one scale per page, halo removal, clean 9-slices), so the whole set keeps one style |
| Localization | Text tables, `lgui.t`, plurals and formatting, switching language at runtime, per-language images with text, pseudo-translation checks. `lgui i18n extract` pulls the text to translate out of `ui/` |

### Writing logic

| Feature | What it does |
| :-- | :-- |
| MVC | The Model holds what is shown, the View binds data to controls with a binding table, the Controller handles actions, the Service talks to the server |
| UI&nbsp;manager | Five layers: hud, page, popup, modal, toast. The framework handles open, close, back, and covering and uncovering views; a closed popup hands its result back to the view that opened it |
| Input | Tap, double tap, long press, drag, swipe, pinch, wheel, hover; key actions, the back key, an action hint bar |
| Drag&nbsp;and&nbsp;drop | Game-style: a copy of the icon follows the finger, and the Controller is called only when it lands on a target |
| Requests | `lgui.request` handles the in-progress state, timeouts and error messages |
| Sound | Background music follows the open view and crossfades on change; button sounds; sound effects from code. Music and effects have separate volume and mute, saved automatically |
| Common&nbsp;tools | Timers (paused and cancelled with the view), an event bus, red dots, common popups (notice, confirm, loading), image placeholders, local storage, logging |

### Checks and tests

| Command | What it does |
| :-- | :-- |
| `lgui dev` | Web preview that reloads when the UI or code changes |
| `lgui check` | TypeScript type check plus UI, MVC and localization rules |
| `lgui test` | Runs UI flow tests in Node on the headless backend, no browser; a fake clock means countdowns don't need real waiting. Run only some files or tests matching `--name`; `--browser` runs the same tests in a real browser to check layout and text |
| `lgui verify` | Takes screenshots in a real browser at standard phone, tablet and desktop sizes, in both orientations |
| Debug snapshot | Press F8 in the preview to see the current view tree; call `lgui.debug.snapshot()` from code |
| For agents | Every command supports `--json`; error codes are listed in [error codes](plugin/references/error-codes.md) |

### Building and exporting

| Command | What it does |
| :-- | :-- |
| `lgui build` | Builds a production static web bundle (to `dist/` by default) and prints the total size and LGUI runtime byte count; code-only projects with no images, audio or fonts emit only `.html`, `.js`, `.css` and `.json` |
| `lgui unity export` | Exports the same `ui/`, `src/` and `i18n/` to a Unity project: UI packages, atlases, translations, scripts and a boot scene |
| `lgui upgrade` | Copies the plugin's newer framework and Unity package into the project |

## Where it runs

You don't need a game engine to build with it, and what you build isn't tied to one.

### Backends

| Backend | Used for | Needs | Status |
| :-- | :-- | :-- | :-- |
| Web (h5) | Daily work, preview, screenshot checks | Chrome or Edge | Ready |
| Headless | Tests in Node, including CI | Node 24 | Ready |
| Unity | Shipping builds (Editor, Windows IL2CPP Player) | Unity 6000.6.x + PuerTS Core/V8 3.0.3 | Connected; the 0.4.0 API is being checked in Unity |
| Other engines | Cocos Creator, LayaAir, Unreal and others | An adapter for the `lgui` backend interface | Possible, not built yet |

The UI format is FairyGUI, which has official runtimes for Unity, Cocos Creator, LayaAir, Unreal and other engines. Adding an engine is mostly writing the adapter; screens and game code stay the same.

## Skills

| Skill | Use it for |
| :-- | :-- |
| `lgui-setup` | Create a project, check the environment, open the preview |
| `lgui-ux` | Prototype image → UX design draft: measure positions and text, decide what each element does, mark what can be reused, and generate a clickable prototype page |
| `lgui-ui` | Build screens: XML, layout patterns, AI art and slicing, motion, the editor |
| `lgui-code` | Write features: Model, View, Controller, Service, tests |
| `lgui-verify` | Screenshots, tests, debug snapshots |
| `lgui-unity` | Export to Unity, run and check the Windows IL2CPP Player |

## Known limitations

- Unity support targets Unity 6 (6000.6.x) with PuerTS Core/V8 3.0.3; see [Unity integration](plugin/references/unity.md). Other Unity versions you will need to adapt yourself.
- The Unity backend has no WebSocket yet; using it reports `LGUI-RT-001`.
- For versions and release status, see the [changelog](CHANGELOG.md).

## Docs

The docs are written in Chinese.

| Doc | Contents |
| :-- | :-- |
| [UI spec](plugin/references/ui-spec.md) | Steps for changing screens, naming, orientation, text, localization, check rules |
| [MVC spec](plugin/references/mvc-spec.md) | Steps for writing features, binding tables, the UI manager, lifecycle, tests, sound |
| [Project layout](plugin/references/project-layout.md) | What goes in each project folder, the fields of `.lgui/project.json` |
| [Unity integration](plugin/references/unity.md) | Preparing Unity and PuerTS, exporting, building the Windows Player |
| [Error codes](plugin/references/error-codes.md) | What each error code means and how to fix it |
| [Lobby example](examples/lobby/README.md) | 14 game screens and where each feature shows up in the example |
| [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) | |

## License

LGUI is source-available under the [PolyForm Shield License 1.0.0](https://polyformproject.org/licenses/shield/1.0.0), plus an additional permission and a trademarks notice from LumioGames. The full text is in [LICENSE](LICENSE). In short:

| You can | You can't |
| :-- | :-- |
| Use LGUI to make games, apps and websites, including paid commercial products | Use LGUI or a changed version to make a competing UI framework, UI toolkit, UI editor or game development tool, paid or free |
| Star, fork, change it and send pull requests; use it for learning, teaching and research | Rename or reskin it and publish it again |
| Say "built with LGUI" in your product | Use the LGUI, Lumio or LumioGames names and logos as your own brand |

To build LGUI into your own engine or development tool, contact us through [lumio.games](https://lumio.games/) or the groups above for a separate license. The LICENSE file is the binding text; this table is only a summary.

Commits and versions released under MIT before the license change stay under MIT. Third-party components shipped with the plugin (the FairyGUI editor, OpenFairyGUI, TypeScript, esbuild, sharp and others) keep their own licenses; see [THIRD_PARTY_NOTICES.md](plugin/THIRD_PARTY_NOTICES.md).

## Lumio Games Ecosystem

LGUI is part of the public toolchain from [Lumio Games (lumio.games)](https://lumio.games/), an AI-Native game development platform built for commercial-grade games (China mainland mirror: [lumiogames.cn](https://lumiogames.cn/)):

- **[Lumio Games](https://lumio.games/)** — Cross-platform instant-play browser game platform (China mainland: [lumiogames.cn](https://lumiogames.cn/))
- **[Lumio Games Studio](https://lumio.games/studio/)** — Free serverless game hosting, release management, SDK docs, and author API keys
- **[Engineering Blog](https://blog.lumio.games/)** — Game systems, AI workflows, and engineering notes (China mainland: [blog.lumiogames.cn](https://blog.lumiogames.cn/))
- **[Developer Wiki](https://wiki.lumio.games/docs/index.html)** — *Vibe Games: All You Need*: multilingual AI game dev & 20-platform publishing handbook in EN/JA/KO/ZH (China mainland: [wiki.lumiogames.cn](https://wiki.lumiogames.cn/docs/index.html))
- **Related Guides & Free Tools**: [PNG Alpha & Halo Checker](https://lumio.games/tools/alpha-checker.html) · [Nano Banana 3 Game UI Slices](https://blog.lumio.games/posts/nano-banana-3.html) · [GPT-Image-2 Transparent API](https://blog.lumio.games/posts/gpt-image-alpha.html) · [Lumio Toolchain Overview](https://wiki.lumio.games/docs/lumio-toolchain-overview.html)
- **[LumioTemplate](https://github.com/LumioGames/LumioTemplate)** — AI-coding game starter template for Claude Code, Codex, and Cursor (source-available)
- **[Bowerbird](https://github.com/LumioGames/Bowerbird)** — Local-folder game asset manager with 3D preview and MCP server (source-available)
- **[LumioSDK](https://github.com/LumioGames/LumioSDK)** — `@lumiogames/sdk` for sign-in, cloud saves, leaderboards, achievements, and chat (source-available)
- **[LumioAgentSpec](https://github.com/LumioGames/LumioAgentSpec)** — Spec-driven multi-agent development and review framework plugin (MIT)

<br>

<p align="center"><a href="https://lumio.games/studio/"><img src=".github/readme/brand.en.svg" width="100%" alt="LGUI is made by LumioGames · Lumio, games bring joy · lumio.games"></a></p>
