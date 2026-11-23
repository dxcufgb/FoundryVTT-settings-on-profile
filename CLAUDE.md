# Dxcufgb's Settings on Profile

FoundryVTT v13 module (id `dxcufgbs-settings-on-profile`), system-agnostic. No build step, no npm dependencies.

Repo `dxcufgb/FoundryVTT-settings-on-profile`. `main` is protected: work on `feature/<name>` branches and pull requests.
CI (`.github/workflows/ci.yml`, job "Check module") calls `dxcufgb/foundry-module-ci`; `.github/foundry-module.json`
runs `node tests/run-node.mjs` as the lint step and lists what goes into `module.zip` (`tests/` and `CLAUDE.md` stay out).
Release: Actions → "Release module" with the version; `CHANGELOG.md` needs a section for it.

## Layout
- `scripts/main.js` – registers the user-scope setting `profile` (`{stamp, values: {settingId: rawJSON}}`), the ready
  sync (pull or push), the debounced per-key upload on `clientSettingChanged`, and `api` (`push`, `pull`).
- `scripts/sync.js` – pure rules (`decide`, `nextStamp`, `changedKeys`); no Foundry globals.
- `tests/run-node.mjs` – asserts the rules in Node.
- `lang/en.json` – keys under `DXSP`.

## Invariants
- Storage is Foundry's own `user` setting scope: a player writes their own Setting document, no GM needed online.
- Values are stored as the raw localStorage strings, and a pull writes them back with `localStorage.setItem`, never
  `game.settings.set` (no onChange cascades, works for settings of modules not active in this browser).
- Newest wins by stamp: `decide` pulls when the saved stamp is above this browser's `dxcufgbs-settings-on-profile:lastSync`
  (a plain localStorage key, never registered, never synced). A save's stamp is always above the saved one.
- A pull reloads once, and only when the lastSync stamp reads back, so a full localStorage can't loop.
- Live uploads send only the keys that changed (merged into the saved copy), so two open browsers don't overwrite
  each other's other settings.
- The `profile` setting key, its shape and the `api` names never change once released.
