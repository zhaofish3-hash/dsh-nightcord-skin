# Nightcord at 25:00

> "1 a.m. — an empty room with only four people in it."
> A dual light/dark skin · v0.3.0 · CSS + one trusted `hooks.mjs`)

**Unofficial fan work.** Not affiliated with SEGA, Colorful Palette, Crypton Future Media, or DeepSeek.
Contains no official artwork, logos, game screenshots, or brand assets. *Project SEKAI COLORFUL STAGE!
feat. Hatsune Miku* and its characters, names, settings and in-game visuals belong to their respective owners.

## Dual theme

- **Dark**: 1 a.m., only the screens are lit. The values are **pixel-sampled from the official in-game
  window**: sidebar / title bar / composer `#3E365A`, message area `#4F4869`, floating layers
  (file cards / menus / toasts) `#6B6680`, body text pure white `#FFFFFF`, timestamps `#C1BDD0`.
- **Light**: the same room with the lights on. Pale `#F5F5F9` lavender ground with deep ink-purple text
  (`#2A2440`) — **not an inverted theme**.
- Primary accent `#884499` is reserved for selected/current/badge states; secondary violet `#9B6BFF`
  is for focus only.
- The skin follows the DSH appearance setting. Code blocks keep a dark ground in both themes — a
  readability constraint of the official dark shiki palette; in light mode it reads as
  "a screen still lit in the room".

## Nightcord motifs

- **Title-bar wordmark**: the sidebar reads `nightcord` — the host's own wordmark is a vector graphic, so the
  skin hides it and generates plain text in the same slot at the same type size (no host file is modified).
- **Crescent moon with a face**: both the sidebar brand mark and the empty-state headline mark are replaced by a
  self-drawn crescent-with-face (`assets/nightcord-moon.svg` — one big white disc bitten by a smaller circle almost
  tangent to it, a small break at the right, two round eyes sitting at the smaller circle's centre) that follows the
  theme colour; the empty-state headline now reads 「25時、ナイトコードで」.
- **Three dots = one-click theme toggle (P9)**: the same three dots are a real button — click to switch the
  host between dark and light (same pixels and position as before; hit area widened to 39×21).
- **Three dots in the title bar**: the official window's cyan `#47ECFF` / yellow `#FFDD55` /
  magenta `#FF54A9` ornament (decorative only — never a status light).
- **Selected = whole-row fill** (official grammar, no left colour bar); hover = hairline + 3% lift;
  press = 12% darkening.
- **`>` group prefixes**: the official group headers literally read `> ボイスチャット`.
- **A static gap ring** in the empty state, using the official double-arc geometry.
- **Official type stack**: Noto Sans (SC / JP) + 0.02em tracking + tabular numerals.

## Previews

| Empty state (manifest) | Long conversation |
|---|---|
| ![Light empty](preview/light-empty.jpg) | ![Light long](preview/light-long.jpg) |
| ![Dark empty](preview/dark-empty.jpg) | ![Dark long](preview/dark-long.jpg) |

## Install

1. Requires DeepSeek Harness Web GUI (tested `0.2.2-rc.5`) and Skin Center
   `@linxin666/dsh-client-ui-skin-center` `0.4.22+`;
2. copy this directory to `%USERPROFILE%\.dsh\skins\nightcord-at-25`;
3. GUI → Settings → Web Extensions → Skin Center → select "25时·Nightcord见" → Apply;
4. switch light/dark: Settings → General → Appearance → Light / Dark / Follow system.

## Files

```
skin.json     Manifest v2 (preview: empty-state light/dark pair; attribution)
skin.css      :root (light, 139 decls) + body[data-ds-dark-theme] (dark, 139 decls)
patches.css   L3 structural patches (light base + dark override; no [class*=] hash classes)
assets/       empty-sekai.svg (self-drawn empty-state line art)
preview/      four 1440×900 previews
LICENSE       BSD 3-Clause licence of this project
NOTICE        Unofficial fan-work notice + the base skin's BSD-3 text
```

## Compatibility & known limits

- `:has()` requires Chromium **105+**; on older engines the hero `25:00` disappears and the header clock
  may overlap on the hero screen.
- Relies on host-internal `data-*` anchors (header / composer / message bubble / sidebar row); a DSH
  upgrade may silently break them — see the regression list in the project repo
  `docs/design-facts.md §P1.12`.
- Content-layer colours of third-party plugins (file-type icons, avatar identity colours, mermaid,
  editor themes) are outside the skin's scope.
- The 4px member dots are a **decorative mapping** from a stable session-UUID hash, not character identity.

## Assets & credits

- `assets/empty-sekai.svg`: **self-drawn** (from this project's ppt-25ji), distributable with the skin.
- Base skin: observatory (BSD 3-Clause, stushansusu / zhu1090093659).
- Skin loader: `@linxin666/dsh-client-ui-skin-center` (Apache-2.0), not modified.
- License: this project is BSD 3-Clause — the text ships as `LICENSE` next to this README;
  the base skin's BSD-3 notice is reproduced in `NOTICE`.
