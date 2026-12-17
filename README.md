# Nightcord at 25:00 · DeepSeek Harness Skin

> "1 a.m. — an empty room with only four people in it."
> Dual light/dark theme: the same room at night (only the screens are lit) and with the lights on.

**Unofficial fan work.** Not affiliated with SEGA, Colorful Palette, Crypton Future Media, or DeepSeek.
Contains no official artwork, logos, game screenshots, or brand assets. *Project SEKAI COLORFUL STAGE!
feat. Hatsune Miku* and its characters, names, settings and in-game visuals belong to their respective owners.

![Dark · long conversation](skin/preview/dark-long.jpg)
![Light · long conversation](skin/preview/light-long.jpg)

## What this is

A skin for the DeepSeek Harness (DSH) Web GUI / desktop client, with no remote resources; since 1.1.0 the plugin bundle also
includes an optional Nightcord chat room (calls only the model configured in DSH, records stay local — see below), and since 1.2.0 an independent White Miku agent (pet bubbles, mention-to-interject, local memory, knowledge-base summaries). The mainline is
**`main`**: v0.5.1 of the skin (pure CSS plus one trusted `hooks.mjs` for the three-dot one-click theme
toggle) **and** a standalone plugin bundle under `plugin/` for hosts that load plugins instead of the Skin
Center. Older **pure-CSS distribution builds live in tags** (`v0.4.x` — 13 files, no JS, no hooks); see
[Two artifacts](#two-artifacts-mainline-vs-tagged-dist-build). The mood is the
"empty SEKAI" of Nightcord at 25:00: deep purple night, hairlines, generous whitespace. The daytime variant
is the same room with the lights on — pale `#F5F5F9` lavender-grey ground with deep ink-purple text, **not
an inverted dark theme**.

- **Dual theme**: one stylesheet, `:root` light base + `body[data-ds-dark-theme]` dark override; follows the
  DSH appearance setting.
- **Official purple ramp (P3)**: the dark sidebar / title bar / composer `#3E365A`, message area `#4F4869`,
  floating layers `#6B6680`, pure-white body — all **pixel-sampled from the official in-game window**
  (`docs/design-facts.md §P3.1`).
- **25:00 motif**: a small `25:00` in the session header corner and under the empty-state headline
  (tabular numerals, no jitter).
- **Empty SEKAI wash**: a self-drawn line-art SVG behind the hero (α .12 dark / α .30 light, `cover`,
  never blocks interaction).
- **Nightcord motifs (P3)**: the title bar's three dots (cyan / yellow / magenta), `>` group
  prefixes, a static gap ring in the empty state, selected = whole-row fill (no left colour bar).
- **Sidebar wordmark (P4)**: the top bar reads `nightcord` — the host's own wordmark is a vector graphic, so
  the skin hides it and generates plain text **in the same slot** (same type size, same start position x=45);
  no host file is modified.
- **Crescent moon with a face + official title (P5/P6/P8)**: the whale marks (sidebar brand + empty-state headline)
  become a self-drawn crescent-with-face (a big white disc bitten by a nearly tangent smaller circle, a small break at
  the right, two round eyes at the smaller circle's centre) that follows the theme colour, and the empty-state headline
  now reads 「25時、ナイトコードで」.
- **Details**: 1px composer bottom hairline that lights up on focus, 12px composer radius; 2px signal bar
  on user turns; 4px member dots in the sidebar (stable per-session UUID hash; **decorative mapping, not
  character identity**).
- **Type**: the official Noto Sans stack (SC / JP) + 0.02em tracking + tabular numerals.
- **Restrained motion**: hover 80ms / press 40ms (official cadence), colour and hairline only, disabled under
  `prefers-reduced-motion`.
- **Token discipline**: `skin.css` declares only 139 names from the official 335-token allowlist; no new
  `--dsw-*` names. The primary accent `#884499` is reserved for selected/current/badge states; the focus
  violet is `#9B6BFF` (light) / `#D9CCFF` (dark).

### Quick install (recommended)

Grab `nightcord-at-25-v<version>-setup.zip` from [Releases](https://github.com/zhaofish3-hash/dsh-nightcord-skin/releases), unzip it anywhere and double-click
`install.cmd`. It copies the skin to `%USERPROFILE%\.dsh\skins\nightcord-at-25` and unpacks the bundled
**Skin Center** plugin (Apache-2.0, third-party) to
`%USERPROFILE%\.dsh\bundles\@linxin666\dsh-client-ui-skin-center`, so nothing else needs downloading.
Then, inside DSH:

1. **Settings → Plugins → Add plugin** → pick that `dsh-client-ui-skin-center` folder
   (skip this if Skin Center is already installed);
2. **Settings → Skin Center** → "25时·Nightcord见" → Apply.

Already have Skin Center? The plain `nightcord-at-25-v<version>.zip` (skin only, 13 files) is enough.

### Plugin install (no Skin Center needed)

The plugin is on npm — [`dsh-skin-nightcord-at-25`](https://www.npmjs.com/package/dsh-skin-nightcord-at-25):

```bash
cd %USERPROFILE%\.dsh\profiles\desktop
npm install dsh-skin-nightcord-at-25
```

Then **Settings → Plugins** → enable it. No restart needed.


`plugin/` is a self-contained DSH plugin bundle. Copy it to the profile's `node_modules`
(`%USERPROFILE%\.dsh\profiles\desktop\node_modules\dsh-skin-nightcord-at-25`), then **Settings → Plugins**
and enable it. It inlines its own tokens and patches, so the Skin Center can stay disabled — but only run
**one** theme plugin at a time (other theme plugins carry no detectable marker, so the conflict gate can't
see them).

## Nightcord chat room (1.1.0, on by default)

Starting with 1.1.0 the `plugin/` bundle adds the Nightcord chat room: in sessions using the **`chat` preset** the main panel
switches to the chat room, where four characters (Kanade, Mafuyu, Ena, Mizuki) reply to your message in 2–3 strictly serial rounds
(≤40 characters per line, at most one line per character per round).

- **Calls the model**: one `ctx.llm.stream` call per line (`purpose: 'nightcord-chat'`, lowest reasoning effort, `maxTokens: 320`)
  using the model currently configured in DSH; it consumes model quota. 8–12 serial calls per turn, target latency 10–30 s.
- **Records stay local**: `<DSH_HOME>/nightcord-at-25/sessions/<sessionId>.json` (default `~/.dsh/nightcord-at-25/`), clearable from
  the sidebar with a two-step confirm. **Clearing archives the old record first** to `<sessionId>.<timestamp>.cleared.json` in the same
  folder before deleting it (default on; turn it off with `config: { backupOnClear: false }` on the `nightcord-at-25` row in
  `cordis.patch.yml`). Calls bypass the DSH session log (usage/audit/export do not see them; each recorded line keeps `usage` and `ms`).
- **No network beyond the model call**: no telemetry, no remote assets; page CSS, avatars and fonts are inlined into `client.js`
  (123 KB added, 300 KB budget; no embedded fonts — system font stack).
- **Crisis care (toggle, off by default)**: setting `crisisCare` (default `false`); when enabled, if the user expresses real distress a character steps out of role (`[CARE]`) and the page appends a fixed generic
  help block (no specific hotline numbers); when off, room rules keep only the first 4 rules and no `[CARE]` flow is injected. Toggle it from the pet right-click menu or `settings.json` / `POST /nightcord-at-25/settings`.
- **Handles, online toggle & profile (1.2.0)**: message headers show handles K (Kanade) / 雪 (Mafuyu) / enana (Ena) / Amia (Mizuki); click a sidebar member to toggle online/offline (global `localStorage['nightcord-at-25:online']`, default all online; offline members skip all rounds, sending is blocked when all are offline). The user's header defaults to the DSH account profile (`GET /nightcord-at-25/me`, best effort) and can be overridden via `localStorage['nightcord-at-25:user']` (`{ name, avatar }`; `NC.page.setUserProfile`).
- **White Miku agent & bubbles (1.2.0)**: an independent session `miku-nightcord-at-25` (visible in the sidebar, standard preset with all tools, persona from the White Miku character card). The model follows the DSH default or `mikuModel` (`provider:model` / `provider/model`); a change applies only to a newly created/rebuilt session, `/miku/status` reports the pending model, and clearing the White Miku session (which re-reads settings) or reloading the plugin applies it. Click the pet to open a speech/input bubble (Enter sends, Shift+Enter newline, Esc/outside click closes); private chat does not write the room record or enter the four characters' context. Private chat and summaries are available only inside the current nightcord room: leaving the panel clears the old sessionId and further submissions are refused with a hint. After an SSE disconnect the bubble keeps retrying with capped backoff (up to 30s); it clears the thinking state, shows a hint, and refuses further sends until reconnected. A reply already in flight during the outage is not guaranteed to be replayed. Mention her in the public room (白miku / 白ミク / 白初音 / 初音未来 / 初音 / miku / ミク / hatsune) and she interjects first, then the four reply as usual; she keeps the latest 12 public lines as context and never interjects unprompted. A mention interjection counts toward the 90s turn budget; stop or a mention timeout cancels it, so no late public bubble appears. `GET /nightcord-at-25/miku/events` (SSE), `POST /nightcord-at-25/miku/say`, `GET /nightcord-at-25/miku/status`.
- **Local memory & knowledge-base summary (1.2.0)**: after each successful turn the "user → White Miku" summary is appended to `~/.dsh/nightcord-at-25/miku/memory.md` (8000-char storage limit; the oldest lines are dropped; persona injection shares that limit and takes the newest complete lines; `mikuAutoMemory`, default on). `GET /nightcord-at-25/miku/memory` reads it; clearing the session (`POST /miku/reset`) keeps the memory. `POST /nightcord-at-25/miku/summarize`, the private-chat phrase 「总结一下这次聊天」 or the pet menu item 「总结本次聊天到知识库」 writes a Markdown summary of the public chat into the knowledge base 「Nightcord 夜聊总结」 (`mikuKnowledgeBase` renames it; it is created when missing; local template fallback). Long chats summarize only the newest bounded window (transcript max 12000 chars, stored document max 16000 chars; omissions are stated), not a full chunked summary.
- **Runtime settings & pet context menu (1.2.0)**: `~/.dsh/nightcord-at-25/settings.json` (`GET|POST /nightcord-at-25/settings`) takes precedence over `cordis.patch.yml`. The 9 keys: `nightcordChat` (true), `whiteMikuPet` (true), `backupOnClear` (true), `mikuAutoMemory` (true), `crisisCare` (false), `mikuModel` ('', follow DSH), `mikuKnowledgeBase` ('Nightcord 夜聊总结'), `petScale` (1, 0.6–1.6), `petOpacity` (1, 0.2–1). Right-click the pet for a menu toggling those switches, member online state, White Miku quick actions (clear session / summarize / model setting), and pet reset position / scale / opacity / diagnostics. Changing `mikuModel` does not hot-switch the running session: the menu shows current → pending, applied after clearing the session or reloading. Clearing while White Miku is replying or has queued turns returns busy and leaves the current turn untouched.
- **Turning it off**: add `config: { nightcordChat: false }` to the `nightcord-at-25` row in `cordis.patch.yml`; with the switch off no
  route or panel is registered, no request is sent, and the skin behaves exactly like 1.0.2. The "back to conversation" button in
  the chat room returns to the native session page at any time; once there, chat-preset sessions show a floating "Enter chat room" button
  (top-right) to re-enter.
- **Pet slot**: the page keeps a stable `#nc-pet-slot` mount point (occupied by the pet since 1.1.0) and a `petLines` record field
  (still empty; the 1.2.0 bubbles do not use it).
- **Asset notice (R8)**: 1.2.0 keeps the 1.1.0 status and is published with these assets (maintainer decision, see `docs/npm-publish.md` §1.3); the four avatars are cropped from official assets embedded in `discord-clone.html`
  (the embedded font subsets were removed in the page rework; a system font stack is used instead). Before further public distribution they
  should be replaced with self-drawn/placeholder avatars (see `plugin/src/client/assets/README.md`).
- **Character lines are model-generated** and do not represent official canon.

## White Miku Live2D desktop pet (merged in 1.1.0, on by default)

The former standalone plugin `@local/white-miku-pet` is now part of `dsh-skin-nightcord-at-25` (sources in `plugin/src/pet/`,
model assets in `plugin/lib/assets/model/`, built bundle at `plugin/src/pet/pet-bundle.js`):

- **Always on**: visible on every session/panel; when the Nightcord chat room is active it snaps to `#nc-pet-slot`
  (slot enlarged to 300×386; viewport <720 px scales to 0.7, <480 px hides it) and restores its global position on leave.
- **Interaction**: click / double-click / drag and the 14-motion pool are unchanged; transparent pixels pass clicks through
  (alpha hit test), so it never blocks the chat room's input or buttons; z-index stays 9999; drag-end position memory is kept
  separately for global and chat-room layouts (`white-miku-pet:pos` / `white-miku-pet:pos:nightcord`).
- **Theme**: follows the host light/dark theme (`ctx.theme` / `theme/change`); the model's own colours are untouched.
- **Switch**: `whiteMikuPet` (**default on**, independent of `nightcordChat`); add `config: { whiteMikuPet: false }` to the
  `nightcord-at-25` row in `cordis.patch.yml` to turn the pet off. `GET /nightcord-at-25/config` returns `{ enabled, petEnabled }`.
- **Assets**: the 4.7 MB model (moc3 / textures / 14 motions / physics3 / model3) is served by the host route `/white-miku-pet/*`
  from `plugin/lib/assets/model/` (default auth); the 1.76 MB pet bundle (Cubism Core + PixiJS + live2d-display) is inlined into
  `plugin/client.js`, bringing the plugin zip to about 7 MB.
- **Debug**: `localStorage['white-miku-pet:diag']='1'` / `?wmp-diag=1` / `__whiteMikuPetDiag(true|false)`; `window.__whiteMikuPet`,
  `window.__whiteMikuPetFrames`, `data-white-miku-pet`, `canvas[data-pet]` are kept as-is.
- **Install note**: remove the old standalone pet plugin first (run `tools/pet_remove_standalone.ps1`), otherwise two pets
  appear and `/white-miku-pet` routes collide.
- **Scope**: display/positioning only this release — no chat-line → pet motion/speech linkage yet; `petLines` stays `[]`.

## Install (manual)

Requires DSH Web GUI — the `skin/` CSS path was verified with `0.2.2-rc.5`, while the `plugin/` bundle
now targets `>=0.3.0-rc.2 <0.4.0-0` — and
[`@linxin666/dsh-client-ui-skin-center`](https://www.npmjs.com/package/@linxin666/dsh-client-ui-skin-center) `0.4.22+`.

1. Copy the `skin/` directory to `%USERPROFILE%\.dsh\skins\nightcord-at-25` (or run the repo's `sync.ps1`);
2. GUI → Settings → Web Extensions → Skin Center → select "25时·Nightcord见" → Apply;
3. Switch light/dark: Settings → General → Appearance → Light / Dark / Follow system (the skin follows the host).

## Branches

| Branch / ref | Contents | Use |
|---|---|---|
| `main` | **the mainline** — v0.5.1 skin (15 files, incl. `hooks.mjs`) **+ `plugin/` v1.2.0** | default branch; what you clone |
| `dev` | development branch, fast-forwarded into `main` on release | day-to-day work |
| tag `v0.4.x` | pure-CSS distribution build — 13 files, no JS, no hooks | hand to others / Releases |
| tag `v0.5.0` | self-use skin without the plugin bundle | history |

`hooks.mjs` turns the title-bar three dots into a one-click dark/light toggle. The host refuses to run hooks
from a user-directory skin unless the executable identity is pinned, and the lock in this repo is
self-signed — it does **not** mean the skin passed an official marketplace review. That is why the pure-CSS
builds are the ones tagged for distribution.

`plugin/` is the same skin packaged as a DSH plugin bundle (`dsh-skin-nightcord-at-25@1.2.0`, DSH `>=0.3.0-rc.2 <0.4.0-0`) so it can run
without the Skin Center: inlined tokens + patches, its own three-dot button, and a conflict gate that yields
whenever another skin is active. Build/verify notes live in [`PLUGIN-HANDOFF.md`](PLUGIN-HANDOFF.md).
`plugin/client.js` is **generated** from `skin/patches.css` + `skin/skin.css` + `docs/token-map.json` — if you
edit any of those, rebuild it with `python tools/build_plugin.py` (CI fails otherwise).

## Layout

```
skin/               The skin itself (distributable as-is)
  skin.json         Manifest v2: dual-theme description, empty-state preview pair, attribution, facets.client (P9)
  skin.css          Generated: :root (light, 139 decls) + body[data-ds-dark-theme] (dark, 139 decls)
  patches.css       L3 structural patches (light base + dark override, no [class*=] hash classes)
  hooks.mjs         P9 trusted script: one-click dark/light toggle on the three dots (the only JS channel)
  dsh-market.provenance.json  Executable-identity lock (host hooks trust gate; self-signed)
  assets/           Self-drawn empty-sekai.svg (17,316 B) + nightcord-moon.svg (crescent face)
  preview/          4 previews at 1440×900: light/dark × empty/long conversation
  LICENSE           BSD 3-Clause licence of this project (ships with the skin)
  NOTICE            Unofficial fan-work notice + base skin's BSD-3 text
plugin/             Standalone DSH plugin bundle (v1.2.0): generated client.js, inlined tokens + patches
  package.json      dsh.bundle patch + dsh.client inject; cordis.patch.yml inserts one entry
docs/               Design specs & acceptance: design-facts (single source of numeric truth), token-map,
                    git-push (push guide), task-report (task report), delivery spec, reports
tools/              Validation / generation / screenshots / token snapshots / release (release.py) / acceptance
dist/               Packaged artifacts (not tracked): tagged v0.4.x dist build / skin v0.5.1 / plugin v1.2.0 zip
shots/              Acceptance screenshots (kept local, not committed)
refs/               Internal reference images (.gitignore; never distributed)
```

## Develop & validate

```powershell
python tools\check_skin.py --skin skin          # contract checks (manifest / token allowlist / URLs / counts)
python tools\test_skin.py                       # local assertions (38)
python tools\build_plugin.py --check            # plugin bundle: token fingerprint / brace balance / no remote URLs
python tools\build_setup.py --ref v0.4.1        # pack the setup zip (skin + Skin Center) from a tag
node --test tools/test_plugin_runtime.mjs       # plugin runtime contract (6 scenarios)
python tools\gen_skin_css.py --check            # skin.css is byte-identical to token-map.json
python tools\gen_skin_css.py                    # regenerate the two-block skin.css from docs/token-map.json v2.0
python tools\dump_tokens.py --theme dark|light  # token snapshot (missing official tokens / colour-semantic residue)
python tools\capture_screens.py                 # 8-screen acceptance screenshots
python tools\capture_preview.py                 # 4 previews (light/dark × empty/long, 1440×900)
pwsh -File sync.ps1                             # sync to the local skin dir
```

Docs: [`HANDOFF.md`](HANDOFF.md) (full project handoff, read first) ·
[`docs/design-facts.md`](docs/design-facts.md) (v2.5.3, the single source of numeric truth) ·
[`docs/token-map.md`](docs/token-map.md) (v2.0, 139 tokens × light/dark) ·
[`docs/p2-delivery-spec.md`](docs/p2-delivery-spec.md) ·
[`PROGRESS.md`](PROGRESS.md) ·
acceptance reports in [`docs/`](docs/) and [`docs/reviews/`](docs/reviews/).

Discipline: every non-token value traces back to `design-facts`; colours are `#rrggbb` / `#rrggbbaa` only
(no `rgba()` / `color-mix()`); official allowlist tokens only; no `[class*=]` hash selectors; acceptance
requires WCAG body ≥4.5 / UI ≥3 plus screenshots and computed values.

## Compatibility & known limits

- Tested with DSH `0.2.2-rc.5` + Skin Center `0.4.22` for the `skin/` CSS path; light/dark follows the host's `data-ds-dark-theme`.
- The `plugin/` bundle requires DSH `>=0.3.0-rc.2 <0.4.0-0` (host 0.3 reads `engines.dsh` only); 1.0.1 stays the last 0.2-line release.
- `:has()` requires Chromium **105+**; on older engines the hero `25:00` disappears and the header clock may
  overlap on the hero screen.
- Relies on host-internal anchors (`data-content-phase`, `data-conversation-header-corner`,
  `data-composer-card`, `data-message-bubble`, `data-row-key`). After a DSH upgrade, run the seven-item
  regression list in `docs/design-facts.md §P1.12`.
- Code blocks / toasts / tooltips / hovercards keep a **dark ground in both themes** — a consequence of the
  official dark shiki palette and static light overlay labels. In light mode the code block reads as
  "a screen still lit in the room".
- Content-layer colours of third-party plugins (file-type icons, avatar identity colours, mermaid, editor
  themes) are outside the skin's scope.
- **Chat room (1.1.0)**: model calls bypass the DSH session log (usage/audit/export do not see them; records keep `usage` and `ms`);
  8–12 serial calls per turn with a 10–30 s target latency; in a `chat` session the sidebar may show "not started / untitled" or a
  reused blank session (host behaviour); the `[CARE]` block is generic advice without specific hotline numbers (only reachable when `crisisCare` is on); `#nc-pet-slot` is empty
  in this release.
- **R8 assets**: 1.2.0 is published with the existing 1.1.0 assets (maintainer decision, see `docs/npm-publish.md` §1.3); the plugin bundle
  contains cropped official assets (4 avatars) and the embedded font subsets were removed in the page rework (system font stack).
  Replace the avatars with self-drawn/placeholder ones before further public distribution.

## Assets & credits

- `skin/assets/empty-sekai.svg`: **self-drawn**, from this project's ppt-25ji, distributable with the skin.
- Base skin: observatory (BSD 3-Clause, by stushansusu / zhu1090093659) — full text in [`NOTICE`](NOTICE).
- Skin loader: `@linxin666/dsh-client-ui-skin-center` (Apache-2.0); only its `contracts/` are used, the
  plugin is not modified.
- `refs/` and `shots/` are not distributed; `skin/` contains no official assets.

## Packaging & install

```powershell
python tools/release.py all     # integrity check → pack → install → verify
```

Artifacts land in `dist/nightcord-at-25-v<version>.zip` (only `skin/`, byte-reproducible);
installing simply drops a plain directory into `%USERPROFILE%\.dsh\skins\nightcord-at-25\`
(the official shape of a DSH community skin — the previous version is backed up to
`%USERPROFILE%\.dsh\backups\`).

### Two artifacts: mainline vs tagged dist build

There is one mainline (`main`, v0.5.1 + `plugin/`) and one hooks-free artifact family (tags `v0.4.x`,
pure CSS). They are the same visual skin. Since 2026-12-03 the mainline itself is published as a release
(`v0.5.1`, Latest) — it carries the self-signed `hooks.mjs`, so if you would rather not have a
self-signed script in your `.dsh` folder, take the `v0.4.1` tag instead: same colours, no JS.

| | **mainline `main`** | **tagged `v0.4.x`** |
|---|---|---|
| Contents | skin v0.5.1 + `plugin/` v1.2.0 | 13 files, pure CSS |
| Theme switch | **one-click dark/light on the three dots** | follows the host appearance setting |
| Use | this machine, plugin users | **sharing / distribution** |

```powershell
# Pack a distributable from a tag (byte-reproducible; leaves the worktree and the
# installed build untouched)
python tools/release.py pack --ref v0.4.1

# Install a specific build
python tools/release.py install --zip dist/nightcord-at-25-v0.4.1.zip

# Rebuild the standalone plugin bundle after touching skin/ or docs/token-map.json
python tools/build_plugin.py
```

> Tagged builds are pure CSS (no JS) and safe to hand to others. The mainline's `hooks.mjs` depends on a
> **self-signed** executable-identity lock (the host gates hooks from user-directory skins); for public
> distribution the provenance should be minted by the official marketplace, which is why the tags are what
> get published as downloads.

### Pushing to a remote

See **`docs/git-push.md`** (remote setup / what to push / version split / pre-push checklist /
FAQ). A full write-up of the project lives in **`docs/task-report.md`**.

## Acceptance status

| Phase | Scope | Status |
|---|---|---|
| P0 | Dark palette skin (139 tokens / zero colour-semantic residue) | **PASS**, tag `p0-v0.1.0` |
| P1 | 25:00 / composer hairline / user-turn bar / member dots / empty-state motif / micro-motion / shiki foreground | **PASS** (batch 1: 22/22; batch 2: A–J all pass) |
| P2 | Light/dark dual theme + 4 previews + README / unofficial notice / attribution | **PASS** (A–J all pass; `docs/p2-acceptance.md`) |
| P3 | Official-sampled purple ramp for dark + Nightcord motif layer (three dots / hairline hover grammar / `>` groups / official type stack / gap ring) | implemented, static 38/38, live-verified in both themes (`docs/design-facts.md §P3`) |
| P4 | Sidebar wordmark replaced with `nightcord` (source first: the host wordmark is a vector graphic → CSS-generated text in the same slot) | two acceptance rounds passed (display/position + regression), `docs/design-facts.md §P4` |
| P5 | Self-drawn crescent moon for both whale marks + empty-state headline changed to the official 「25時、ナイトコードで」 | two acceptance rounds passed, `docs/design-facts.md §P5` |
| P9 | Title-bar three dots become a **one-click dark/light toggle** (host appearance is server-side state → trusted `hooks.mjs`) | two acceptance rounds passed, `docs/design-facts.md §P9` |
| PL | The same skin packaged as a standalone DSH plugin bundle (inlined tokens + patches, own three-dot button, yields when another skin is active) | plugin v1.2.0 (0.3 line), `PLUGIN-HANDOFF.md` |

`skin.json` version `0.5.1` on this branch (P9 three-dot toggle; 0.5.1 = dark focus ring `#D9CCFF` + colour
reclaim + gates); `main` carries `0.4.1`, the public pure-CSS build.
Code and palette are this project's own; BSD-3 base portion
is covered by `NOTICE`.

## License

[BSD 3-Clause](LICENSE) © 2026 zhaofish3-hash (25ji skin project).

The base-skin portion derived from *observatory* keeps its own BSD-3 notice, reproduced in
[`NOTICE`](NOTICE). PJSK names and characters belong to their respective rights holders —
this is an unofficial fan work, not affiliated with SEGA / Colorful Palette / DeepSeek.
