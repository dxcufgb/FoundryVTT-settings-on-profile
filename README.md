# Dxcufgb's Settings on Profile

[![Foundry v13](https://img.shields.io/github/v/release/dxcufgb/FoundryVTT-settings-on-profile?label=Foundry%20v13&logo=foundryvirtualtabletop&color=ff6400)](https://github.com/dxcufgb/FoundryVTT-settings-on-profile/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/dxcufgb/FoundryVTT-settings-on-profile/module.zip?label=downloads&color=blue)](https://github.com/dxcufgb/FoundryVTT-settings-on-profile/releases)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-support-FF5E5B?logo=kofi&logoColor=white)](https://ko-fi.com/dxcufgb)\
[![CI](https://img.shields.io/github/actions/workflow/status/dxcufgb/FoundryVTT-settings-on-profile/ci.yml?branch=main&label=CI)](https://github.com/dxcufgb/FoundryVTT-settings-on-profile/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/dxcufgb/FoundryVTT-settings-on-profile)](LICENSE)

<a href="https://dxcufgb.github.io/FVTT-dev-showcase/"><img src="https://dxcufgb.github.io/FVTT-dev-showcase/assets/img/workshop-badge.png" alt="Dxcufgb's Workshop: every Foundry VTT project, video and changelog in one place" width="650"></a>

Foundry keeps a lot of settings in the browser: every module's client settings, the core display options and your keybindings. Switch computer, or just browser, and they're gone. This module saves them on your Foundry user profile and brings them back wherever you log in, for the GM and every player alike. Nothing to configure.

**Foundry VTT:** v13 · **System:** any

## Installation

In Foundry: **Add-on Modules → Install Module**, paste this link into **Manifest URL** at the bottom, and click **Install**:

```
https://github.com/dxcufgb/FoundryVTT-settings-on-profile/releases/latest/download/module.json
```

## Features

- **Saved as you go:** every client setting you change is uploaded to your profile a second later.
- **Restored anywhere:** log in from a new computer or browser and your saved settings are put back; the page reloads once so every module picks them up.
- **Newest wins:** change something on your laptop and the desktop picks it up the next time it loads. A browser that is already up to date just uploads its own changes.
- **No GM needed:** settings are saved in Foundry's own per-user settings, so players sync even when the GM is offline.

## Settings

None. The module stores one hidden per-user setting (`dxcufgbs-settings-on-profile.profile`).

## API / integration

```js
const api = game.modules.get("dxcufgbs-settings-on-profile").api;
await api.push(); // upload this browser's client settings now
api.pull();       // restore the saved copy into this browser (reloads if anything changed)
```

## Compatibility

Works with every module whose settings use Foundry's `client` scope. Settings a module keeps outside Foundry's settings (its own localStorage keys, IndexedDB) aren't synced. Two browsers open at the same time each upload their own changes; the other one picks them up on its next load.
